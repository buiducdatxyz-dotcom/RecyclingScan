import { useState } from 'react';
import type { RoboflowDetection } from '../services/roboflowService';

interface ScanRegionsPreviewProps {
  image: string;
  coordinateSize: { width: number; height: number } | null;
  regions: { label: string; box: RoboflowDetection | null }[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export function ScanRegionsPreview({ image, coordinateSize, regions, selectedIndex, onSelect }: ScanRegionsPreviewProps) {
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const size = coordinateSize ?? naturalSize;

  return (
    <figure className="mt-4 overflow-hidden rounded-xl border border-emerald-100 bg-emerald-50">
      <div className="relative">
        <img
          src={image}
          alt="Ảnh đã quét"
          className="block h-auto w-full"
          onLoad={({ currentTarget }) => setNaturalSize({
            width: currentTarget.naturalWidth, height: currentTarget.naturalHeight
          })}
        />
        {size && size.width > 0 && size.height > 0 && regions.map(({ label, box }, index) => {
          if (!box) return null;
          const { x, y, width, height } = box;
          if (x === undefined || y === undefined || width === undefined || height === undefined ||
            ![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
          const left = Math.max(0, x - width / 2);
          const top = Math.max(0, y - height / 2);
          const right = Math.min(size.width, x + width / 2);
          const bottom = Math.min(size.height, y + height / 2);
          if (right <= left || bottom <= top) return null;

          const selected = index === selectedIndex;
          return (
            <button
              key={index}
              type="button"
              aria-label={`Vùng ${index + 1}: ${label}`}
              aria-pressed={selected}
              onClick={() => onSelect(index)}
              className={`absolute rounded-sm border-2 text-left focus-visible:outline-2 focus-visible:outline-white ${selected ? 'z-10 border-emerald-300 bg-emerald-400/10' : 'border-amber-300 bg-amber-300/10'}`}
              style={{ left: `${100 * left / size.width}%`, top: `${100 * top / size.height}%`, width: `${100 * (right - left) / size.width}%`, height: `${100 * (bottom - top) / size.height}%` }}
            >
              <span className={`absolute left-0 top-0 rounded-br px-1 text-[10px] font-bold text-white ${selected ? 'bg-emerald-900' : 'bg-amber-900'}`}>{index + 1}</span>
            </button>
          );
        })}
      </div>
      {regions.some(({ box }) => box) && (
        <figcaption className="p-2 text-xs text-emerald-950">Chạm vào khung có số để xem hoặc sửa mã tương ứng.</figcaption>
      )}
    </figure>
  );
}
