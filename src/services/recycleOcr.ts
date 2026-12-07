import { RECYCLE_CODES } from '../data/recycleData';
import type { RoboflowDetection } from './roboflowService';

const printedCodeAliases: Record<string, string[]> = {
  'hdpe-02': ['PEHD'],
  'ldpe-04': ['PELD'],
  'for-50': ['CFOR'],
};

export function matchPrintedRecycleCode(text: string) {
  const tokens = text.toUpperCase().match(/[0-9]+|[A-Z]+(?:[^\S\r\n]*\/[^\S\r\n]*[A-Z]+)?/g) ?? [];
  if (tokens.length === 1 && (tokens[0] === 'PA' || tokens[0] === 'ABS')) {
    return RECYCLE_CODES.find(item => item.code === tokens[0]) ?? null;
  }
  // Require the full pair, in either order. PAP alone cannot distinguish 20–23.
  if (tokens.length < 2 || tokens.length > 3) return null;
  const numbers = tokens.filter(token => /^[0-9]{1,2}$/.test(token));
  if (numbers.length !== 1) return null;
  const number = numbers[0].padStart(2, '0');
  const letters = tokens.filter(token => token !== numbers[0]).join('').replace(/[^A-Z]/g, '');
  return RECYCLE_CODES.find(item => {
    const printedNumber = item.id === 'pa' ? '08' : item.id === 'abs' ? '09' : item.number;
    return printedNumber !== '00' && printedNumber === number &&
      [item.code.replace(/[^A-Z]/g, ''), ...(printedCodeAliases[item.id] ?? [])].includes(letters);
  }) ?? null;
}

export function getRecycleCropBounds(box: RoboflowDetection, size: { width: number; height: number }, padding = 0) {
  const { x, y, width, height } = box;
  if (x === undefined || y === undefined || width === undefined || height === undefined ||
      ![x, y, width, height, size.width, size.height].every(Number.isFinite) ||
      width <= 0 || height <= 0 || size.width <= 0 || size.height <= 0) return null;
  const left = Math.max(0, x - width * (0.5 + padding));
  const top = Math.max(0, y - height * (0.5 + padding));
  const right = Math.min(size.width, x + width * (0.5 + padding));
  const bottom = Math.min(size.height, y + height * (0.5 + padding));
  return right > left && bottom > top ? { left, top, width: right - left, height: bottom - top } : null;
}

export async function readRecycleRegion(
  source: string,
  box: RoboflowDetection,
  coordinateSize: { width: number; height: number } | null,
  signal: AbortSignal,
) {
  const image = new Image();
  image.src = source;
  await image.decode();
  signal.throwIfAborted();
  const size = coordinateSize ?? { width: image.naturalWidth, height: image.naturalHeight };
  const bounds = getRecycleCropBounds(box, size, 0.12);
  if (!bounds) return null;

  const sx = image.naturalWidth / size.width;
  const sy = image.naturalHeight / size.height;
  const cropWidth = bounds.width * sx;
  const cropHeight = bounds.height * sy;
  const scale = 480 / Math.max(cropWidth, cropHeight);
  const width = Math.max(1, Math.round(cropWidth * scale));
  const height = Math.max(1, Math.round(cropHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width + 24;
  canvas.height = height + 24;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Không thể tạo ảnh cận cảnh.');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, bounds.left * sx, bounds.top * sy, cropWidth, cropHeight, 12, 12, width, height);

  const { createWorker, OEM, PSM } = await import('tesseract.js');
  signal.throwIfAborted();
  const assetRoot = new URL('/api/ocr-assets/', window.location.origin);
  const worker = await createWorker('eng', OEM.LSTM_ONLY, {
    workerPath: new URL('worker.min.js', assetRoot).href,
    corePath: new URL('tesseract-core-lstm.wasm.js', assetRoot).href,
    langPath: assetRoot.href,
    workerBlobURL: false,
    errorHandler: () => undefined,
  });
  let termination: Promise<unknown> | undefined;
  const terminate = () => { termination ??= worker.terminate().catch(() => undefined); };
  signal.addEventListener('abort', terminate, { once: true });
  let rejectAbort: () => void;
  const abort = new Promise<never>((_, reject) => {
    rejectAbort = () => reject(signal.reason);
  });
  signal.addEventListener('abort', rejectAbort!, { once: true });
  try {
    signal.throwIfAborted();
    return await Promise.race([abort, (async () => {
      await worker.setParameters({
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/-',
        tessedit_pageseg_mode: PSM.SPARSE_TEXT,
      });
      const { data } = await worker.recognize(canvas);
      const item = matchPrintedRecycleCode(data.text);
      if (item && data.confidence >= 65) return item;

      // The arrows can hide the number from OCR even when the suffix is clear.
      const suffix = data.text.trim().toUpperCase();
      if (data.confidence < 65 || !/^[A-Z][A-Z\s/-]{0,9}$/.test(suffix) ||
          !RECYCLE_CODES.some(code => [code.code.replace(/[^A-Z]/g, ''), ...(printedCodeAliases[code.id] ?? [])]
            .includes(suffix.replace(/[^A-Z]/g, '')))) return null;

      await worker.setParameters({
        tessedit_char_whitelist: '0123456789',
        tessedit_pageseg_mode: PSM.SINGLE_WORD,
      });
      const { data: digits } = await worker.recognize(canvas, { rectangle: {
        left: 12 + Math.floor(width * 0.32),
        top: 12 + Math.floor(height * 0.30),
        width: Math.max(1, Math.floor(width * 0.36)),
        height: Math.max(1, Math.floor(height * 0.29)),
      } });
      const number = digits.text.trim();
      return digits.confidence >= 65 && /^\d{1,2}$/.test(number)
        ? matchPrintedRecycleCode(`${number} ${suffix}`)
        : null;
    })()]);
  } finally {
    signal.removeEventListener('abort', terminate);
    signal.removeEventListener('abort', rejectAbort!);
    terminate();
    await termination;
  }
}
