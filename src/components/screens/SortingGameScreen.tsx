import { CSSProperties, PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, Gamepad2, Pause, Play, RotateCcw, Sparkles, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { RECYCLE_CODES } from '../../data/recycleData';
import { RecycleCodeItem } from '../../types';
import { RecycleSymbolIcon } from '../RecycleSymbolIcon';
import {
  BoardSize,
  BubbleCell,
  bubbleCenter,
  BUBBLE_RADIUS_RATIO,
  createStartingGrid,
  distance,
  findOpenSlotNear,
  pushGridDownWithTopRow,
  removeMatchedCluster
} from '../../services/bubbleShooterLogic';
import { formatElapsedTime } from '../../services/gameScoring';
import { SortingGameSounds } from '../../services/sortingGameSounds';

type GamePhase = 'intro' | 'playing' | 'paused' | 'over' | 'won';
type Difficulty = 'easy' | 'normal' | 'hard';
const GAME_TIME_LIMIT_MS = 3 * 60 * 1000;

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  item: RecycleCodeItem;
}

interface PopEffect {
  id: string;
  x: number;
  y: number;
  popped: number;
  color: string;
  cells: Array<{ x: number; y: number }>;
}

interface ComboCallout {
  id: string;
  label: 'GOOD' | 'PERFECT' | 'EXCELLENT';
  streak: number;
}

const GAME_CODE_IDS = ['pet-01', 'hdpe-02', 'alu-41', 'pap-20', 'gl-70', 'comp-84', 'tex-60', 'for-50'];
const GAME_CODES = GAME_CODE_IDS
  .map((id) => RECYCLE_CODES.find((item) => item.id === id))
  .filter((item): item is RecycleCodeItem => Boolean(item));
const CODE_BUBBLE_STYLE: Record<string, string> = {
  'pet-01': 'from-cyan-200 to-cyan-500 border-cyan-100',
  'hdpe-02': 'from-blue-200 to-blue-500 border-blue-100',
  'alu-41': 'from-slate-100 to-slate-400 border-white',
  'pap-20': 'from-amber-100 to-amber-400 border-amber-50',
  'gl-70': 'from-teal-100 to-teal-400 border-teal-50',
  'comp-84': 'from-violet-200 to-violet-500 border-violet-100',
  'tex-60': 'from-pink-200 to-pink-500 border-pink-100',
  'for-50': 'from-orange-200 to-orange-500 border-orange-100'
};

const WASTE_ICON: Record<string, string> = {
  'pet-01': '🧴',
  'hdpe-02': '🍼',
  'alu-41': '🥫',
  'pap-20': '📦',
  'gl-70': '🍾',
  'comp-84': '🧃',
  'tex-60': '👕',
  'for-50': '🪵'
};
const WASTE_IMAGE: Record<string, string> = {
  'hdpe-02': '/waste/hdpe-jug.svg',
  'comp-84': '/waste/composite-carton.svg'
};
const WASTE_IMAGE_ALT: Record<string, string> = {
  'hdpe-02': 'Can nhựa HDPE có tay cầm, thường dùng đựng sữa hoặc nước giặt',
  'comp-84': 'Hộp carton đa lớp'
};
const POP_COLOR: Record<string, string> = {
  'pet-01': '#22d3ee',
  'hdpe-02': '#60a5fa',
  'alu-41': '#e2e8f0',
  'pap-20': '#fbbf24',
  'gl-70': '#2dd4bf',
  'comp-84': '#c084fc',
  'tex-60': '#f472b6',
  'for-50': '#fb923c'
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const randomCode = (codes: RecycleCodeItem[]) => codes[Math.floor(Math.random() * codes.length)] || GAME_CODES[0];
const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: 'Dễ', normal: 'Thường', hard: 'Khó' };
const startingRows = (difficulty: Difficulty) => difficulty === 'easy' ? 4 : difficulty === 'normal' ? 5 : 6;
const startingCodeCount = (difficulty: Difficulty) => difficulty === 'easy' ? 4 : difficulty === 'normal' ? 6 : GAME_CODES.length;
const lastLayoutKey = (difficulty: Difficulty) => `recycle_sorting_last_layout_${difficulty}`;

function readLastLayout(difficulty: Difficulty): string {
  try {
    return sessionStorage.getItem(lastLayoutKey(difficulty)) || '';
  } catch {
    return '';
  }
}

function getBoardSize(width: number, height: number): BoardSize {
  return {
    width,
    height,
    diameter: Math.min(42, Math.max(28, width / 10))
  };
}

function launcherOrigin(board: BoardSize) {
  return { x: board.width / 2, y: board.height - board.diameter * 1.55 };
}

function shotVector(point: { x: number; y: number }, board: BoardSize) {
  const origin = launcherOrigin(board);
  let dx = point.x - origin.x;
  let dy = point.y - origin.y;
  if (dy > -board.diameter * 0.35) dy = -board.diameter * 0.35;
  const length = Math.hypot(dx, dy) || 1;
  return { origin, vx: (dx / length) * 520, vy: (dy / length) * 520 };
}

function findNearestBubble(point: { x: number; y: number }, grid: BubbleCell[], board: BoardSize, maxDistance: number) {
  let nearest: BubbleCell | null = null;
  let nearestDistance = maxDistance;
  for (const bubble of grid) {
    const bubbleDistance = distance(bubbleCenter(bubble.row, bubble.col, board, bubble.staggerRow ?? bubble.row), point);
    if (bubbleDistance < nearestDistance) {
      nearest = bubble;
      nearestDistance = bubbleDistance;
    }
  }
  return nearest;
}

