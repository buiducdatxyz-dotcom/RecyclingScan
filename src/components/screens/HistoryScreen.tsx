import { useState } from 'react';
import { Clock, Filter, Trash2, ArrowUpDown, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { HistoryItem } from '../../types';

const scanDateFormat = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
});

function getScanTime(item: HistoryItem): number | null {
  const time = item.scannedAt ? Date.parse(item.scannedAt) : NaN;
  return Number.isFinite(time) ? time : null;
}

function HistoryDate({ item }: { item: HistoryItem }) {
  const time = getScanTime(item);
  if (time === null) return <span>{item.timestamp || 'Chưa có ngày quét'}</span>;
  return (
    <time dateTime={item.scannedAt} className="tabular-nums">
      {item.scanSource === 'camera' ? 'Chụp' : 'Quét'} {scanDateFormat.format(time)}
    </time>
  );
}

interface HistoryScreenProps {
  historyItems: HistoryItem[];
  onClearHistory?: () => void;
  onDeleteItem?: (id: string) => void;
}

export const HistoryScreen = ({
  historyItems,
  onClearHistory,
  onDeleteItem
}: HistoryScreenProps) => {
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showFilterModal, setShowFilterModal] = useState<boolean>(false);

  const toggleSort = () => {
    setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
  };

  const filteredItems = historyItems.filter((item) => {
    if (filterCategory === 'all') return true;
    if (item.materialType) {
      return item.materialType === filterCategory;
    }
    if (filterCategory === 'plastic') return item.title.toLowerCase().includes('nhựa') || item.code.includes('PET') || item.code.includes('HDPE') || item.code.includes('PP');
    if (filterCategory === 'metal') return item.title.toLowerCase().includes('kim loại') || item.code.includes('ALU') || item.code.includes('FE');
    if (filterCategory === 'paper') return item.title.toLowerCase().includes('giấy') || item.code.includes('PAP');
    if (filterCategory === 'fabric') return item.title.toLowerCase().includes('vải') || item.code.includes('TEX');
    if (filterCategory === 'glass') return item.title.toLowerCase().includes('thủy tinh') || item.code.includes('GL');
    return true;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    const timeA = getScanTime(a);
    const timeB = getScanTime(b);
    if (timeA === null) return timeB === null ? 0 : 1;
    if (timeB === null) return -1;
    return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
  });

  return (
    <div className="flex-1 flex flex-col w-full pb-32 overflow-y-auto" id="screen-history">
      {/* 1. Phần đầu: Tiêu đề "Lịch sử quét" & 2 nút chức năng */}
      <header className="sticky top-0 bg-[#f0fdf4]/95 backdrop-blur-md z-20 px-4 pt-4 pb-3 border-b border-emerald-100 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-emerald-950 tracking-tight">
            Lịch sử quét
          </h1>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
            {sortedItems.length} kết quả
          </span>
        </div>

        {/* 2 nút chức năng nhỏ bên dưới tiêu đề */}
        <div className="flex items-center gap-2">
          {/* Nút Sắp xếp: Mới nhất (có icon đồng hồ) */}
          <button
            id="btn-history-sort"
            type="button"
            onClick={toggleSort}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-white border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 shadow-xs hover:bg-emerald-50 active:scale-95 transition"
          >
            <Clock className="w-3.5 h-3.5 text-emerald-700" />
            <span>Sắp xếp: {sortOrder === 'newest' ? 'Mới nhất' : 'Cũ nhất'}</span>
            <ArrowUpDown className="w-3 h-3 text-emerald-600 ml-0.5" />
          </button>

          {/* Nút Lọc theo (có icon phễu) */}
          <button
            id="btn-history-filter"
            type="button"
            onClick={() => setShowFilterModal(true)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 border rounded-xl text-xs font-bold shadow-xs active:scale-95 transition ${
              filterCategory !== 'all'
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white border-emerald-200 text-emerald-900 hover:bg-emerald-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Lọc theo{filterCategory !== 'all' ? `: ${filterCategory}` : ''}</span>
          </button>
        </div>
      </header>

      {/* 2. Phần thân: ListView chứa các kết quả đã quét */}
      <main className="flex-1 px-4 py-4" id="listview-history">
        {sortedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 mb-3">
              <Clock className="w-7 h-7" />
            </div>
            <h3 className="font-bold text-neutral-800 text-sm">Chưa có lịch sử quét nào</h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-xs">
              Hãy dùng nút Quét mã ở thanh điều hướng để nhận diện mã tái chế đầu tiên.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedItems.map((item) => (
              <div
                key={item.id}
                id={`card-history-${item.id}`}
                className="bg-white rounded-2xl p-3 shadow-[0_2px_10px_rgba(22,101,52,0.06)] border border-emerald-100 hover:border-emerald-300 transition flex items-center gap-3.5 group"
              >
                {/* Hình ảnh thumbnail bo góc bên trái */}
                <div className="relative w-18 h-18 rounded-xl overflow-hidden shrink-0 border border-emerald-50 bg-neutral-100">
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] font-bold px-1 rounded">
                    {item.code}
                  </span>
                </div>

                {/* Dòng chữ tên mã tái chế bên phải */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs sm:text-sm font-extrabold text-neutral-900 leading-snug line-clamp-2 group-hover:text-emerald-800">
                    {item.title}
                  </h3>

                  <p className="text-[11px] text-neutral-500 mt-1 flex flex-wrap items-center gap-x-1.5">
                    <span className="text-emerald-700 font-medium">{item.categoryName}</span>
                    <span>•</span>
                    <HistoryDate item={item} />
                  </p>

                  <div className="mt-1.5 flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.status === 'Đạt chuẩn'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {item.status === 'Đạt chuẩn' ? (
                        <CheckCircle2 className="w-2.5 h-2.5" />
                      ) : (
                        <AlertCircle className="w-2.5 h-2.5" />
                      )}
                      {item.status}
                    </span>
                  </div>
                </div>

                {/* Nút xóa item nếu cần */}
                {onDeleteItem && (
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label="Xóa mục này"
                    className="text-neutral-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Filter Modal */}
      {showFilterModal && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-xs"
          id="modal-history-filter"
        >
          <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-5 shadow-xl border border-emerald-100">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="font-bold text-emerald-950 text-base">Lọc lịch sử quét</h3>
              <button
                type="button"
                onClick={() => setShowFilterModal(false)}
                className="p-1 text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-2">
              {[
                { id: 'all', label: 'Tất cả vật liệu' },
                { id: 'plastic', label: 'Nhựa (PET, HDPE, PP...)' },
                { id: 'metal', label: 'Kim loại (ALU, FE)' },
                { id: 'paper', label: 'Giấy & Bìa carton (PAP)' },
                { id: 'fabric', label: 'Vải & Dệt may (TEX)' },
                { id: 'glass', label: 'Thủy tinh (GL)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setFilterCategory(opt.id);
                    setShowFilterModal(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between ${
                    filterCategory === opt.id
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span>{opt.label}</span>
                  {filterCategory === opt.id && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
