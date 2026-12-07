import { useState } from 'react';
import { Menu, Leaf, Lightbulb, Sparkles, BookOpen } from 'lucide-react';
import { MATERIAL_CATEGORIES, RECYCLE_CODES, getMaterialCodeList } from '../../data/recycleData';
import { RecycleSymbolIcon } from '../RecycleSymbolIcon';
import type { MaterialCategory } from '../../types';
import { MaterialDeepDiveModal } from '../MaterialDeepDiveModal';

const mobiusSymbol = RECYCLE_CODES.find((item) => item.id === 'mobius-00');

interface ExploreScreenProps {
  onOpenDrawer?: () => void;
  onOpenEcoTip?: () => void;
  onNavigateToCamera?: () => void;
}

export const ExploreScreen = ({
  onOpenDrawer,
  onOpenEcoTip,
  onNavigateToCamera
}: ExploreScreenProps) => {
  const [selectedCategory, setSelectedCategory] = useState<MaterialCategory | null>(null);

  return (
    <div className="flex-1 flex flex-col w-full pb-32 overflow-y-auto" id="screen-explore">
      {/* 1. Phần đầu: Tiêu đề "Khám phá" ở giữa, icon menu và chiếc lá 2 bên */}
      <header className="sticky top-0 bg-[#f0fdf4]/95 backdrop-blur-md z-20 px-4 py-3 border-b border-emerald-100 flex items-center justify-between">
        <button
          id="btn-explore-menu"
          type="button"
          onClick={onOpenDrawer}
          aria-label="Menu"
          className="w-10 h-10 rounded-full bg-white border border-emerald-200 text-emerald-800 flex items-center justify-center hover:bg-emerald-50 active:scale-95 transition shadow-xs"
        >
          <Menu className="w-5 h-5" strokeWidth={2.4} />
        </button>

        <div className="text-center">
          <h1 className="text-lg font-bold text-emerald-950 tracking-tight">
            Khám phá
          </h1>
          <p className="text-[10px] text-emerald-700 font-medium">
            Chạm vào danh mục để khám phá chuyên sâu
          </p>
        </div>

        <button
          id="btn-explore-leaf"
          type="button"
          onClick={onOpenEcoTip}
          aria-label="Chiếc lá xanh"
          className="w-10 h-10 rounded-full bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center hover:bg-emerald-50 active:scale-95 transition shadow-xs"
        >
          <Leaf className="w-5 h-5 fill-emerald-600 text-emerald-600" />
        </button>
      </header>

      {/* 2. Phần thân: ListView cuộn dọc */}
      <main className="flex-1 px-4 py-4 space-y-6" id="listview-explore">
        {MATERIAL_CATEGORIES.map((category) => (
          <section key={category.id} className="space-y-2.5" id={`explore-group-${category.id}`}>
            {/* Group Title (VD: "Mã tái chế nhựa", "Mã tái chế kim loại") */}
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-700" />
                <h2 className="text-base font-extrabold text-emerald-950">
                  {category.title}
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {localStorage.getItem(`recycle_badge_${category.id}`) === 'true' && (
                  <span className="text-[11px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                    <span>{category.badgeReward?.icon || '🏆'}</span>
                    <span>Huy hiệu</span>
                  </span>
                )}
              </div>
            </div>
            <p className="rounded-xl bg-emerald-100/80 px-2.5 py-1.5 text-xs font-semibold leading-relaxed text-emerald-900">
              {getMaterialCodeList(category.materialType)}
            </p>

            {/* Thẻ (Card) lớn chứa hình ảnh banner nằm ngang tương ứng với vật liệu đó */}
            <div 
              onClick={() => setSelectedCategory(category)}
              role="button"
              tabIndex={0}
              className="bg-white rounded-2xl overflow-hidden shadow-[0_4px_16px_rgba(22,101,52,0.08)] border border-emerald-100 transition hover:shadow-lg hover:border-emerald-300 cursor-pointer active:scale-[0.99] group text-left"
            >
              {/* Horizontal Banner Image */}
              <div className="relative h-44 w-full overflow-hidden">
                <img
                  src={category.bannerImage}
                  alt={category.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                
                {/* Floating "Chạm để xem chi tiết" badge */}
                <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Khám phá sâu</span>
                </div>

                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    Phân loại rác nguồn
                  </span>
                  <p className="text-sm font-semibold drop-shadow line-clamp-1">
                    {category.description}
                  </p>
                </div>
              </div>

              {/* Card Body Details */}
              <div className="p-4 space-y-3">
                {/* Eco Tip */}
                <div className="bg-[#f0fdf4] rounded-xl p-3 border border-emerald-100 flex items-start gap-2.5">
                  <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <p className="text-xs text-emerald-900 leading-relaxed font-medium">
                    <strong className="text-emerald-950">Mẹo thu gom:</strong> {category.tips}
                  </p>
                </div>

                {/* Bottom Action CTA bar */}
                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs text-emerald-800 font-bold">
                  <div className="flex items-center gap-1.5 text-emerald-900">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                    <span>4 bước vòng đời tái chế • Tác động CO2</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-900 group-hover:bg-emerald-800 group-hover:text-white transition">
                    Mở chi tiết
                  </span>
                </div>
              </div>
            </div>
          </section>
        ))}
        {mobiusSymbol && (
          <section className="space-y-2.5" id="explore-group-general">
            <h2 className="text-base font-extrabold text-emerald-950">Ký hiệu tái chế chung</h2>
            <div className="flex items-start gap-4 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
              <div className="shrink-0">
                <RecycleSymbolIcon number={mobiusSymbol.number} code={mobiusSymbol.code} size={54} imageUrl={mobiusSymbol.imageUrl} />
              </div>
              <div className="space-y-2 text-xs leading-relaxed text-emerald-950">
                <h3 className="text-sm font-bold">{mobiusSymbol.name}</h3>
                <p>{mobiusSymbol.description}</p>
                {mobiusSymbol.sources?.map(({ title, url }) => (
                  <a key={url} className="block font-medium text-emerald-800 underline" href={url} target="_blank" rel="noreferrer">{title}</a>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Material Deep Dive Modal */}
      {selectedCategory && (
        <MaterialDeepDiveModal
          category={selectedCategory}
          onClose={() => setSelectedCategory(null)}
          onNavigateToCamera={onNavigateToCamera}
        />
      )}
    </div>
  );
};

