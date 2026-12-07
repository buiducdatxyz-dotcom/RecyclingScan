import { getRecycleCropBounds } from './recycleOcr';
import type { RoboflowDetection, RoboflowInferenceResponse, RoboflowParseResult } from './roboflowService';

export interface ScanSize { width: number; height: number }
export interface ScanRegion extends ScanSize { left: number; top: number }

export function getScanTiles(size: ScanSize): ScanRegion[] {
  if (Math.min(size.width, size.height) < 64) return [];
  return [[0, 0, 0.62], [1, 0, 0.62], [0, 1, 0.62], [1, 1, 0.62], [0.5, 0.5, 0.56]].map(([x, y, fraction]) => {
    const width = Math.round(size.width * fraction);
    const height = Math.round(size.height * fraction);
    return { width, height, left: Math.round((size.width - width) * x), top: Math.round((size.height - height) * y) };
  });
}

export function getInferenceSize(response: RoboflowInferenceResponse): ScanSize | null {
  const image = response.image as { width?: unknown; height?: unknown } | undefined;
  return typeof image?.width === 'number' && Number.isFinite(image.width) && image.width > 0 &&
    typeof image.height === 'number' && Number.isFinite(image.height) && image.height > 0
    ? { width: image.width, height: image.height } : null;
}

export function projectScanBox(box: RoboflowDetection, crop: ScanRegion, input: ScanSize, original: ScanSize, reference: ScanSize) {
  const bounds = getRecycleCropBounds(box, input);
  if (!bounds) return null;
  const scaleX = crop.width / input.width;
  const scaleY = crop.height / input.height;
  const ratioX = reference.width / original.width;
  const ratioY = reference.height / original.height;
  return {
    ...box,
    points: undefined,
    x: (crop.left + (bounds.left + bounds.width / 2) * scaleX) * ratioX,
    y: (crop.top + (bounds.top + bounds.height / 2) * scaleY) * ratioY,
    width: bounds.width * scaleX * ratioX,
    height: bounds.height * scaleY * ratioY
  };
}

export function overlapsExistingRegion(first: RoboflowDetection, second: RoboflowDetection, size: ScanSize) {
  const a = getRecycleCropBounds(first, size);
  const b = getRecycleCropBounds(second, size);
  if (!a || !b) return false;
  const width = Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left));
  const height = Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));
  const shared = width * height;
  const areaA = a.width * a.height;
  const areaB = b.width * b.height;
  return shared / (areaA + areaB - shared) >= 0.45 ||
    (shared / Math.min(areaA, areaB) >= 0.85 && Math.min(areaA, areaB) / Math.max(areaA, areaB) >= 0.35);
}

export function isTileInterior(box: RoboflowDetection, tile: ScanRegion, input: ScanSize, original: ScanSize) {
  const bounds = getRecycleCropBounds(box, input);
  if (!bounds) return false;
  const paddingX = input.width * 0.02;
  const paddingY = input.height * 0.02;
  return (tile.left === 0 || bounds.left >= paddingX) &&
    (tile.top === 0 || bounds.top >= paddingY) &&
    (tile.left + tile.width === original.width || bounds.left + bounds.width <= input.width - paddingX) &&
    (tile.top + tile.height === original.height || bounds.top + bounds.height <= input.height - paddingY);
}

type LocatedResult = RoboflowParseResult & { detection: RoboflowDetection };
export type TileResult = { result: LocatedResult; tileIndex: number };

export function getRefinementTiles(candidates: TileResult[], accepted: RoboflowParseResult[], original: ScanSize, reference: ScanSize) {
  const seen = accepted.flatMap(result => result.detection ? [result.detection] : []);
  const tiles: { region: ScanRegion; anchor: RoboflowDetection }[] = [];
  const side = Math.round(Math.min(original.width, original.height) * 0.30);
  for (const { result } of [...candidates].sort((a, b) => b.result.confidence - a.result.confidence)) {
    const box = result.detection;
    const bounds = getRecycleCropBounds(box, reference);
    if (!bounds || seen.some(existing => overlapsExistingRegion(existing, box, reference))) continue;
    const x = (bounds.left + bounds.width / 2) * original.width / reference.width;
    const y = (bounds.top + bounds.height / 2) * original.height / reference.height;
    const left = Math.round(Math.max(0, Math.min(original.width - side, x - side / 2)));
    const top = Math.round(Math.max(0, Math.min(original.height - side, y - side / 2)));
    tiles.push({ region: { width: side, height: side, left, top }, anchor: box });
    seen.push(box);
    if (tiles.length === 2) break;
  }
  return tiles;
}

export function mergeScanResults(full: RoboflowParseResult[], tiles: TileResult[], size: ScanSize, complete: boolean) {
  const detections = full.filter(result => result.detected);
  const sameLabel = (a: RoboflowParseResult, b: RoboflowParseResult) =>
    (a.matchedItem?.id ?? a.rawLabel) === (b.matchedItem?.id ?? b.rawLabel);
  const samePosition = (a: RoboflowParseResult, b: RoboflowParseResult) =>
    Boolean(a.detection && b.detection && overlapsExistingRegion(a.detection, b.detection, size));
  const supportingTiles = (result: RoboflowParseResult) => tiles.filter(({ result: candidate }) =>
    candidate.confidence >= 0.38 && sameLabel(result, candidate) && samePosition(result, candidate));
  const merged: RoboflowParseResult[] = [];
  for (const result of detections) {
    const support = supportingTiles(result);
    const supported = support.some(({ result: candidate }) => candidate.confidence >= 0.75) ||
      new Set(support.map(({ tileIndex }) => tileIndex)).size >= 2;
    if ((!complete || result.confidence >= 0.5 || supported) && !merged.some(existing => samePosition(existing, result))) {
      merged.push(result);
    }
  }

  const sorted = [...tiles].sort((a, b) => b.result.confidence - a.result.confidence);
  for (const candidate of sorted) {
    const { result, tileIndex } = candidate;
    if (merged.some(existing => samePosition(existing, result))) continue;
    const agrees = result.confidence >= 0.38 && supportingTiles(result).some(other => other.tileIndex !== tileIndex);
    if (result.confidence >= 0.75 || agrees) merged.push(result);
  }

  return merged;
}
