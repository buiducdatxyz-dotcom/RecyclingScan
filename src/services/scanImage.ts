import { parseRoboflowResults, sendImageToRoboflow } from './roboflowService';
import { getInferenceSize, getRefinementTiles, getScanTiles, isTileInterior, mergeScanResults, overlapsExistingRegion, projectScanBox, type ScanRegion, type TileResult } from './scanRegion';
import type { RoboflowDetection } from './roboflowService';

export async function scanImage(source: string, signal: AbortSignal, onCheckSmallSymbols: () => void) {
  const image = new Image();
  image.src = source;
  await image.decode();
  signal.throwIfAborted();
  const original = { width: image.naturalWidth, height: image.naturalHeight };
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  let fullImage = source;
  let fullSize = original;
  const longestSide = Math.max(original.width, original.height);
  if (context && longestSide > 1600) {
    const scale = 1600 / longestSide;
    canvas.width = Math.max(1, Math.round(original.width * scale));
    canvas.height = Math.max(1, Math.round(original.height * scale));
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    fullImage = canvas.toDataURL('image/jpeg', 0.94);
    fullSize = { width: canvas.width, height: canvas.height };
  }
  const response = await sendImageToRoboflow(fullImage, 'base64', signal);
  const reference = getInferenceSize(response) ?? fullSize;
  const full = parseRoboflowResults(response);
  const tiles = getScanTiles(original);
  if (!context || !tiles.length) return { results: full, reference, complete: false };

  onCheckSmallSymbols();
  const tileSignal = AbortSignal.any([signal, AbortSignal.timeout(9000)]);
  const candidates: TileResult[] = [];
  let completed = 0;
  const checkTile = async (tile: ScanRegion, tileIndex: number, anchor?: RoboflowDetection) => {
    const scale = Math.min(1, 960 / Math.max(tile.width, tile.height));
    const input = { width: Math.max(1, Math.round(tile.width * scale)), height: Math.max(1, Math.round(tile.height * scale)) };
    try {
      canvas.width = input.width;
      canvas.height = input.height;
      context.drawImage(image, tile.left, tile.top, tile.width, tile.height, 0, 0, input.width, input.height);
      const tileResponse = await sendImageToRoboflow(canvas.toDataURL('image/jpeg', 0.94), 'base64', tileSignal);
      const tileSize = getInferenceSize(tileResponse) ?? input;
      for (const result of parseRoboflowResults(tileResponse)) {
        if (!result.detected || !result.detection || !isTileInterior(result.detection, tile, tileSize, original)) continue;
        const detection = projectScanBox(result.detection, tile, tileSize, original, reference);
        if (detection && (!anchor || overlapsExistingRegion(anchor, detection, reference))) {
          candidates.push({ result: { ...result, detection }, tileIndex });
        }
      }
      completed++;
    } catch {
      // The whole-image result remains available if a supplemental request fails.
    }
  };

  let nextTile = 0;
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (nextTile < tiles.length && !tileSignal.aborted) {
      const tileIndex = nextTile++;
      await checkTile(tiles[tileIndex], tileIndex);
    }
  }));
  signal.throwIfAborted();
  let complete = completed === tiles.length;
  let results = mergeScanResults(full, candidates, reference, complete);
  if (complete) {
    const refinements = getRefinementTiles(candidates, results, original, reference);
    if (!tileSignal.aborted) {
      await Promise.all(refinements.map(({ region, anchor }, index) => checkTile(region, tiles.length + index, anchor)));
    }
    signal.throwIfAborted();
    complete = completed === tiles.length + refinements.length;
    results = mergeScanResults(full, candidates, reference, true);
  }
  return { results: results.length ? results : parseRoboflowResults({}), reference, complete };
}
