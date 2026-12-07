import { useState } from 'react';
import { 
  Menu, 
  Leaf, 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Lock,
  Sparkles,
  Check,
  Gamepad2,
  ArrowRight
} from 'lucide-react';
import { RECYCLE_CODES, SORTED_RECYCLE_CODES } from '../../data/recycleData';
import { RecycleSymbolIcon } from '../RecycleSymbolIcon';
import { RecycleCodeItem } from '../../types';
import { LockedCodeModal } from '../LockedCodeModal';
import { COLLECTION_RARITY_DETAILS, getCollectionRarity } from '../../services/collectionRarity';

interface HomeScreenProps {
  onOpenDrawer?: () => void;
  onOpenEcoTip?: () => void;
  onSelectCode?: (code: RecycleCodeItem) => void;
  unlockedCodeIds?: string[];
  onNavigateToCamera?: () => void;
  onOpenSortingGame?: () => void;
}

export const HomeScreen = ({
  onOpenDrawer,
  onOpenEcoTip,
  onSelectCode,
  unlockedCodeIds = [],
  onNavigateToCamera,
  onOpenSortingGame
}: HomeScreenProps) => {
  const [selectedCode, setSelectedCode] = useState<RecycleCodeItem | null>(null);
  const [lockedItemToPreview, setLockedItemToPreview] = useState<RecycleCodeItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterCollectionStatus, setFilterCollectionStatus] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [bannerImgError, setBannerImgError] = useState<boolean>(false);

  // Click on a code card
  const handleCardClick = (item: RecycleCodeItem) => {
    const isUnlocked = unlockedCodeIds.includes(item.id);
    if (isUnlocked) {
      setSelectedCode(item);
      if (onSelectCode) {
        onSelectCode(item);
      }
    } else {
      // Locked item -> Show friendly lock modal explaining they need to scan it to unlock
      setLockedItemToPreview(item);
    }
  };

  const categories = [
    { id: 'all', label: 'Tất cả' },
    { id: 'plastic', label: 'Nhựa' },
    { id: 'metal', label: 'Kim loại' },
    { id: 'paper', label: 'Giấy' },
    { id: 'composite', label: 'Tổng hợp' },
    { id: 'fabric', label: 'Vải' },
    { id: 'glass', label: 'Thủy tinh' },
    { id: 'wood', label: 'Gỗ' },
    { id: 'general', label: 'Ký hiệu chung' }
  ];

  const allCodes = SORTED_RECYCLE_CODES;

  const unlockedCount = allCodes.filter((item) => unlockedCodeIds.includes(item.id)).length;
  const totalCount = allCodes.length;
  const progressPercent = Math.round((unlockedCount / totalCount) * 100);

  // Filter based on both category and collection status
  const filteredCodes = allCodes.filter((item) => {
    // Category check
    if (selectedCategory !== 'all' && item.category !== selectedCategory) {
      return false;
    }
    // Collection status check
    const isUnlocked = unlockedCodeIds.includes(item.id);
    if (filterCollectionStatus === 'unlocked' && !isUnlocked) return false;
    if (filterCollectionStatus === 'locked' && isUnlocked) return false;
    return true;
  });

  return (
    <div className="flex-1 flex flex-col w-full pb-32 overflow-y-auto" id="screen-home">
      {/* 1. PHẦN ĐẦU (HEADER) - BANNER CHUNG TAY BẢO VỆ MÔI TRƯỜNG */}
      <header className="relative w-full h-48 sm:h-52 shrink-0 overflow-hidden shadow-md bg-emerald-950" id="header-home-banner">
        {/* Fallback pattern + Image with onError safeguard */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-emerald-900 to-green-950" />
        <img
          src={bannerImgError ? '/images/sheet.jpg' : 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80'}
          alt="Chung tay bảo vệ môi trường"
          onError={() => setBannerImgError(true)}
          className="w-full h-full object-cover brightness-[0.7] contrast-105 transition-opacity duration-300"
          loading="eager"
        />
        {/* Dark Green Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/75 via-emerald-900/40 to-emerald-950/95" />

        {/* Top bar controls: Hamburger Menu (Left) and Leaf icon (Right) */}
        <div className="absolute top-0 inset-x-0 pt-3.5 px-4 flex items-center justify-between z-10">
          <button
            id="btn-home-menu"
            type="button"
            onClick={onOpenDrawer}
            aria-label="Mở menu"
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center hover:bg-white/30 active:scale-95 transition shadow-xs"
          >
            <Menu className="w-5 h-5" strokeWidth={2.4} />
          </button>

          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200/90 bg-emerald-900/70 px-3 py-1 rounded-full border border-emerald-400/30 backdrop-blur-md">
            RecycleScan
          </span>

          <button
            id="btn-home-leaf"
            type="button"
            onClick={onOpenEcoTip}
            aria-label="Thông điệp môi trường"
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-emerald-200 flex items-center justify-center hover:bg-white/30 active:scale-95 transition shadow-xs"
          >
            <Leaf className="w-5 h-5 fill-emerald-300 text-emerald-300" />
          </button>
        </div>

        {/* Header Hero Content */}
        <div className="absolute bottom-3.5 inset-x-0 px-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-200">Phân loại chuẩn • Tương lai xanh</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight drop-shadow-md text-white">
            Chung tay bảo vệ môi trường
          </h1>
          <p className="text-xs text-emerald-100/90 mt-0.5">
            Tra cứu và nhận diện ký hiệu tái chế chuẩn quốc tế
          </p>
        </div>
      </header>

      {/* 2. PHẦN THÂN: BỘ SƯU TẬP */}
      <main className="flex-1 px-4 pt-4 space-y-3">
        {/* Header Bộ Sưu Tập & Tiến Độ Thu Thập */}
        <div className="bg-white rounded-2xl p-3.5 border border-emerald-100 shadow-[0_2px_12px_rgba(22,101,52,0.06)]">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-emerald-950">
                  Bộ sưu tập
                </h2>
                <span className="text-[11px] font-extrabold bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full">
                  {unlockedCount}/{totalCount} đã mở
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Quét sản phẩm qua Camera để mở khóa trọn bộ ký hiệu
              </p>
            </div>

          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-neutral-600 mb-1">
              <span>Tiến độ sưu tầm</span>
              <span className="text-emerald-800">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {onOpenSortingGame && (
          <button
            id="btn-open-sorting-game"
            type="button"
            onClick={onOpenSortingGame}
            className="flex w-full items-center gap-3 rounded-2xl border border-emerald-700/20 bg-gradient-to-r from-emerald-900 to-emerald-800 p-3.5 text-left text-white shadow-md transition hover:from-emerald-800 hover:to-emerald-700 active:scale-[0.99]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-300/15 text-emerald-200">
              <Gamepad2 className="h-6 w-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-black">Mini game · Bóng phân loại</span>
              <span className="mt-0.5 block text-[10px] leading-relaxed text-emerald-100/80">Ghép bóng cùng mã trong giới hạn 3 phút</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-emerald-200" />
          </button>
        )}

        {/* Bộ lọc trạng thái sưu tầm: Tất cả, Đã sưu tầm, Chưa sưu tầm */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onClick={() => setFilterCollectionStatus('all')}
            className={`text-xs px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              filterCollectionStatus === 'all'
                ? 'bg-emerald-900 text-white shadow-xs'
                : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            Tất cả ({allCodes.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterCollectionStatus('unlocked')}
            className={`text-xs px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1 ${
              filterCollectionStatus === 'unlocked'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            Đã sưu tầm ({unlockedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterCollectionStatus('locked')}
            className={`text-xs px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1 ${
              filterCollectionStatus === 'locked'
                ? 'bg-amber-800 text-white shadow-xs'
                : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-50'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Chưa sưu tầm ({totalCount - unlockedCount})
          </button>
        </div>

        {/* Bộ lọc phân loại vật liệu (Nhựa, Kim loại, Giấy,...) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 select-none no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`text-xs px-3 py-1 rounded-full font-bold whitespace-nowrap transition-all duration-150 active:scale-95 ${
                selectedCategory === cat.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-emerald-900 border border-emerald-200/80 hover:bg-emerald-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* GridView (2 cột) hiển thị các thẻ (Card) trắng */}
        <div 
          id="grid-collection"
          className="grid grid-cols-2 gap-3 pb-4"
        >
          {filteredCodes.map((item) => {
            const isUnlocked = unlockedCodeIds.includes(item.id);
            const rarity = COLLECTION_RARITY_DETAILS[getCollectionRarity(item.id)];

            return (
              <div
                key={item.id}
                id={`card-code-${item.code.toLowerCase()}`}
                onClick={() => handleCardClick(item)}
                role="button"
                tabIndex={0}
                className={`rounded-2xl p-3.5 border transition-all duration-200 flex flex-col items-center text-center cursor-pointer active:scale-[0.98] group relative ${rarity.cardClass} ${isUnlocked ? 'shadow-[0_2px_10px_rgba(22,101,52,0.06)] hover:shadow-md' : 'border-dashed opacity-90 hover:opacity-100'}`}
              >
                {/* Trạng thái Sưu Tầm badge */}
                <div className="w-full flex items-center justify-between mb-1">
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 ${
                    isUnlocked
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {isUnlocked ? (
                      <>
                        <Check className="w-2.5 h-2.5" />
                        Đã sưu tầm
                      </>
                    ) : (
                      <>
                        <Lock className="w-2.5 h-2.5" />
                        Chưa sưu tầm
                      </>
                    )}
                  </span>

                  {/* Category Pill */}
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                    item.category === 'fabric'
                      ? 'text-purple-700 bg-purple-50'
                      : item.category === 'metal'
                      ? 'text-teal-700 bg-teal-50'
                      : item.category === 'paper'
                      ? 'text-amber-800 bg-amber-50'
                      : item.category === 'glass'
                      ? 'text-sky-700 bg-sky-50'
                      : item.category === 'composite'
                      ? 'text-amber-900 bg-amber-100/70'
                      : item.category === 'wood'
                      ? 'text-yellow-900 bg-yellow-100/80'
                      : 'text-emerald-700 bg-emerald-50'
                  }`}>
                    {item.categoryName.split('(')[0]}
                  </span>
                </div>

                {/* Recycling Icon (Mở khóa thì rõ nét, Chưa mở thì mờ/khóa) */}
                <div className="my-2 py-1 relative">
                  {isUnlocked ? (
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105">
                      <RecycleSymbolIcon 
                        number={item.number} 
                        code={item.code} 
                        size={84}
                        imageUrl={item.imageUrl}
                        fallbackImageUrl={RECYCLE_CODES.find((codeItem) => codeItem.id === item.id)?.imageUrl}
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-neutral-200/60 border border-neutral-300 flex flex-col items-center justify-center text-neutral-400 group-hover:border-amber-400 transition">
                      <Lock className="w-6 h-6 text-amber-600 mb-0.5" />
                      <span className="text-[9px] font-extrabold text-neutral-500 uppercase">{item.id === 'mobius-00' ? item.code : `#${item.number}`}</span>
                    </div>
                  )}
                </div>

                <span className={`mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold ${rarity.badgeClass}`}>
                  <Sparkles className="h-2.5 w-2.5" /> {rarity.label}
                </span>

                {/* Caption Underneath */}
                <div className="w-full mt-1.5 pt-2 border-t border-neutral-100">
                  <p className="text-[11px] text-neutral-500 line-clamp-2">
                    {isUnlocked ? item.fullName : 'Chạm để xem cách mở khóa'}
                  </p>
                </div>

                {/* Recyclability tag (chỉ khi đã mở khóa) */}
                <div className="mt-2 flex items-center justify-center gap-1 text-[10px] w-full">
                  {isUnlocked ? (
                    item.recyclability === 'Dễ tái chế' ? (
                      <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" /> {item.recyclability}
                      </span>
                    ) : item.recyclability === 'Khó tái chế' ? (
                      <span className="text-rose-600 font-bold flex items-center gap-0.5">
                        <AlertTriangle className="w-3 h-3" /> {item.recyclability}
                      </span>
                    ) : (
                      <span className="text-amber-700 font-bold flex items-center gap-0.5">
                        <HelpCircle className="w-3 h-3" /> {item.recyclability}
                      </span>
                    )
                  ) : (
                    <span className="text-amber-700 font-semibold text-[10px] flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/80">
                      <Sparkles className="w-2.5 h-2.5" /> Quét để xem chi tiết
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* MODAL 1: CHI TIẾT MÃ ĐÃ MỞ KHÓA */}
      {selectedCode && (
        <div 
          className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-xs animate-in fade-in duration-200"
          id="modal-code-detail"
        >
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-emerald-100 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <span className="bg-emerald-100 text-emerald-900 font-bold px-3 py-1 rounded-full text-xs">
                  Mã #{selectedCode.number}
                </span>
                <h3 className="text-lg font-bold text-emerald-950">
                  {selectedCode.code}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCode(null)}
                className="w-8 h-8 rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center py-3">
              <RecycleSymbolIcon 
                number={selectedCode.number} 
                code={selectedCode.code} 
                size={88} 
                imageUrl={selectedCode.imageUrl}
                fallbackImageUrl={selectedCode.imageUrl}
              />
              <h4 className="font-bold text-neutral-900 text-base mt-2.5">
                {selectedCode.fullName}
              </h4>
              <p className="text-xs text-neutral-500 text-center mt-0.5">
                {selectedCode.category === 'general' ? 'Nhóm: ' : 'Nhóm vật liệu: '}<strong className="text-emerald-800">{selectedCode.categoryName}</strong>
              </p>

            </div>

            <div className="bg-[#f0fdf4] rounded-xl p-3.5 border border-emerald-100 text-xs text-emerald-950 space-y-2">
              <p className="font-medium leading-relaxed">
                {selectedCode.description}
              </p>
              <div className="pt-2 border-t border-emerald-200/60">
                <span className="font-bold text-emerald-900">Vật phẩm điển hình:</span>
                <ul className="list-disc list-inside mt-1 text-emerald-800 space-y-0.5">
                  {selectedCode.commonItems.map((ci, idx) => (
                    <li key={idx}>{ci}</li>
                  ))}
                </ul>
              </div>
              {selectedCode.sources?.map(({ title, url }) => (
                <a key={url} className="block text-emerald-800 underline" href={url} target="_blank" rel="noreferrer">{title}</a>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelectedCode(null)}
              className="mt-4 w-full py-3 bg-emerald-800 text-white font-bold rounded-xl active:scale-[0.99] transition shadow-md hover:bg-emerald-900"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: KÝ HIỆU CHƯA SƯU TẦM (LOCKED CODE MODAL) */}
      {lockedItemToPreview && (
        <LockedCodeModal
          item={lockedItemToPreview}
          onClose={() => setLockedItemToPreview(null)}
          onNavigateToCamera={() => {
            setLockedItemToPreview(null);
            if (onNavigateToCamera) {
              onNavigateToCamera();
            }
          }}
        />
      )}
    </div>
  );
};
