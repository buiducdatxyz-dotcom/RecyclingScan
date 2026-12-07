import { useEffect, useRef, useState } from 'react';
import type { RecycleCodeItem } from '../types';
import type { RoboflowDetection } from '../services/roboflowService';
import { readRecycleRegion } from '../services/recycleOcr';

interface Props {
  image: string;
  box: RoboflowDetection;
  coordinateSize: { width: number; height: number } | null;
  predicted: RecycleCodeItem | null;
  confirmedCodeId: string;
  onUseSuggestion: (id: string) => void;
}

export function RecycleOcrCheck({ image, box, coordinateSize, predicted, confirmedCodeId, onUseSuggestion }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [suggestion, setSuggestion] = useState<RecycleCodeItem | null>(null);
  const pending = useRef<AbortController | null>(null);
  const deadline = useRef<number | null>(null);
  useEffect(() => () => {
    if (deadline.current !== null) window.clearTimeout(deadline.current);
    pending.current?.abort();
  }, []);

  async function check() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage('');
    setSuggestion(null);
    const timeout = deadline.current = window.setTimeout(() => {
      deadline.current = null;
      setMessage('Bộ đọc chữ mất quá lâu để tải hoặc xử lý. Bạn có thể thử lại.');
      setBusy(false);
      pending.current = null;
      controller.abort();
    }, 25000);
    try {
      const result = await readRecycleRegion(image, box, coordinateSize, controller.signal);
      if (controller.signal.aborted) return;
      setSuggestion(result);
      setMessage(result
        ? result.id === predicted?.id ? 'OCR đọc trùng với kết quả Roboflow.' : 'OCR gợi ý mã khác. Hãy kiểm tra lại số và chữ trên ảnh.'
        : 'Chưa đọc đủ số và chữ để xác định mã. Hãy thử ảnh rõ hơn hoặc chọn mã bằng tay.');
    } catch {
      if (!controller.signal.aborted) setMessage('Không mở được bộ đọc chữ. Hãy kiểm tra mạng rồi thử lại.');
    } finally {
      window.clearTimeout(timeout);
      if (!controller.signal.aborted) {
        deadline.current = null;
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <section className="mt-3 space-y-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-950">
      <button type="button" onClick={check} disabled={busy} className="rounded-lg bg-emerald-800 px-3 py-2 font-bold text-white disabled:opacity-60">
        {busy ? 'Đang đọc vùng ảnh…' : 'Đọc lại số và chữ'}
      </button>
      {message && <p role="status">{message}</p>}
      {suggestion && (
        <div className="flex flex-wrap items-center gap-2">
          <span>OCR đọc được <strong>{suggestion.number === suggestion.code ? suggestion.code : `${suggestion.number} ${suggestion.code}`}</strong></span>
          {suggestion.id !== confirmedCodeId && (
            <button type="button" onClick={() => onUseSuggestion(suggestion.id)} className="rounded-lg border border-emerald-500 bg-white px-2 py-1 font-bold">
              Chọn mã này
            </button>
          )}
        </div>
      )}
    </section>
  );
}
