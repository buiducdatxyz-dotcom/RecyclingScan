import { MATERIAL_CATEGORIES, RECYCLE_CODES } from '../data/recycleData';
import { ROBOFLOW_LABEL_TO_CODE } from '../data/roboflowLabels';
import { RecycleCodeItem, MaterialCategoryType } from '../types';

export interface RoboflowDetection {
  class?: string;
  confidence?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  points?: Array<{ x: number; y: number }>;
}

export interface RoboflowInferenceResponse {
  outputs?: unknown[];
  predictions?: unknown;
  [key: string]: unknown;
}

export interface RoboflowParseResult {
  detection: RoboflowDetection | null;
  matchedItem: RecycleCodeItem | null;
  confidence: number;
  rawLabel: string;
  detected: boolean;
  matchLevel: 'code' | 'material' | 'label' | 'none';
  allDetections: RoboflowDetection[];
  materialType: MaterialCategoryType | null;
  message: string;
}

// Default operating threshold for the v9 phone trial.
const MIN_RECOGNITION_CONFIDENCE = 0.26;
const projectLabels = new Map(
  Object.entries(ROBOFLOW_LABEL_TO_CODE).map(([label, id]) => [normalizeLabel(label), id])
);

/** Send images through our server so the Roboflow credential never reaches the browser. */
export async function sendImageToRoboflow(
  image: string,
  imageType: 'base64' | 'url' = 'base64',
  signal?: AbortSignal
): Promise<RoboflowInferenceResponse> {
  if (!image.trim()) throw new Error('Ảnh quét đang trống. Vui lòng chọn hoặc chụp lại ảnh.');

  const typeToSend = /^https?:\/\//i.test(image) ? 'url' : imageType;
  const response = await fetch('/api/roboflow-predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({ image, imageType: typeToSend })
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof body?.error === 'string' ? body.error : 'Không thể kết nối tới mô hình Roboflow.';
    const detail = typeof body?.message === 'string' ? body.message.trim() : '';
    throw new Error(detail ? `${message} (${detail})` : message);
  }

  return body as RoboflowInferenceResponse;
}

/** This reports server configuration only; it does not verify Roboflow account access. */
export async function checkRoboflowConfigured(): Promise<boolean | null> {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) return null;
    const health = await response.json();
    return typeof health?.roboflowConfigured === 'boolean' ? health.roboflowConfigured : null;
  } catch {
    return null;
  }
}

/** Parse every sufficiently confident prediction so products can show several symbols. */
export function parseRoboflowResults(
  response: RoboflowInferenceResponse,
  minConfidence = MIN_RECOGNITION_CONFIDENCE
): RoboflowParseResult[] {
  const detections = collectDetections(response);
  detections.sort((a, b) => getConfidence(b.confidence) - getConfidence(a.confidence));
  const acceptedDetections = detections.filter((detection) => getConfidence(detection.confidence) >= minConfidence);

  if (acceptedDetections.length > 0) {
    return acceptedDetections.map((detection) => parseOneDetection(detection, detections, minConfidence));
  }

  return [parseOneDetection(detections[0] ?? null, detections, minConfidence)];
}

/** Backward-compatible helper for callers that only need the most confident result. */
export function parseRoboflowResult(response: RoboflowInferenceResponse): RoboflowParseResult {
  return parseRoboflowResults(response)[0];
}

