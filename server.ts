import express from "express";
import path from "path";
import { randomUUID, timingSafeEqual } from "crypto";
import { appendFile, mkdir, readFile, rename, rm, writeFile } from "fs/promises";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3001);
const DEFAULT_ROBOFLOW_MODEL_ID = "dieu-hoang-2updi/gannhan-u30hc-11-yolo26s-seg-t1";
const DEFAULT_ROBOFLOW_CONFIDENCE = 30;

function getRoboflowMode(): "model" | "workflow" {
  return process.env.ROBOFLOW_INFERENCE_MODE?.trim().toLowerCase() === "workflow" ? "workflow" : "model";
}

function getRoboflowModelId(): string {
  return process.env.ROBOFLOW_MODEL_ID?.trim() || DEFAULT_ROBOFLOW_MODEL_ID;
}

function isRoboflowConnectTimeout(error: unknown): boolean {
  let current: any = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    const details = `${current.name || ""} ${current.code || ""} ${current.message || ""}`;
    if (/Connect Timeout Error|UND_ERR_CONNECT_TIMEOUT|ETIMEDOUT|TimeoutError|timed out/i.test(details)) return true;
    current = current.cause;
  }
  return false;
}

function isRetryableRoboflowNetworkError(error: unknown): boolean {
  let current: any = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    const details = `${current.name || ""} ${current.code || ""} ${current.message || ""}`;
    if (/Connect Timeout Error|UND_ERR_CONNECT_TIMEOUT|ETIMEDOUT|TimeoutError|timed out|ECONNRESET|EAI_AGAIN|ENOTFOUND/i.test(details)) return true;
    current = current.cause;
  }
  return false;
}

async function fetchRoboflowWithRetry(url: URL, init: RequestInit): Promise<Response> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    init.signal?.throwIfAborted();
    try {
      const timeout = AbortSignal.timeout(60_000);
      const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
      return await fetch(url, { ...init, signal });
    } catch (error) {
      if (attempt === 1 || !isRetryableRoboflowNetworkError(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  }
  throw new Error("Không thể kết nối Roboflow sau khi thử lại.");
}

function errorMessageChain(error: unknown): string {
  const messages: string[] = [];
  let current: any = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    if (typeof current.message === "string") messages.push(current.message);
    current = current.cause;
  }
  return messages.join(" | ");
}

function roboflowNetworkErrorMessage(error: unknown): string {
  const details: string[] = [];
  let current: any = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    const code = typeof current.code === "string" ? current.code : "";
    const message = typeof current.message === "string" ? current.message : "";
    if (code) details.push(code);
    if (message && !details.includes(message)) details.push(message);
    current = current.cause;
  }
  const cause = details.join(" · ").slice(0, 180);
  const all = details.join(" ");
  if (/ENOTFOUND|EAI_AGAIN/i.test(all)) {
    return `Không phân giải được máy chủ api.roboflow.com. Hãy kiểm tra DNS/mạng hoặc proxy. (${cause})`;
  }
  if (/ETIMEDOUT|UND_ERR_CONNECT_TIMEOUT|Connect Timeout Error/i.test(all)) {
    return `Kết nối tới Roboflow hết thời gian chờ sau khi thử lại. Hãy kiểm tra mạng/firewall rồi thử lại. (${cause})`;
  }
  if (/ECONNRESET|socket hang up/i.test(all)) {
    return `Kết nối tới Roboflow bị ngắt giữa chừng sau khi thử lại. Hãy thử lại khi mạng ổn định. (${cause})`;
  }
  if (/ECONNREFUSED/i.test(all)) {
    return `Máy chủ Roboflow từ chối kết nối. Hãy kiểm tra mạng/firewall rồi thử lại. (${cause})`;
  }
  return `Không kết nối được tới Roboflow. Hãy kiểm tra mạng, DNS hoặc proxy. (${cause || "fetch failed"})`;
}

