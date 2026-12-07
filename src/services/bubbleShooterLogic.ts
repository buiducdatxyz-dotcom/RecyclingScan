import { RecycleCodeItem } from '../types';

export const BUBBLE_COLUMNS = 9;
export const BUBBLE_RADIUS_RATIO = 0.48;
export const BUBBLE_ROW_PITCH = Math.sqrt(3) / 2;

export interface BubbleCell {
  id: string;
  row: number;
  col: number;
  item: RecycleCodeItem;
  /** Original stagger parity, kept stable when a pressure row is added. */
  staggerRow?: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface BoardSize {
  width: number;
  height: number;
  diameter: number;
}

export function bubbleCenter(row: number, col: number, board: BoardSize, staggerRow = row): Point {
  const sidePadding = (board.width - BUBBLE_COLUMNS * board.diameter) / 2;
  const rowOffset = Math.abs(staggerRow % 2) === 0 ? board.diameter * 0.25 : -board.diameter * 0.25;
  return {
    x: sidePadding + (col + 0.5) * board.diameter + rowOffset,
    y: board.diameter * 1.28 + row * board.diameter * BUBBLE_ROW_PITCH
  };
}

type BubbleSlot = Pick<BubbleCell, 'row' | 'col' | 'staggerRow'>;

export function getBubbleNeighbors(cell: BubbleSlot): BubbleSlot[] {
  const staggerRow = cell.staggerRow ?? cell.row;
  const adjacentCols = Math.abs(staggerRow % 2) === 0 ? [cell.col, cell.col + 1] : [cell.col - 1, cell.col];
  return [
    { row: cell.row, col: cell.col - 1, staggerRow },
    { row: cell.row, col: cell.col + 1, staggerRow },
    ...adjacentCols.map((col) => ({ row: cell.row - 1, col, staggerRow: staggerRow - 1 })),
    ...adjacentCols.map((col) => ({ row: cell.row + 1, col, staggerRow: staggerRow + 1 }))
  ].filter((slot) => slot.row >= 0 && slot.col >= 0 && slot.col < BUBBLE_COLUMNS);
}

export function createStartingGrid(codes: RecycleCodeItem[], rows: number, idFactory: () => string): BubbleCell[] {
  if (codes.length === 0) return [];
  return Array.from({ length: rows }, (_, row) => createRandomRow(row, row, codes, idFactory)).flat();
}

/** Add a fresh top row and push the existing lattice down without changing its stagger layout. */
export function pushGridDownWithTopRow(
  grid: BubbleCell[],
  codes: RecycleCodeItem[],
  idFactory: () => string
): BubbleCell[] {
  if (codes.length === 0) return grid;
  const topStagger = grid.length
    ? Math.min(...grid.map((cell) => cell.staggerRow ?? cell.row)) - 1
    : 0;
  const newTopRow = createRandomRow(0, topStagger, codes, idFactory);
  const shiftedGrid = grid.map((cell) => ({ ...cell, row: cell.row + 1 }));
  return [...newTopRow, ...shiftedGrid];
}

function createRandomRow(
  row: number,
  staggerRow: number,
  codes: RecycleCodeItem[],
  idFactory: () => string
): BubbleCell[] {
  const cells: BubbleCell[] = [];
  let previousGroupId = '';
  for (let group = 0; group < BUBBLE_COLUMNS / 3; group += 1) {
    const availableCodes = codes.length > 1 ? codes.filter((code) => code.id !== previousGroupId) : codes;
    const item = availableCodes[Math.floor(Math.random() * availableCodes.length)] || codes[0];
    previousGroupId = item.id;
    for (let offset = 0; offset < 3; offset += 1) {
      const col = group * 3 + offset;
      cells.push({ id: idFactory(), row, col, item, staggerRow });
    }
  }
  return cells;
}

export function findOpenSlotNear(
  point: Point,
  hit: BubbleCell | null,
  grid: BubbleCell[],
  board: BoardSize
): BubbleSlot | null {
  const occupied = new Set(grid.map((cell) => `${cell.row}:${cell.col}`));
  const topRowCell = grid.filter((cell) => cell.row === 0)[0];
  const highestGridRow = grid.length ? Math.min(...grid.map((cell) => cell.row)) : 0;
  const highestGridCell = grid.find((cell) => cell.row === highestGridRow);
  const topStagger = topRowCell
    ? topRowCell.staggerRow ?? topRowCell.row
    : highestGridCell
      ? (highestGridCell.staggerRow ?? highestGridCell.row) - 1
      : 0;
  const candidates = hit
    ? getBubbleNeighbors(hit).filter((slot) => !occupied.has(`${slot.row}:${slot.col}`))
    : Array.from({ length: BUBBLE_COLUMNS }, (_, col) => ({ row: 0, col, staggerRow: topStagger }))
      .filter((slot) => !occupied.has(`${slot.row}:${slot.col}`));

  if (candidates.length > 0) {
    return candidates.sort((a, b) => {
      const pointA = bubbleCenter(a.row, a.col, board, a.staggerRow ?? a.row);
      const pointB = bubbleCenter(b.row, b.col, board, b.staggerRow ?? b.row);
      return distance(pointA, point) - distance(pointB, point);
    })[0];
  }

  const maxRow = Math.max(0, ...grid.map((cell) => cell.row)) + 2;
  const fallback: BubbleSlot[] = [];
  const staggerForRow = (row: number) => {
    const sameRow = grid.find((cell) => cell.row === row);
    if (sameRow) return sameRow.staggerRow ?? sameRow.row;
    const above = grid.find((cell) => cell.row === row - 1);
    if (above) return (above.staggerRow ?? above.row) + 1;
    const below = grid.find((cell) => cell.row === row + 1);
    if (below) return (below.staggerRow ?? below.row) - 1;
    return row;
  };
  for (let row = 0; row <= maxRow; row += 1) {
    for (let col = 0; col < BUBBLE_COLUMNS; col += 1) {
      if (!occupied.has(`${row}:${col}`)) fallback.push({ row, col, staggerRow: staggerForRow(row) });
    }
  }
  return fallback.sort((a, b) => {
    const pointA = bubbleCenter(a.row, a.col, board, a.staggerRow ?? a.row);
    const pointB = bubbleCenter(b.row, b.col, board, b.staggerRow ?? b.row);
    return distance(pointA, point) - distance(pointB, point);
  })[0] || null;
}

export function removeMatchedCluster(grid: BubbleCell[], startId: string): { remaining: BubbleCell[]; popped: number } {
  const start = grid.find((cell) => cell.id === startId);
  if (!start) return { remaining: grid, popped: 0 };

  const bySlot = new Map(grid.map((cell) => [`${cell.row}:${cell.col}`, cell]));
  const matched = new Set<string>([start.id]);
  const queue = [start];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const neighbor of getBubbleNeighbors(current)) {
      const bubble = bySlot.get(`${neighbor.row}:${neighbor.col}`);
      if (bubble && bubble.item.id === start.item.id && !matched.has(bubble.id)) {
        matched.add(bubble.id);
        queue.push(bubble);
      }
    }
  }

  if (matched.size < 3) return { remaining: grid, popped: 0 };

  const withoutMatch = grid.filter((cell) => !matched.has(cell.id));
  const remainingIds = new Set<string>();
  const remainingBySlot = new Map(withoutMatch.map((cell) => [`${cell.row}:${cell.col}`, cell]));
  const ceilingQueue = withoutMatch.filter((cell) => cell.row === 0);
  ceilingQueue.forEach((cell) => remainingIds.add(cell.id));
  while (ceilingQueue.length > 0) {
    const current = ceilingQueue.shift()!;
    for (const neighbor of getBubbleNeighbors(current)) {
      const bubble = remainingBySlot.get(`${neighbor.row}:${neighbor.col}`);
      if (bubble && !remainingIds.has(bubble.id)) {
        remainingIds.add(bubble.id);
        ceilingQueue.push(bubble);
      }
    }
  }

  const connected = withoutMatch.filter((cell) => remainingIds.has(cell.id));
  return { remaining: connected, popped: grid.length - connected.length };
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