function parseOneDetection(
  topDetection: RoboflowDetection | null,
  allDetections: RoboflowDetection[],
  minConfidence: number
): RoboflowParseResult {
  const rawLabel = topDetection?.class?.trim() || '';
  const confidence = getConfidence(topDetection?.confidence);
  const projectCodeId = projectLabels.get(normalizeLabel(rawLabel));
  const matchedItem = projectCodeId === undefined
    ? findBestRecycleCodeMatch(rawLabel)
    : RECYCLE_CODES.find((item) => item.id === projectCodeId) ?? null;
  const predictedMaterial = matchedItem?.category || inferMaterialFamily(rawLabel);

  if (topDetection && matchedItem && confidence >= minConfidence) {
    return {
      detection: topDetection,
      matchedItem,
      confidence,
      rawLabel,
      detected: true,
      matchLevel: 'code',
      allDetections,
      materialType: matchedItem.category,
      message: `Mô hình đọc được nhãn “${rawLabel}”. Hãy kiểm tra mã trước khi lưu.`
    };
  }

  if (topDetection && !matchedItem && predictedMaterial && confidence >= minConfidence) {
    const materialTitle = MATERIAL_CATEGORIES.find((category) => category.materialType === predictedMaterial)?.title;
    return {
      detection: topDetection,
      matchedItem: null,
      confidence,
      rawLabel,
      detected: true,
      matchLevel: 'material',
      allDetections,
      materialType: predictedMaterial,
      message: `Mô hình gợi ý nhóm ${materialTitle?.toLowerCase() || predictedMaterial}, nhưng chưa đủ cơ sở xác nhận mã cụ thể. Hãy chọn mã đúng theo ký hiệu thật.`
    };
  }

  if (topDetection && rawLabel && confidence >= minConfidence) {
    return {
      detection: topDetection, matchedItem: null, confidence, rawLabel, detected: true,
      matchLevel: 'label', allDetections, materialType: null,
      message: 'Roboflow đã trả về nhãn này. App chưa có đủ thông tin để xác nhận vật liệu. Bạn có thể chọn mã nếu đọc được trên ảnh.'
    };
  }

  const reason = !topDetection
    ? 'Chưa tìm thấy ký hiệu trong ảnh.'
    : !matchedItem
      ? predictedMaterial
        ? `Điểm mô hình ${(confidence * 100).toFixed(0)}% còn thấp để gợi ý nhóm vật liệu.`
        : `Chưa ghép được nhãn “${rawLabel}” với một nhóm vật liệu.`
      : `Điểm mô hình ${(confidence * 100).toFixed(0)}% còn thấp để xác nhận mã.`;

  return {
    detection: topDetection,
    matchedItem: null,
    confidence,
    rawLabel,
    detected: false,
    matchLevel: 'none',
    allDetections,
    materialType: null,
    message: `${reason} Hãy đưa ký hiệu vào giữa khung, chụp rõ nét hơn hoặc thử ảnh khác.`
  };
}

function collectDetections(value: unknown, result: RoboflowDetection[] = [], seen = new Set<object>()): RoboflowDetection[] {
  if (!value || typeof value !== 'object') return result;
  if (seen.has(value)) return result;
  seen.add(value);

  if (Array.isArray(value)) {
    const directDetections = value.filter(isDetection);
    if (directDetections.length > 0) {
      result.push(...directDetections);
      return result;
    }
    for (const entry of value) collectDetections(entry, result, seen);
    return result;
  }

  if (isDetection(value)) result.push(value);
  for (const entry of Object.values(value)) collectDetections(entry, result, seen);
  return result;
}

function isDetection(value: unknown): value is RoboflowDetection {
  return Boolean(
    value &&
    typeof value === 'object' &&
    typeof (value as RoboflowDetection).class === 'string'
  );
}

function getConfidence(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  const normalized = numeric > 1 && numeric <= 100 ? numeric / 100 : numeric;
  return Math.min(1, Math.max(0, normalized));
}