// Hỗ trợ upload ảnh chụp camera độ phân giải cao dạng base64
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Keep opt-in scan corrections as local pending samples. This route never contacts Roboflow.
app.post("/api/training-samples", async (req, res) => {
  const { image, correctedCodeId, predictedCodeId, rawLabel, confidence, consented, roboflowUploadConsent } = req.body ?? {};
  if (consented !== true) {
    return res.status(400).json({ error: "Cần đồng ý rõ ràng trước khi lưu ảnh làm mẫu." });
  }
  if (typeof correctedCodeId !== "string" || !/^[a-z0-9-]{1,40}$/.test(correctedCodeId)) {
    return res.status(400).json({ error: "Mã tái chế đã xác nhận không hợp lệ." });
  }
  if (typeof image !== "string" || image.length > 7_000_000) {
    return res.status(400).json({ error: "Ảnh không hợp lệ hoặc vượt quá giới hạn 5 MB." });
  }

  const match = image.match(/^data:image\/(jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/i);
  if (!match) {
    return res.status(400).json({ error: "Chỉ chấp nhận ảnh JPEG hoặc PNG đã mã hóa." });
  }

  const imageBytes = Buffer.from(match[2], "base64");
  if (!imageBytes.length || imageBytes.length > 5 * 1024 * 1024) {
    return res.status(400).json({ error: "Ảnh không hợp lệ hoặc vượt quá giới hạn 5 MB." });
  }
  const isPng = match[1].toLowerCase() === "png";
  const hasValidHeader = isPng
    ? imageBytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    : imageBytes.length >= 3 && imageBytes[0] === 0xff && imageBytes[1] === 0xd8 && imageBytes[2] === 0xff;
  if (!hasValidHeader) {
    return res.status(400).json({ error: "Nội dung ảnh không khớp với định dạng JPEG hoặc PNG." });
  }

  const id = randomUUID();
  const extension = isPng ? "png" : "jpg";
  const filename = `${id}.${extension}`;
  const sampleDirectory = path.join(process.cwd(), "data", "scan-learning", "pending");
  const imagePath = path.join(sampleDirectory, filename);
  const manifestPath = path.join(process.cwd(), "data", "scan-learning", "labels.jsonl");
  const metadata = {
    id,
    filename,
    correctedCodeId,
    predictedCodeId: typeof predictedCodeId === "string" && /^[a-z0-9-]{1,40}$/.test(predictedCodeId) ? predictedCodeId : null,
    roboflowUploadConsent: roboflowUploadConsent === true,
    rawLabel: typeof rawLabel === "string" ? rawLabel.trim().slice(0, 80) : "",
    confidence: typeof confidence === "number" && Number.isFinite(confidence) ? Math.min(1, Math.max(0, confidence)) : 0,
    status: "pending_review",
    createdAt: new Date().toISOString()
  };

  try {
    await mkdir(sampleDirectory, { recursive: true });
    await writeFile(imagePath, imageBytes, { flag: "wx" });
    await enqueueTrainingSampleMutation(() => appendFile(manifestPath, `${JSON.stringify(metadata)}\n`, { encoding: "utf8", flag: "a" }));
    return res.status(201).json({ id, status: metadata.status });
  } catch (error) {
    await rm(imagePath, { force: true }).catch(() => undefined);
    console.error("Could not save scan-learning sample:", error);
    return res.status(500).json({ error: "Không lưu được mẫu trên máy chủ này." });
  }
});

type TrainingSampleStatus = "pending_review" | "approved" | "rejected" | "uploading" | "uploaded";
type TrainingSampleMetadata = {
  id: string;
  filename: string;
  correctedCodeId: string;
  predictedCodeId: string | null;
  roboflowUploadConsent?: boolean;
  rawLabel: string;
  confidence: number;
  status: TrainingSampleStatus;
  createdAt: string;
  reviewedAt?: string;
  reviewNote?: string;
  uploadedAt?: string;
  roboflowImageId?: string | null;
  uploadNote?: string;
  uploadError?: string;
};
type TrainingSampleReviewState = Omit<TrainingSampleMetadata, "id" | "filename" | "correctedCodeId" | "predictedCodeId" | "rawLabel" | "confidence" | "createdAt">;

const trainingSampleDirectory = path.join(process.cwd(), "data", "scan-learning", "pending");
const trainingSampleManifestPath = path.join(process.cwd(), "data", "scan-learning", "labels.jsonl");
const trainingSampleReviewPath = path.join(process.cwd(), "data", "scan-learning", "reviews.json");
let trainingSampleMutationQueue = Promise.resolve();
const activeSampleUploads = new Set<string>();

function enqueueTrainingSampleMutation<T>(operation: () => Promise<T>): Promise<T> {
  const result = trainingSampleMutationQueue.then(operation);
  trainingSampleMutationQueue = result.then(() => undefined, () => undefined);
  return result;
}

function requireReviewAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const expectedToken = process.env.SCAN_REVIEW_ADMIN_TOKEN?.trim();
  if (!expectedToken) {
    return res.status(503).json({ error: "Chưa cấu hình SCAN_REVIEW_ADMIN_TOKEN trên máy chủ." });
  }

  const authorization = req.get("authorization") || "";
  const suppliedToken = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  const expectedBytes = Buffer.from(expectedToken);
  const suppliedBytes = Buffer.from(suppliedToken);
  if (expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) {
    return res.status(401).json({ error: "Mã quản trị hàng chờ không đúng." });
  }
  return next();
}

