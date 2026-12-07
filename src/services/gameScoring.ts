export const MAX_GAME_SCORE = 1000;
export const GAME_SCORE_LOSS_PER_SECOND = 5;

export function scoreForElapsedMs(elapsedMs: number): number {
  const elapsedSeconds = Math.max(0, elapsedMs) / 1000;
  return Math.max(0, Math.floor(MAX_GAME_SCORE - elapsedSeconds * GAME_SCORE_LOSS_PER_SECOND));
}

export function formatElapsedTime(elapsedMs: number): string {
  const totalSeconds = Math.floor(Math.max(0, elapsedMs) / 1000);
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}