/** Match a code only when its printed suffix agrees; a shared number is not enough. */
function findBestRecycleCodeMatch(label: string): RecycleCodeItem | null {
  if (!label) return null;

  const normalized = normalizeLabel(label);
  const foundNumbers = Array.from(normalized.matchAll(/(?<!\d)(\d{2})(?!\d)/g), (match) => match[1]);
  const uniqueNumbers = Array.from(new Set(foundNumbers));
  if (uniqueNumbers.length === 1) {
    const item = RECYCLE_CODES.find((candidate) => candidate.number === uniqueNumbers[0]);
    if (!item) return null;

    const suffix = normalized
      .replace(new RegExp(`(?<!\\d)${uniqueNumbers[0]}(?!\\d)`), ' ')
      .replace(/\b(?:CLASS|CODE|RECYCLING|SYMBOL)\b/g, ' ')
      .trim();
    if (!suffix) return item.number === '23' ? null : item;

    return getCodeAliases(item).some((alias) => suffix.replace(/\s+/g, '') === normalizeLabel(alias).replace(/\s+/g, '')) ? item : null;
  }
  if (uniqueNumbers.length > 1) return null;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const codeMatches = RECYCLE_CODES.filter((item) =>
    [item.code, item.number].some((alias) => {
      const normalizedAlias = normalizeLabel(alias);
      return normalizedAlias && (tokens.includes(normalizedAlias) || containsPhrase(normalized, normalizedAlias));
    })
  );
  const uniqueMatches = Array.from(new Map(codeMatches.map((item) => [item.id, item])).values());
  return uniqueMatches.length === 1 ? uniqueMatches[0] : null;
}

function getCodeAliases(item: RecycleCodeItem): string[] {
  const aliases = [item.code];
  if (item.code === 'HDPE') aliases.push('PEHD', 'PE HD');
  if (item.code === 'LDPE') aliases.push('PELD', 'PE LD');
  if (item.code === 'C/PAP') aliases.push('CPAP', 'C PAP');
  if (item.code === 'C/LDPE') aliases.push('CLDPE', 'C LDPE');
  if (item.number === '50' && item.code === 'FOR') aliases.push('C FOR', 'CFOR');
  return aliases;
}

function normalizeLabel(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function containsPhrase(text: string, phrase: string): boolean {
  if (!text || !phrase) return false;
  return ` ${text} `.includes(` ${phrase} `);
}

/** Return a broad material only for a single, unambiguous family signal. */
function inferMaterialFamily(label: string): MaterialCategoryType | null {
  const normalized = normalizeLabel(label);
  if (!normalized) return null;

  const numbers = Array.from(new Set(Array.from(normalized.matchAll(/(?<!\d)(\d{2})(?!\d)/g), (match) => match[1])));
  if (numbers.length > 1) return null;

  const tokens = new Set(normalized.split(/\s+/));
  const isComposite =
    /\bC\s+(?:PAP|LDPE|ALU|PP)\b/.test(normalized) ||
    ['CPAP', 'CLDPE', 'CPP', 'CSL', 'COMPOSITE', 'LAMINATE'].some((token) => tokens.has(token));
  const families = new Set<MaterialCategoryType>();

  if (isComposite) families.add('composite');
  if (!isComposite && ['PAP', 'PAPER', 'CARDBOARD', 'CARTON'].some((token) => tokens.has(token))) families.add('paper');
  if (!isComposite && ['PP', 'PET', 'HDPE', 'PEHD', 'PVC', 'LDPE', 'PELD', 'PS', 'OTHER', 'PC', 'ABS', 'PA', 'PLASTIC'].some((token) => tokens.has(token))) families.add('plastic');
  // In labels such as 90-C-ALU, the "C" prefix means a composite containing
  // aluminium; it must not be treated as a pure-metal recycling code.
  if (!isComposite && ['FE', 'ALU', 'STEEL', 'IRON', 'METAL', 'ALUMINUM', 'ALUMINIUM'].some((token) => tokens.has(token))) families.add('metal');
  if (['TEX', 'FABRIC', 'TEXTILE', 'COTTON', 'JUTE'].some((token) => tokens.has(token))) families.add('fabric');
  if (['GL', 'GLASS'].some((token) => tokens.has(token))) families.add('glass');
  if (['FOR', 'WOOD', 'CORK'].some((token) => tokens.has(token))) families.add('wood');

  if (numbers.length === 1 && numbers[0] !== '23') {
    const item = RECYCLE_CODES.find((candidate) => candidate.number === numbers[0]);
    if (item) families.add(item.category);
  }

  return families.size === 1 ? Array.from(families)[0] : null;
}