function traceTrajectory(
  aim: { x: number; y: number },
  board: BoardSize,
  grid: BubbleCell[]
): Array<{ x: number; y: number }> {
  const { origin, vx: initialVx, vy: initialVy } = shotVector(aim, board);
  const points = [origin];
  let x = origin.x;
  let y = origin.y;
  let vx = initialVx;
  const vy = initialVy;
  const step = Math.max(2, board.diameter * 0.11);
  const maxSteps = Math.ceil(board.height * 2.5 / step);

  for (let index = 0; index < maxSteps; index += 1) {
    x += (vx / Math.abs(vy)) * step;
    y -= step;

    const radius = board.diameter * 0.48;
    if (x < radius) {
      x = radius + (radius - x);
      vx = Math.abs(vx);
      points.push({ x, y });
    } else if (x > board.width - radius) {
      x = board.width - radius - (x - (board.width - radius));
      vx = -Math.abs(vx);
      points.push({ x, y });
    }

    if (index % 3 === 0) points.push({ x, y });
    if (y <= board.diameter * 0.55) {
      points.push({ x, y: Math.max(radius, y) });
      break;
    }

    const hitsBubble = grid.some((bubble) => distance(bubbleCenter(bubble.row, bubble.col, board, bubble.staggerRow ?? bubble.row), { x, y }) <= board.diameter * 0.91);
    if (hitsBubble) {
      points.push({ x, y });
      break;
    }
  }
  return points;
}