async function readTrainingSamples(): Promise<TrainingSampleMetadata[]> {
  const [manifest, reviewState] = await Promise.all([
    readFile(trainingSampleManifestPath, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return "";
      throw error;
    }),
    readTrainingSampleReviewState()
  ]);

  return manifest
    .split(/\r?\n/)
    .filter(Boolean)
    .flatMap((line) => {
      try {
        const sample = JSON.parse(line) as Partial<TrainingSampleMetadata>;
        if (!sample.id || !/^[0-9a-f-]{36}$/i.test(sample.id) || !sample.filename || !sample.correctedCodeId) return [];
        const state = reviewState[sample.id];
        const resolvedStatus = state?.status === "uploading" && !activeSampleUploads.has(sample.id)
          ? "approved"
          : state?.status || "pending_review";
        return [{
          ...(sample as TrainingSampleMetadata),
          ...(state || {}),
          status: resolvedStatus
        }];
      } catch {
        return [];
      }
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function readTrainingSampleReviewState(): Promise<Record<string, TrainingSampleReviewState>> {
  try {
    const contents = await readFile(trainingSampleReviewPath, "utf8");
    const parsed = JSON.parse(contents);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

async function saveTrainingSampleReviewState(id: string, update: TrainingSampleReviewState): Promise<void> {
  await enqueueTrainingSampleMutation(async () => {
    const current = await readTrainingSampleReviewState();
    const next = { ...current, [id]: { ...current[id], ...update } };
    await mkdir(path.dirname(trainingSampleReviewPath), { recursive: true });
    const temporaryPath = `${trainingSampleReviewPath}.${randomUUID()}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(next, null, 2), "utf8");
    await rename(temporaryPath, trainingSampleReviewPath);
  });
}

function isValidRoboflowSlug(value: string | undefined): value is string {
  return Boolean(value && /^[a-z0-9-]+$/i.test(value.trim()));
}

function getRoboflowUploadApiKey(): string | undefined {
  return process.env.ROBOFLOW_UPLOAD_API_KEY?.trim() || process.env.ROBOFLOW_API_KEY?.trim();
}

app.get("/api/admin/training-samples", requireReviewAdmin, async (_req, res) => {
  try {
    const samples = await readTrainingSamples();
    const workspace = process.env.ROBOFLOW_DATASET_WORKSPACE?.trim();
    const project = process.env.ROBOFLOW_DATASET_PROJECT?.trim();
    const uploadConfigured = Boolean(
      getRoboflowUploadApiKey() && isValidRoboflowSlug(workspace) && isValidRoboflowSlug(project)
    );
    return res.json({
      samples,
      total: samples.length,
      uploadConfigured,
      uploadProject: uploadConfigured ? `${workspace}/${project}` : null
    });
  } catch (error) {
    console.error("Could not read scan-review queue:", error);
    return res.status(500).json({ error: "Không đọc được hàng chờ duyệt trên máy chủ." });
  }
});

app.get("/api/admin/training-samples/:id/image", requireReviewAdmin, async (req, res) => {
  const id = req.params.id;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Mã mẫu không hợp lệ." });
  try {
    const sample = (await readTrainingSamples()).find((entry) => entry.id === id);
    if (!sample) return res.status(404).json({ error: "Không tìm thấy mẫu nhận diện." });
    const extension = sample.filename.toLowerCase().endsWith(".png") ? "png" : "jpg";
    const image = await readFile(path.join(trainingSampleDirectory, `${id}.${extension}`));
    res.setHeader("Cache-Control", "private, no-store");
    res.type(extension === "png" ? "image/png" : "image/jpeg");
    return res.send(image);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return res.status(404).json({ error: "Không tìm thấy tệp ảnh của mẫu." });
    console.error("Could not read scan-review image:", error);
    return res.status(500).json({ error: "Không đọc được ảnh mẫu." });
  }
});

app.delete("/api/admin/training-samples/:id", requireReviewAdmin, async (req, res) => {
  const id = req.params.id;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Mã mẫu không hợp lệ." });
  if (activeSampleUploads.has(id)) return res.status(409).json({ error: "Không thể xóa khi mẫu đang được tải lên Roboflow." });

  try {
    const deleted = await enqueueTrainingSampleMutation(async () => {
      if (activeSampleUploads.has(id)) throw new Error("Mẫu đang được tải lên Roboflow; hãy thử xóa lại sau.");
      const [manifest, reviewState] = await Promise.all([
        readFile(trainingSampleManifestPath, "utf8").catch((error: NodeJS.ErrnoException) => {
          if (error.code === "ENOENT") return "";
          throw error;
        }),
        readTrainingSampleReviewState()
      ]);
      const lines = manifest.split(/\r?\n/).filter(Boolean);
      let found = false;
      const remaining = lines.filter((line) => {
        try {
          const record = JSON.parse(line);
          if (record?.id === id) {
            found = true;
            return false;
          }
        } catch {
          // Preserve malformed lines so deleting one record does not destroy unrelated data.
        }
        return true;
      });
      if (!found) return false;

      const nextReviewState = { ...reviewState };
      delete nextReviewState[id];
      const manifestTemp = `${trainingSampleManifestPath}.${randomUUID()}.tmp`;
      const reviewTemp = `${trainingSampleReviewPath}.${randomUUID()}.tmp`;
      await mkdir(path.dirname(trainingSampleManifestPath), { recursive: true });
      try {
        await Promise.all([
          writeFile(manifestTemp, remaining.length ? `${remaining.join("\n")}\n` : "", "utf8"),
          writeFile(reviewTemp, JSON.stringify(nextReviewState, null, 2), "utf8")
        ]);
        await Promise.all([
          rm(path.join(trainingSampleDirectory, `${id}.jpg`), { force: true }),
          rm(path.join(trainingSampleDirectory, `${id}.png`), { force: true })
        ]);
        await rename(manifestTemp, trainingSampleManifestPath);
        await rename(reviewTemp, trainingSampleReviewPath);
        return true;
      } finally {
        await Promise.all([
          rm(manifestTemp, { force: true }).catch(() => undefined),
          rm(reviewTemp, { force: true }).catch(() => undefined)
        ]);
      }
    });

    if (!deleted) return res.status(404).json({ error: "Không tìm thấy mẫu nhận diện." });
    return res.json({ id, deleted: true, remoteCopyDeleted: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không xóa được mẫu nhận diện.";
    console.error("Could not delete scan-review sample:", message);
    if (activeSampleUploads.has(id)) return res.status(409).json({ error: "Không thể xóa khi mẫu đang được tải lên Roboflow." });
    return res.status(500).json({ error: message });
  }
});

app.post("/api/admin/training-samples/:id/review", requireReviewAdmin, async (req, res) => {
  const id = req.params.id;
  const decision = req.body?.decision;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Mã mẫu không hợp lệ." });
  if (decision !== "approved" && decision !== "rejected") {
    return res.status(400).json({ error: "Quyết định phải là approved hoặc rejected." });
  }

  try {
    const sample = (await readTrainingSamples()).find((entry) => entry.id === id);
    if (!sample) return res.status(404).json({ error: "Không tìm thấy mẫu nhận diện." });
    if (sample.status !== "pending_review") {
      return res.status(409).json({ error: "Chỉ mẫu đang chờ duyệt mới có thể được quyết định." });
    }
    const reviewNote = typeof req.body?.reviewNote === "string" ? req.body.reviewNote.trim().slice(0, 240) : "";
    await saveTrainingSampleReviewState(id, {
      status: decision,
      reviewedAt: new Date().toISOString(),
      ...(reviewNote ? { reviewNote } : {})
    });
    return res.json({ id, status: decision });
  } catch (error) {
    console.error("Could not review scan sample:", error);
    return res.status(500).json({ error: "Không cập nhật được trạng thái duyệt." });
  }
});

app.post("/api/admin/training-samples/:id/upload", requireReviewAdmin, async (req, res) => {
  const id = req.params.id;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Mã mẫu không hợp lệ." });
  if (activeSampleUploads.has(id)) return res.status(409).json({ error: "Mẫu này đang được tải lên." });

  const apiKey = getRoboflowUploadApiKey();
  const workspace = process.env.ROBOFLOW_DATASET_WORKSPACE?.trim();
  const project = process.env.ROBOFLOW_DATASET_PROJECT?.trim();
  if (!apiKey || !isValidRoboflowSlug(workspace) || !isValidRoboflowSlug(project)) {
    return res.status(503).json({ error: "Cần cấu hình ROBOFLOW_API_KEY, ROBOFLOW_DATASET_WORKSPACE và ROBOFLOW_DATASET_PROJECT trên máy chủ." });
  }

  let sample: TrainingSampleMetadata | undefined;
  try {
    sample = (await readTrainingSamples()).find((entry) => entry.id === id);
    if (!sample) return res.status(404).json({ error: "Không tìm thấy mẫu nhận diện." });
    if (sample.status !== "approved") {
      return res.status(409).json({ error: "Chỉ có thể tải mẫu đã được duyệt lên Roboflow." });
    }
    if (activeSampleUploads.has(id)) return res.status(409).json({ error: "Mẫu này đang được tải lên." });
    if (sample.roboflowUploadConsent !== true) {
      return res.status(403).json({ error: "Người gửi mẫu chưa đồng ý chia sẻ ảnh lên Roboflow." });
    }

    activeSampleUploads.add(id);
    const extension = sample.filename.toLowerCase().endsWith(".png") ? "png" : "jpg";
    const mimeType = extension === "png" ? "image/png" : "image/jpeg";
    const imageBytes = await readFile(path.join(trainingSampleDirectory, `${id}.${extension}`));
    const uploadName = `recyclescan-${id}.${extension}`;
    // Roboflow's upload API accepts the project slug as dataset_id at /dataset/{project}/upload.
    const uploadUrl = new URL(`/dataset/${encodeURIComponent(project)}/upload`, "https://api.roboflow.com");
    uploadUrl.searchParams.set("api_key", apiKey);
    uploadUrl.searchParams.set("batch", "RecycleScan - mẫu đã duyệt");
    uploadUrl.searchParams.append("tag", "recyclescan-approved");
    uploadUrl.searchParams.append("tag", `code-${sample.correctedCodeId}`);
    const form = new FormData();
    form.append("file", new Blob([imageBytes], { type: mimeType }), uploadName);
    form.append("name", uploadName);
    form.append("metadata", JSON.stringify({
      recyclescan_sample_id: sample.id,
      corrected_code_id: sample.correctedCodeId,
      predicted_code_id: sample.predictedCodeId,
      predicted_label: sample.rawLabel,
      confidence: sample.confidence,
      reviewed_at: new Date().toISOString()
    }));

    await saveTrainingSampleReviewState(id, { status: "uploading", uploadError: undefined });
    const response = await fetchRoboflowWithRetry(uploadUrl, { method: "POST", body: form });
    const responseText = await response.text();
    let responseBody: any = {};
    try { responseBody = JSON.parse(responseText); } catch { /* Roboflow may return a plain-text error. */ }
    const duplicate = response.status === 409 || responseBody?.duplicate === true;
    if ((!response.ok && !duplicate) || (!duplicate && responseBody?.success !== true)) {
      const message = typeof responseBody?.error === "string"
        ? responseBody.error
        : `Roboflow không xác nhận đã nhận ảnh (HTTP ${response.status}).`;
      throw new Error(message.replaceAll(apiKey, "[đã ẩn]").slice(0, 240));
    }

    const imageId = typeof responseBody?.id === "string"
      ? responseBody.id
      : typeof responseBody?.image?.id === "string"
        ? responseBody.image.id
        : null;
    const uploadNote = duplicate ? "Ảnh đã tồn tại trong project Roboflow; không tạo bản trùng." : undefined;
    await saveTrainingSampleReviewState(id, {
      status: "uploaded",
      uploadedAt: new Date().toISOString(),
      roboflowImageId: imageId,
      ...(uploadNote ? { uploadNote } : {}),
      uploadError: undefined
    });
    return res.json({ id, status: "uploaded", roboflowImageId: imageId, uploadNote: uploadNote || null });
  } catch (error) {
    const message = error instanceof TypeError || errorMessageChain(error).toLowerCase().includes("fetch failed")
      ? roboflowNetworkErrorMessage(error)
      : error instanceof Error ? error.message : "Không tải được mẫu lên Roboflow.";
    const safeMessage = message.replaceAll(apiKey || "\u0000", "[đã ẩn]").slice(0, 240);
    if (sample) {
      await saveTrainingSampleReviewState(id, { status: "approved", uploadError: safeMessage }).catch(() => undefined);
    }
    console.error("Could not upload approved scan sample to Roboflow:", safeMessage);
    return res.status(502).json({ error: safeMessage });
  } finally {
    activeSampleUploads.delete(id);
  }
});

// Endpoint kết nối model Roboflow đã huấn luyện; có thể chọn workflow cũ bằng ROBOFLOW_INFERENCE_MODE=workflow.
app.post("/api/roboflow-predict", async (req, res) => {
  const request = new AbortController();
  res.once("close", () => {
    if (!res.writableFinished) request.abort();
  });
  try {
    const { image } = req.body;

    if (typeof image !== "string" || !image.trim()) {
      return res.status(400).json({ error: "Thiếu dữ liệu hình ảnh (image payload)" });
    }

    const apiKey = process.env.ROBOFLOW_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: "Chưa cấu hình ROBOFLOW_API_KEY trên máy chủ." });
    }

    let typeToSend: "base64" | "url" = "base64";
    let valueToSend = image;

    if (image.startsWith("http://") || image.startsWith("https://")) {
      typeToSend = "url";
      valueToSend = image;
    } else {
      typeToSend = "base64";
      // Bỏ tiền tố Data URL (ví dụ: data:image/jpeg;base64,) nếu có.
      valueToSend = image.replace(/^data:image\/[^;]+;base64,/i, "");
    }

    const mode = getRoboflowMode();
    let inferenceUrl: URL;
    let headers: Record<string, string>;
    let body: string | undefined;

    if (mode === "workflow") {
      const workflowUrl = process.env.ROBOFLOW_WORKFLOW_URL?.trim();
      if (!workflowUrl) {
        return res.status(503).json({ error: "Chưa cấu hình ROBOFLOW_WORKFLOW_URL cho chế độ workflow." });
      }
      inferenceUrl = new URL(workflowUrl);
      headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      };
      body = JSON.stringify({
        inputs: {
          image: { type: typeToSend, value: valueToSend }
        }
      });
    } else {
      const modelId = getRoboflowModelId();
      if (!/^[a-z0-9-]+\/[a-z0-9-]+$/i.test(modelId)) {
        return res.status(500).json({ error: "ROBOFLOW_MODEL_ID không hợp lệ. Dùng dạng workspace/model-slug." });
      }

      const configuredConfidence = Number(process.env.ROBOFLOW_CONFIDENCE ?? DEFAULT_ROBOFLOW_CONFIDENCE);
      const confidence = Number.isFinite(configuredConfidence)
        ? Math.min(100, Math.max(0, configuredConfidence))
        : DEFAULT_ROBOFLOW_CONFIDENCE;
      const modelPath = modelId.split("/").map(encodeURIComponent).join("/");
      inferenceUrl = new URL(modelPath, "https://serverless.roboflow.com/");
      inferenceUrl.searchParams.set("api_key", apiKey);
      inferenceUrl.searchParams.set("confidence", String(confidence));
      inferenceUrl.searchParams.set("overlap", "30");
      headers = { "Authorization": `Bearer ${apiKey}` };

      if (typeToSend === "url") {
        inferenceUrl.searchParams.set("image", valueToSend);
      } else {
        headers["Content-Type"] = "application/x-www-form-urlencoded";
        body = valueToSend;
      }
    }

    const roboflowResponse = await fetchRoboflowWithRetry(inferenceUrl, {
      method: "POST",
      headers,
      body,
      signal: request.signal
    });

    if (!roboflowResponse.ok) {
      const errorBody = await roboflowResponse.text();
      let providerMessage = "";
      try {
        const parsedError = JSON.parse(errorBody);
        const candidate = parsedError?.error?.message ?? parsedError?.message;
        if (typeof candidate === "string") {
          providerMessage = candidate.replaceAll(apiKey, "[đã ẩn]").slice(0, 200);
        }
      } catch {
        // Do not return arbitrary provider response bodies to the browser.
      }
      console.error(`Roboflow error ${roboflowResponse.status}`);
      const lacksServerlessInferenceScope =
        roboflowResponse.status === 401 && /not authorized for serverless inference/i.test(providerMessage);
      return res.status(roboflowResponse.status).json({
        error: lacksServerlessInferenceScope
          ? "Khóa Roboflow chưa có quyền chạy suy luận."
          : `Roboflow từ chối yêu cầu (HTTP ${roboflowResponse.status}).`,
        ...(lacksServerlessInferenceScope
          ? { message: "Hãy tạo API key có quyền model:infer trong workspace, thay giá trị ROBOFLOW_API_KEY trong .env rồi khởi động lại máy chủ ứng dụng." }
          : providerMessage ? { message: providerMessage } : {})
      });
    }

    const result = await roboflowResponse.json();
    return res.json(result);
  } catch (error: any) {
    if (request.signal.aborted) return;
    const timedOut = isRoboflowConnectTimeout(error) || error?.name === "TimeoutError" || error?.name === "AbortError";
    console.error(timedOut ? "Roboflow connection timed out." : "Lỗi khi gọi Roboflow:", error?.name || "unknown");
    return res.status(timedOut ? 504 : 502).json({
      error: timedOut ? "Roboflow chưa phản hồi sau khi thử kết nối lại." : "Không thể kết nối đến máy chủ Roboflow",
      message: timedOut
        ? "Kiểm tra kết nối mạng hoặc thử lại sau ít phút. Khóa API không bị hiển thị trong thông báo này."
        : errorMessageChain(error).replaceAll(process.env.ROBOFLOW_API_KEY || "\u0000", "[đã ẩn]").slice(0, 240)
    });
  }
});

// Kiểm tra trạng thái máy chủ
app.get("/api/health", (_req, res) => {
  const mode = getRoboflowMode();
  res.json({
    status: "ok",
    roboflowConfigured: Boolean(process.env.ROBOFLOW_API_KEY),
    roboflowInferenceMode: mode,
    roboflowModel: mode === "model" ? getRoboflowModelId() : null,
    roboflowWorkflow: mode === "workflow" ? process.env.ROBOFLOW_WORKFLOW_URL?.trim() || null : null
  });
});

// Serve only the OCR files needed on demand, without exposing node_modules.
const ocrAssets = {
  "worker.min.js": "tesseract.js/dist/worker.min.js",
  "tesseract-core-lstm.wasm.js": "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "eng.traineddata.gz": "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
};

app.get("/api/ocr-assets/:file", (req, res) => {
  const file = req.params.file;
  if (!Object.hasOwn(ocrAssets, file)) return res.sendStatus(404);
  return res.sendFile(ocrAssets[file as keyof typeof ocrAssets], {
    root: path.join(process.cwd(), "node_modules"),
    maxAge: "1d",
  });
});

// Return JSON for unknown API paths instead of letting the SPA fallback serve index.html.
app.use("/api", (_req, res) => {
  return res.status(404).json({
    error: "API này không có trên máy chủ hiện tại. Hãy chạy npm run dev hoặc npm start từ thư mục dự án RecycleScan."
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