export const SortingGameScreen = ({ onClose, vibrationEnabled = true }: { onClose: () => void; vibrationEnabled?: boolean }) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [endReason, setEndReason] = useState<'timeout' | 'limit' | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [bubblesCleared, setBubblesCleared] = useState(0);
  const [grid, setGrid] = useState<BubbleCell[]>([]);
  const [currentItem, setCurrentItem] = useState<RecycleCodeItem>(GAME_CODES[0]);
  const [nextItem, setNextItem] = useState<RecycleCodeItem>(GAME_CODES[1]);
  const [feedback, setFeedback] = useState('Ngắm vào lưới, ghép ít nhất 3 bóng cùng mã để làm nổ.');
  const [projectile, setProjectile] = useState<Projectile | null>(null);
  const [pressureRowId, setPressureRowId] = useState<string | null>(null);
  const [popEffect, setPopEffect] = useState<PopEffect | null>(null);
  const [comboCallout, setComboCallout] = useState<ComboCallout | null>(null);
  const [aimPoint, setAimPoint] = useState({ x: 180, y: 150 });
  const [boardSize, setBoardSize] = useState<BoardSize>({ width: 360, height: 480, diameter: 36 });
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(localStorage.getItem('recycle_sorting_game_best_bubbles') || 0);
    } catch {
      return 0;
    }
  });
  const [soundOn, setSoundOn] = useState(true);
  const [sounds] = useState(() => new SortingGameSounds());

  const boardRef = useRef<HTMLDivElement>(null);
  const musicRef = useRef<HTMLAudioElement>(null);
  const gridRef = useRef<BubbleCell[]>(grid);
  const currentItemRef = useRef(currentItem);
  const nextItemRef = useRef(nextItem);
  const activeCodesRef = useRef<RecycleCodeItem[]>(GAME_CODES.slice(0, 4));
  const projectileRef = useRef<Projectile | null>(null);
  const noPopShotsRef = useRef(0);
  const comboRef = useRef(0);
  const comboCalloutTimerRef = useRef<number | null>(null);
  const aimingPointerIdRef = useRef<number | null>(null);
  const lastLayoutSignatureRef = useRef<Record<Difficulty, string>>({
    easy: readLastLayout('easy'),
    normal: readLastLayout('normal'),
    hard: readLastLayout('hard')
  });
  const resolveShotRef = useRef<(shot: Projectile) => void>(() => undefined);
  const elapsedBeforeRunRef = useRef(0);
  const runStartedAtRef = useRef<number | null>(null);

  const score = bubblesCleared;
  const level = Math.floor(bubblesCleared / 12) + 1;
  const codePoolIncrease = difficulty === 'easy' ? 2 : difficulty === 'normal' ? 1 : 0;
  const codePoolSize = Math.min(
    startingCodeCount(difficulty) + Math.floor((level - 1) / 2) * codePoolIncrease,
    GAME_CODES.length
  );
  const activeCodes = useMemo(() => GAME_CODES.slice(0, codePoolSize), [codePoolSize]);

  const vibrate = (pattern: number | number[]) => {
    if (!vibrationEnabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
    navigator.vibrate(pattern);
  };

  useEffect(() => {
    const music = musicRef.current;
    return () => {
      if (comboCalloutTimerRef.current !== null) window.clearTimeout(comboCalloutTimerRef.current);
      music?.pause();
      sounds.dispose();
    };
  }, [sounds]);

  gridRef.current = grid;
  currentItemRef.current = currentItem;
  nextItemRef.current = nextItem;
  activeCodesRef.current = activeCodes;

  const stopTimer = () => {
    if (runStartedAtRef.current === null) return;
    elapsedBeforeRunRef.current += performance.now() - runStartedAtRef.current;
    runStartedAtRef.current = null;
    setElapsedMs(elapsedBeforeRunRef.current);
  };

  const resumeTimer = () => {
    if (soundOn) playAudio();
    if (runStartedAtRef.current === null) runStartedAtRef.current = performance.now();
  };

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const measure = () => {
      const bounds = board.getBoundingClientRect();
      if (bounds.width > 0 && bounds.height > 0) setBoardSize(getBoardSize(bounds.width, bounds.height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase === 'playing' && grid.some((bubble) => bubbleCenter(bubble.row, bubble.col, boardSize, bubble.staggerRow ?? bubble.row).y + boardSize.diameter / 2 >= boardSize.height - boardSize.diameter * 1.9)) {
      setEndReason('limit');
      setPhase('over');
      stopTimer();
      vibrate([65, 35, 65]);
      setFeedback('Một bóng đã vượt qua vạch giới hạn. Thử lại nhé!');
    }
  }, [phase, grid, boardSize, vibrationEnabled]);

  useEffect(() => {
    if ((phase !== 'won' && phase !== 'over') || score <= bestScore) return;
    setBestScore(score);
    try {
      localStorage.setItem('recycle_sorting_game_best_bubbles', String(score));
    } catch {
      // The game remains playable if browser storage is unavailable.
    }
  }, [phase, score, bestScore]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      if (runStartedAtRef.current !== null) {
        const currentElapsed = elapsedBeforeRunRef.current + performance.now() - runStartedAtRef.current;
        if (currentElapsed >= GAME_TIME_LIMIT_MS) {
          elapsedBeforeRunRef.current = GAME_TIME_LIMIT_MS;
          runStartedAtRef.current = null;
          setElapsedMs(GAME_TIME_LIMIT_MS);
          setEndReason('timeout');
          setFeedback('Đã hết 3 phút! Ván chơi kết thúc.');
          setPhase('over');
        } else {
          setElapsedMs(currentElapsed);
        }
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase]);

  const playAudio = () => {
    sounds.setEnabled(true);
    sounds.unlock();
    const music = musicRef.current;
    if (!music) return;
    music.volume = 0.32;
    void music.play().catch(() => undefined);
  };

  useEffect(() => {
    if (phase !== 'playing' || !soundOn) {
      musicRef.current?.pause();
      sounds.setEnabled(false);
    }
  }, [phase, soundOn, sounds]);

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame = 0;
    let previousTime = 0;

    const animate = (time: number) => {
      const moving = projectileRef.current;
      if (!moving) return;
      const delta = previousTime === 0 ? 1 / 60 : Math.min((time - previousTime) / 1000, 1 / 30);
      previousTime = time;
      let x = moving.x + moving.vx * delta;
      let y = moving.y + moving.vy * delta;
      const radius = boardSize.diameter * BUBBLE_RADIUS_RATIO;

      if (x <= radius) {
        x = radius + (radius - x);
        moving.vx = Math.abs(moving.vx);
      } else if (x >= boardSize.width - radius) {
        x = boardSize.width - radius - (x - (boardSize.width - radius));
        moving.vx = -Math.abs(moving.vx);
      }

      const currentGrid = gridRef.current;
      const hit = findNearestBubble({ x, y }, currentGrid, boardSize, boardSize.diameter * 0.94);
      const hitCeiling = y <= boardSize.diameter * 0.55;
      if (hit || hitCeiling) {
        const resolvedShot = { ...moving, x, y };
        projectileRef.current = null;
        setProjectile(null);
        resolveShotRef.current(resolvedShot);
        return;
      }

      moving.x = x;
      moving.y = y;
      setProjectile({ ...moving });
      frame = requestAnimationFrame(animate);
    };

    if (projectileRef.current) frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [phase, boardSize, grid, projectile !== null]);

  const startGame = () => {
    if (musicRef.current) musicRef.current.currentTime = 0;
    if (soundOn) playAudio();
    const initialCodes = GAME_CODES.slice(0, startingCodeCount(difficulty));
    let initialGrid = createStartingGrid(initialCodes, startingRows(difficulty), makeId);
    let layoutSignature = initialGrid.map((cell) => cell.item.id).join('|');
    const previousLayout = lastLayoutSignatureRef.current[difficulty];
    for (let attempt = 0; layoutSignature === previousLayout && attempt < 12; attempt += 1) {
      initialGrid = createStartingGrid(initialCodes, startingRows(difficulty), makeId);
      layoutSignature = initialGrid.map((cell) => cell.item.id).join('|');
    }
    lastLayoutSignatureRef.current[difficulty] = layoutSignature;
    try {
      sessionStorage.setItem(lastLayoutKey(difficulty), layoutSignature);
    } catch {
      // Random layouts still work when session storage is unavailable.
    }
    const first = randomCode(initialCodes);
    let second = randomCode(initialCodes);
    while (second.id === first.id && initialCodes.length > 1) second = randomCode(initialCodes);
    gridRef.current = initialGrid;
    projectileRef.current = null;
    elapsedBeforeRunRef.current = 0;
    runStartedAtRef.current = performance.now();
    noPopShotsRef.current = 0;
    comboRef.current = 0;
    aimingPointerIdRef.current = null;
    setEndReason(null);
    setGrid(initialGrid);
    setElapsedMs(0);
    setBubblesCleared(0);
    setPressureRowId(null);
    setComboCallout(null);
    if (comboCalloutTimerRef.current !== null) window.clearTimeout(comboCalloutTimerRef.current);
    setPopEffect(null);
    setCurrentItem(first);
    setNextItem(second);
    setProjectile(null);
    setAimPoint({ x: boardSize.width / 2, y: boardSize.diameter * 1.5 });
    setFeedback('Vuốt trên lưới để ngắm, rồi nhấn bóng ký hiệu trên bệ phóng để bắn.');
    setPhase('playing');
  };

  const resolveShot = useCallback((shot: Projectile) => {
    const currentGrid = gridRef.current;
    const hit = findNearestBubble({ x: shot.x, y: shot.y }, currentGrid, boardSize, boardSize.diameter * 1.08);
    const slot = findOpenSlotNear({ x: shot.x, y: shot.y }, hit, currentGrid, boardSize);

    const registerMiss = (nextGrid: BubbleCell[], reason: string) => {
      const missedShots = noPopShotsRef.current + 1;
      comboRef.current = 0;
      vibrate(missedShots >= 3 ? [45, 25, 55] : 24);
      if (missedShots >= 3) {
        const pushedGrid = pushGridDownWithTopRow(nextGrid, activeCodesRef.current, makeId);
        setPressureRowId(pushedGrid[0].id);
        sounds.pressure();
        noPopShotsRef.current = 0;
        gridRef.current = pushedGrid;
        setGrid(pushedGrid);
        setFeedback('3 lượt bắn chưa làm vỡ bóng rác — lưới đã bị đẩy xuống và sinh thêm một hàng mới.');
        return;
      }
      noPopShotsRef.current = missedShots;
      gridRef.current = nextGrid;
      setGrid(nextGrid);
      setFeedback(`${reason} Bắn chưa nổ: ${missedShots}/3; đủ 3 lượt sẽ thêm một hàng.`);
    };

    if (!slot) {
      registerMiss(currentGrid, 'Lưới đã kín, hãy ghép các ký hiệu để mở chỗ trống.');
      return;
    }

    const placed: BubbleCell = {
      id: makeId(),
      row: slot.row,
      col: slot.col,
      staggerRow: slot.staggerRow ?? slot.row,
      item: shot.item
    };
    const resolution = removeMatchedCluster([...currentGrid, placed], placed.id);

    if (resolution.popped > 0) {
      noPopShotsRef.current = 0;
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      sounds.pop(nextCombo);
      vibrate(nextCombo > 1 && nextCombo % 3 === 0 ? [22, 22, 42] : 20);
      if (nextCombo >= 2) {
        const label = nextCombo === 2 ? 'GOOD' : nextCombo === 3 ? 'PERFECT' : 'EXCELLENT';
        const calloutId = makeId();
        setComboCallout({ id: calloutId, label, streak: nextCombo });
        if (comboCalloutTimerRef.current !== null) window.clearTimeout(comboCalloutTimerRef.current);
        comboCalloutTimerRef.current = window.setTimeout(() => {
          setComboCallout((current) => current?.id === calloutId ? null : current);
          comboCalloutTimerRef.current = null;
        }, 1400);
      }
      const remainingIds = new Set(resolution.remaining.map((bubble) => bubble.id));
      const poppedCells = [...currentGrid, placed].filter((bubble) => !remainingIds.has(bubble.id));
      const effectCenter = poppedCells.reduce((center, bubble) => {
        const point = bubbleCenter(bubble.row, bubble.col, boardSize, bubble.staggerRow ?? bubble.row);
        return { x: center.x + point.x, y: center.y + point.y };
      }, { x: 0, y: 0 });
      const effectId = makeId();
      setPopEffect({
        id: effectId,
        x: effectCenter.x / Math.max(1, poppedCells.length),
        y: effectCenter.y / Math.max(1, poppedCells.length),
        popped: resolution.popped,
        color: POP_COLOR[shot.item.id] || '#6ee7b7',
        cells: poppedCells.slice(0, 18).map((bubble) =>
          bubbleCenter(bubble.row, bubble.col, boardSize, bubble.staggerRow ?? bubble.row)
        )
      });
      window.setTimeout(() => setPopEffect((current) => current?.id === effectId ? null : current), 720);
      gridRef.current = resolution.remaining;
      setGrid(resolution.remaining);
      setBubblesCleared((value) => value + resolution.popped);
      if (resolution.remaining.length === 0) {
        stopTimer();
        setPhase('won');
        setFeedback(`Tuyệt vời! Bạn đã dọn sạch lưới với ${resolution.popped} bóng vừa nổ.`);
      } else {
        setFeedback(`Nổ ${resolution.popped} bóng ${shot.item.number} ${shot.item.code}!`);
      }
      return;
    }

    registerMiss([...currentGrid, placed], `Chưa ghép đủ 3 bóng ${shot.item.number} ${shot.item.code}. Bóng đã dính vào lưới.`);
  }, [boardSize, sounds, vibrationEnabled]);

  resolveShotRef.current = resolveShot;

  const pointFromEvent = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };

  const constrainAimPoint = (point: { x: number; y: number }) => {
    const margin = boardSize.diameter * 0.55;
    const highestY = boardSize.diameter * 0.65;
    const lowestY = launcherOrigin(boardSize).y - boardSize.diameter * 1.15;
    return {
      x: Math.max(margin, Math.min(boardSize.width - margin, point.x)),
      y: Math.max(highestY, Math.min(lowestY, point.y))
    };
  };

  const fire = (point: { x: number; y: number }) => {
    if (phase !== 'playing' || projectileRef.current || !currentItemRef.current) return;
    const { origin, vx, vy } = shotVector(point, boardSize);
    if (soundOn) {
      sounds.unlock();
      sounds.launch();
    }
    projectileRef.current = { x: origin.x, y: origin.y, vx, vy, item: currentItemRef.current };
    setProjectile({ ...projectileRef.current });
    setCurrentItem(nextItemRef.current);
    setNextItem(randomCode(activeCodesRef.current));
  };

  const beginAim = (event: PointerEvent<HTMLDivElement>) => {
    if (phase !== 'playing' || projectileRef.current) return;
    event.preventDefault();
    aimingPointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setAimPoint(constrainAimPoint(pointFromEvent(event)));
  };

  const aim = (event: PointerEvent<HTMLDivElement>) => {
    if (aimingPointerIdRef.current !== event.pointerId) return;
    setAimPoint(constrainAimPoint(pointFromEvent(event)));
  };

  const endAim = (event: PointerEvent<HTMLDivElement>) => {
    if (aimingPointerIdRef.current !== event.pointerId) return;
    aimingPointerIdRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const trajectory = useMemo(() => traceTrajectory(aimPoint, boardSize, grid), [aimPoint, boardSize, grid]);
  const redLineY = boardSize.height - boardSize.diameter * 1.9;
  const origin = launcherOrigin(boardSize);
  const currentWasteExamples = currentItem.commonItems.slice(0, 2).join(' · ');
  const lowestBubbleEdge = grid.reduce((lowest, bubble) => {
    const center = bubbleCenter(bubble.row, bubble.col, boardSize, bubble.staggerRow ?? bubble.row);
    return Math.max(lowest, center.y + boardSize.diameter / 2);
  }, 0);
  const gridNearLimit = lowestBubbleEdge >= redLineY - boardSize.diameter * 2.4;
  const levelProgress = (bubblesCleared % 12) / 12 * 100;

  return (
    <div className="fixed inset-0 z-[70] flex justify-center bg-[#061a13] text-white" id="screen-sorting-game">
      <audio ref={musicRef} src="/audio/forest-canopy-groove.mp3" loop preload="metadata" className="hidden" aria-label="Nhạc nền Bóng phân loại" />
      <div className="relative flex h-[100dvh] w-full max-w-[520px] flex-col overflow-hidden bg-gradient-to-b from-[#09251a] via-[#0b2d20] to-[#061a13]">
        <header className="flex shrink-0 items-center justify-between px-4 pb-2 pt-3">
          <button type="button" onClick={onClose} aria-label="Thoát trò chơi" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/15">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="text-center">
            <p className="flex items-center justify-center gap-2 text-sm font-black"><Gamepad2 className="h-4 w-4 text-emerald-300" /> Bóng phân loại</p>
            <p className="text-[10px] text-emerald-100/70">Ghép đúng · giới hạn 3 phút</p>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => {
                const enabled = !soundOn;
                setSoundOn(enabled);
                if (enabled && phase === 'playing') playAudio();
              }}
              aria-label={soundOn ? 'Tắt âm thanh trò chơi' : 'Bật âm thanh trò chơi'}
              aria-pressed={soundOn}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/15"
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            {phase === 'playing' ? (
              <button type="button" onClick={() => { stopTimer(); setPhase('paused'); }} aria-label="Tạm dừng" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/15">
                <Pause className="h-4 w-4" />
              </button>
            ) : <div className="w-10" />}
          </div>
        </header>

        <div className="flex shrink-0 items-center justify-between px-4 pb-2">
          <div className="grid flex-1 grid-cols-4 gap-1.5 pr-2">
            <div className="rounded-xl border border-white/10 bg-white/10 px-2.5 py-1 text-center">
              <p className="text-[8px] uppercase tracking-wider text-emerald-100/70">Điểm</p>
              <p className="text-sm font-black">{score}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 px-2.5 py-1 text-center">
              <p className="text-[8px] uppercase tracking-wider text-emerald-100/70">Còn lại</p>
              <p className="text-sm font-black tabular-nums">{formatElapsedTime(Math.max(0, GAME_TIME_LIMIT_MS - elapsedMs))}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 px-2.5 py-1 text-center">
              <p className="text-[8px] uppercase tracking-wider text-emerald-100/70">Độ khó</p>
              <p className="text-sm font-black">{DIFFICULTY_LABEL[difficulty]}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 px-2.5 py-1 text-center">
              <p className="text-[8px] uppercase tracking-wider text-emerald-100/70">Rác còn</p>
              <p className="text-sm font-black">{grid.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-amber-300/20 bg-amber-300/10 px-2 py-1.5 text-[10px] font-bold text-amber-100">
            <Trophy className="h-3 w-3" /> {bestScore}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 px-5 pb-1.5 text-[8px] font-bold text-emerald-100/70" aria-label={`Cấp ${level}, ${bubblesCleared % 12} trên 12 bóng tới cấp tiếp theo`}>
          <span className="shrink-0 uppercase tracking-wider">Cấp {level}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300 transition-[width] duration-500" style={{ width: `${levelProgress}%` }} />
          </div>
          <span className="shrink-0 tabular-nums">{bubblesCleared % 12}/12</span>
        </div>

        <main className="relative flex min-h-0 flex-1 flex-col px-2.5 pb-2.5">
          <div
            ref={boardRef}
            className={`relative min-h-[320px] flex-1 touch-none select-none overflow-hidden rounded-[24px] border shadow-inner ${gridNearLimit && phase === 'playing' ? 'sorting-board-danger border-rose-300/80' : 'border-emerald-300/35'}`}
            id="sorting-game-board"
            data-paused={phase !== 'playing'}
            style={{
              backgroundImage: 'linear-gradient(rgba(4,24,16,.24), rgba(4,24,16,.44)), url("/images/Anh_Nen_Game.jpg")',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
            onPointerDown={beginAim}
            onPointerMove={aim}
            onPointerUp={endAim}
            onPointerCancel={endAim}
          >
            <div className="pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" style={{ backgroundImage: 'radial-gradient(rgba(167,243,208,.45) 1px, transparent 1px)', backgroundSize: '25px 25px' }} />
            <div className="sorting-board-shine pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />
            {pressureRowId && (
              <div key={pressureRowId} className="game-pressure-wave" aria-hidden="true" />
            )}

            <span className="pointer-events-none absolute left-1/2 top-2 z-[3] -translate-x-1/2 rounded-full border border-white/50 bg-emerald-950/75 px-3 py-1 text-[9px] font-black tracking-[.14em] text-white shadow">RÁC CẦN PHÂN LOẠI</span>

            <svg className="pointer-events-none absolute inset-0 z-[2] h-full w-full" viewBox={`0 0 ${boardSize.width} ${boardSize.height}`} preserveAspectRatio="none" aria-hidden="true">
              <line className={gridNearLimit && phase === 'playing' ? 'sorting-danger-line' : undefined} x1="0" y1={redLineY} x2={boardSize.width} y2={redLineY} stroke="#fb7185" strokeWidth="2" strokeDasharray="8 6" opacity=".85" />
              {phase === 'playing' && !projectile && (
                <polyline className="game-aim-line" points={trajectory.map((point) => `${point.x},${point.y}`).join(' ')} fill="none" stroke="#d1fae5" strokeWidth="2" strokeDasharray="3 8" opacity=".75" />
              )}
            </svg>

            <span className="pointer-events-none absolute right-2 z-[3] rounded bg-rose-500/90 px-1.5 py-0.5 text-[8px] font-black tracking-wider text-white" style={{ top: `${(redLineY / boardSize.height) * 100}%`, transform: 'translateY(-110%)' }}>VẠCH GIỚI HẠN</span>

            {grid.map((bubble) => {
              const center = bubbleCenter(bubble.row, bubble.col, boardSize, bubble.staggerRow ?? bubble.row);
              const diameter = boardSize.diameter * 0.96;
              return (
                <div
                  key={bubble.id}
                  className={`pointer-events-none absolute z-[4] flex items-center justify-center overflow-hidden rounded-full border-[3px] bg-gradient-to-br shadow-[0_3px_10px_rgba(0,0,0,.35)] transition-[left,top] duration-200 ${CODE_BUBBLE_STYLE[bubble.item.id] || 'from-emerald-200 to-emerald-500 border-emerald-100'}`}
                  style={{ left: center.x, top: center.y, width: diameter, height: diameter, transform: 'translate(-50%, -50%)' }}
                  role="img"
                  aria-label={`${bubble.item.commonItems[0] || bubble.item.categoryName}, mã ${bubble.item.number} ${bubble.item.code}`}
                >
                  {WASTE_IMAGE[bubble.item.id] ? (
                    <img src={WASTE_IMAGE[bubble.item.id]} alt={WASTE_IMAGE_ALT[bubble.item.id] || 'Vật phẩm tái chế'} draggable={false} className="h-full w-full rounded-full object-contain p-0.5" />
                  ) : (
                    <span className="select-none text-[21px] leading-none drop-shadow-sm" aria-hidden="true">{WASTE_ICON[bubble.item.id] || '♻️'}</span>
                  )}
                </div>
              );
            })}

            {popEffect?.cells.map((point, index) => (
              <span
                key={`${popEffect.id}-cell-${index}`}
                className="game-cell-pop"
                style={{ left: point.x, top: point.y, width: boardSize.diameter, height: boardSize.diameter, '--burst-color': popEffect.color } as CSSProperties}
                aria-hidden="true"
              />
            ))}
            {popEffect && (
              <div
                key={popEffect.id}
                className="game-pop-burst pointer-events-none absolute z-[8]"
                style={{ left: popEffect.x, top: popEffect.y, '--burst-color': popEffect.color } as CSSProperties}
                aria-hidden="true"
              >
                <span className="game-pop-ring" />
                {Array.from({ length: 10 }, (_, index) => {
                  const angle = (Math.PI * 2 * index) / 10;
                  const radius = boardSize.diameter * (1.1 + (index % 3) * 0.18);
                  return (
                    <i
                      key={`${popEffect.id}-${index}`}
                      className="game-pop-particle"
                      style={{
                        '--particle-x': `${Math.cos(angle) * radius}px`,
                        '--particle-y': `${Math.sin(angle) * radius}px`,
                        '--leaf-angle': `${index * 36}deg`,
                        '--particle-delay': `${(index % 4) * 18}ms`
                      } as CSSProperties}
                    />
                  );
                })}
                <span className="game-pop-score">+{popEffect.popped}</span>
              </div>
            )}

            {comboCallout && phase === 'playing' && (
              <div
                key={comboCallout.id}
                className={`game-combo-callout game-combo-${comboCallout.label.toLowerCase()}`}
                role="status"
                aria-live="polite"
              >
                <Sparkles className="h-5 w-5 shrink-0" />
                <span className="text-center">
                  <strong className="block text-xl font-black italic tracking-wider">{comboCallout.label}!</strong>
                  <span className="block text-[9px] font-extrabold tracking-[.16em]">×{comboCallout.streak} LIÊN TIẾP</span>
                </span>
                <Sparkles className="h-5 w-5 shrink-0" />
              </div>
            )}

            {projectile && (
              <div
                className="game-projectile"
                style={{
                  left: projectile.x, top: projectile.y,
                  width: boardSize.diameter * 0.9, height: boardSize.diameter * 0.9,
                  '--trail-angle': `${Math.atan2(-projectile.vy, -projectile.vx)}rad`,
                  '--trail-color': POP_COLOR[projectile.item.id]
                } as CSSProperties}
                aria-hidden="true"
              >
                <div className={`game-projectile-glow relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[3px] bg-gradient-to-br ${CODE_BUBBLE_STYLE[projectile.item.id] || 'from-emerald-200 to-emerald-500 border-emerald-100'}`}>
                  {projectile.item.imageUrl && <img src={projectile.item.imageUrl} alt="" draggable={false} className="h-full w-full scale-110 rounded-full object-contain" />}
                </div>
              </div>
            )}

            <div className="absolute z-[5] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: origin.x, top: origin.y + boardSize.diameter * 0.65 }}>
              <div className="mb-1 rounded-full border border-emerald-300/30 bg-emerald-950/90 px-2.5 py-0.5 text-[8px] font-bold tracking-wider text-emerald-100 shadow-lg">BỆ PHÓNG</div>
              <div className={`relative flex h-[62px] w-[104px] items-center justify-center rounded-t-[50px] rounded-b-2xl border-2 border-emerald-300 bg-emerald-950/95 shadow-[0_0_24px_rgba(52,211,153,.28)] ${projectile ? 'game-launcher-recoil' : ''}`}>
                <span className={`pointer-events-none absolute -left-1 top-1 flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border-2 bg-white ${CODE_BUBBLE_STYLE[nextItem.id] || 'border-emerald-200'}`}>
                  {nextItem.imageUrl && <img src={nextItem.imageUrl} alt={`Tiếp theo ${nextItem.number} ${nextItem.code}`} className="h-full w-full scale-110 rounded-full object-contain" />}
                </span>
                <button
                  type="button"
                  aria-label={`Bắn ký hiệu ${currentItem.number} ${currentItem.code}`}
                  title="Nhấn để bắn"
                  disabled={phase !== 'playing' || Boolean(projectile)}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => fire(aimPoint)}
                  className="game-loaded-symbol flex h-[46px] w-[46px] items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-md transition-transform active:scale-90 disabled:opacity-70"
                >
                  {currentItem.imageUrl && <img src={currentItem.imageUrl} alt={`Đang nạp ${currentItem.number} ${currentItem.code}`} className="h-full w-full scale-110 rounded-full object-contain" />}
                </button>
              </div>
            </div>

            {phase === 'intro' && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#061a13]/90 p-4 backdrop-blur-sm" onPointerDown={(event) => event.stopPropagation()}>
                <div className="w-full max-w-sm rounded-3xl border border-emerald-200/20 bg-[#102e22] p-4 shadow-2xl">
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-200"><Gamepad2 className="h-5 w-5" /></div>
                  <h2 className="text-center text-lg font-black">Bóng phân loại</h2>
                  <p className="mt-1 text-center text-[11px] leading-relaxed text-emerald-100/75">Ngắm bằng cách vuốt trên lưới, rồi nhấn bóng ký hiệu trên bệ phóng để ghép ít nhất 3 rác cùng loại trong 3 phút.</p>
                  <div className="mt-3 space-y-1.5 rounded-2xl bg-white/5 p-3 text-[11px] text-emerald-50">
                    <p><strong>1.</strong> Vuốt trái/phải trên lưới để chỉnh đường ngắm; nhấn bóng đang nạp để bắn.</p>
                    <p><strong>2.</strong> Cứ 3 phát không làm nổ bóng thì lưới được đẩy xuống và thêm một hàng mới.</p>
                    <p className="text-amber-200"><strong>3.</strong> Thắng khi dọn sạch lưới; thua nếu bóng chạm vạch đỏ.</p>
                    <p className="text-amber-200"><strong>4.</strong> Điểm bằng số bóng rác bị vỡ; hết 3 phút là kết thúc. Tạm dừng sẽ dừng đồng hồ.</p>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    <button type="button" onClick={() => setDifficulty('easy')} aria-pressed={difficulty === 'easy'} className={`rounded-xl border px-2 py-2 text-center ${difficulty === 'easy' ? 'border-emerald-300 bg-emerald-500/20' : 'border-white/10 bg-white/5'}`}>
                      <span className="block text-[11px] font-extrabold">Dễ</span><span className="block text-[9px] text-emerald-100/65">4 hàng · 4 mã</span>
                    </button>
                    <button type="button" onClick={() => setDifficulty('normal')} aria-pressed={difficulty === 'normal'} className={`rounded-xl border px-2 py-2 text-center ${difficulty === 'normal' ? 'border-emerald-300 bg-emerald-500/20' : 'border-white/10 bg-white/5'}`}>
                      <span className="block text-[11px] font-extrabold">Thường</span><span className="block text-[9px] text-emerald-100/65">5 hàng · 6 mã</span>
                    </button>
                    <button type="button" onClick={() => setDifficulty('hard')} aria-pressed={difficulty === 'hard'} className={`rounded-xl border px-2 py-2 text-center ${difficulty === 'hard' ? 'border-emerald-300 bg-emerald-500/20' : 'border-white/10 bg-white/5'}`}>
                      <span className="block text-[11px] font-extrabold">Khó</span><span className="block text-[9px] text-emerald-100/65">6 hàng · 8 mã</span>
                    </button>
                  </div>
                  <button type="button" onClick={startGame} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-2.5 text-sm font-black text-emerald-950 shadow-lg hover:bg-emerald-300">
                    <Play className="h-4 w-4 fill-current" /> Bắt đầu chơi
                  </button>
                </div>
              </div>
            )}

            {phase === 'paused' && (
              <div className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[#061a13]/90 p-4 backdrop-blur-sm" onPointerDown={(event) => event.stopPropagation()}>
                <div className="my-auto w-full max-w-sm rounded-3xl border border-emerald-200/20 bg-[#102e22] p-4 text-center shadow-2xl">
                  <Pause className="mx-auto h-9 w-9 text-emerald-200" />
                  <h2 className="mt-2 text-xl font-black">Đang tạm nghỉ</h2>

                  <div className="mt-4 rounded-2xl border border-emerald-200/15 bg-white/5 p-3 text-left">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-200/75">Ký hiệu đang nạp sẽ bắn vỡ</p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-1">
                        <RecycleSymbolIcon number={currentItem.number} code={currentItem.code} size={48} imageUrl={currentItem.imageUrl} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-black">{currentItem.number} · {currentItem.code}</p>
                        <p className="text-[11px] text-emerald-100/75">{currentItem.categoryName}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-950/70 p-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 text-2xl" aria-hidden="true">
                        {WASTE_IMAGE[currentItem.id] ? <img src={WASTE_IMAGE[currentItem.id]} alt="" className="h-full w-full object-contain" /> : WASTE_ICON[currentItem.id] || '♻️'}
                      </span>
                      <div>
                        <p className="text-[10px] font-bold text-emerald-200">Loại rác tương ứng</p>
                        <p className="text-[11px] font-extrabold">{currentWasteExamples || currentItem.categoryName}</p>
                      </div>
                    </div>
                    <p className="mt-2 text-[10px] leading-relaxed text-amber-100/90">Chỉ bóng có cùng mã <strong>{currentItem.number} {currentItem.code}</strong> mới ghép và nổ với ký hiệu này; cần ghép ít nhất 3 bóng.</p>
                  </div>

                  <div className="mt-3 rounded-2xl bg-white/5 p-3 text-left text-[11px] leading-relaxed text-emerald-50">
                    <p><strong>1.</strong> Vuốt trên lưới để ngắm hướng bắn.</p>
                    <p className="mt-1"><strong>2.</strong> Nhấn bóng ký hiệu trên bệ phóng để bắn.</p>
                    <p className="mt-1"><strong>3.</strong> Bắn trúng cụm cùng mã để làm nổ; 3 lượt không nổ sẽ thêm một hàng.</p>
                  </div>

                  <button type="button" onClick={() => { resumeTimer(); setPhase('playing'); }} className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-black text-emerald-950"><Play className="h-4 w-4 fill-current" /> Tiếp tục</button>
                </div>
              </div>
            )}

            {(phase === 'over' || phase === 'won') && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#061a13]/90 p-6 backdrop-blur-sm" onPointerDown={(event) => event.stopPropagation()}>
                <div className={`w-full max-w-xs rounded-3xl border p-5 text-center shadow-2xl ${phase === 'won' ? 'border-emerald-200/30 bg-[#102e22]' : 'border-rose-200/20 bg-[#102e22]'}`}>
                  <div className={`mx-auto flex h-11 w-11 items-center justify-center rounded-2xl ${phase === 'won' ? 'bg-emerald-400/15 text-emerald-200' : 'bg-rose-400/15 text-rose-200'}`}>
                    {phase === 'won' ? <Trophy className="h-5 w-5" /> : <X className="h-5 w-5" />}
                  </div>
                  <h2 className="mt-3 text-xl font-black">{phase === 'won' ? 'Dọn sạch lưới!' : endReason === 'timeout' ? 'Hết giờ!' : 'Bóng chạm vạch đỏ!'}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-100/75">{feedback}</p>
                  <div className="my-4 flex justify-center gap-3">
                    <span className="rounded-xl bg-white/5 px-4 py-2"><span className="block text-[9px] uppercase text-emerald-100/60">Điểm · bóng vỡ</span><strong className="text-xl">{score}</strong></span>
                    <span className="rounded-xl bg-white/5 px-4 py-2"><span className="block text-[9px] uppercase text-emerald-100/60">Thời gian</span><strong className="text-xl tabular-nums">{formatElapsedTime(elapsedMs)}</strong></span>
                    <span className="rounded-xl bg-white/5 px-4 py-2"><span className="block text-[9px] uppercase text-emerald-100/60">Kỷ lục</span><strong className="text-xl">{bestScore}</strong></span>
                  </div>
                  <button type="button" onClick={startGame} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-2.5 text-sm font-black text-emerald-950"><RotateCcw className="h-4 w-4" /> Chơi lại</button>
                  <button type="button" onClick={onClose} className="mt-2 w-full rounded-xl border border-white/10 py-2 text-xs font-bold text-emerald-100">Về ứng dụng</button>
                </div>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-between px-1 py-2">
            <p className="max-w-[75%] truncate text-[10px] font-semibold text-emerald-100/80" aria-live="polite">{feedback}</p>
            {gridNearLimit && phase === 'playing'
              ? <span className="flex shrink-0 items-center gap-1 text-[9px] font-black text-rose-300"><AlertTriangle className="h-3 w-3" /> Sát vạch đỏ</span>
              : <span className="flex shrink-0 items-center gap-1 text-[9px] font-bold text-emerald-200/70"><Sparkles className="h-3 w-3" /> Ghép 3 cùng loại</span>}
          </div>

          <div className="flex shrink-0 items-center justify-between rounded-2xl border border-white/10 bg-black/15 px-3 py-2">
            <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-100/60">Ký hiệu kế tiếp</span>
            <div className="flex items-center gap-1.5">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 bg-gradient-to-br p-1 ${CODE_BUBBLE_STYLE[nextItem.id] || 'from-emerald-200 to-emerald-500 border-emerald-100'}`}>
                {nextItem.imageUrl && <img src={nextItem.imageUrl} alt="" className="h-full w-full rounded-full object-contain" />}
              </span>
              <span className="text-[10px] font-black">{nextItem.number} {nextItem.code}</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
