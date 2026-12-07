import { Home, Compass, History, Settings, Recycle } from 'lucide-react';
import { TabType } from '../types';

interface BottomNavBarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onOpenScanner: () => void;
}

export const BottomNavBar = ({
  currentTab,
  onSelectTab,
  onOpenScanner
}: BottomNavBarProps) => {
  return (
    <div className="relative w-full select-none z-40 pointer-events-auto" id="custom-bottom-nav-bar">
      {/* Main Bottom Bar Scaffold (Flutter BottomAppBar) */}
      <nav 
        aria-label="Điều hướng chính"
        className="relative h-18 bg-white border-t border-emerald-100 shadow-[0_-6px_25px_rgba(22,101,52,0.12)] px-2 flex items-center justify-between z-10"
      >
        {/* Curved Notch Mask / Cutout Simulation behind the FAB */}
        <div className="absolute left-1/2 -top-5 -translate-x-1/2 w-22 h-10 bg-transparent flex items-start justify-center pointer-events-none">
          <div className="w-20 h-10 bg-white rounded-b-full border-b border-x border-emerald-100/80 shadow-inner" />
        </div>

        {/* Left Side: 2 standard buttons (Nhà, Khám phá) */}
        <div className="flex items-center justify-around w-[38%]">
          <button
            id="nav-tab-home"
            type="button"
            onClick={() => onSelectTab('home')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all duration-150 min-w-[58px] ${
              currentTab === 'home'
                ? 'text-emerald-800 font-bold scale-105'
                : 'text-neutral-500 hover:text-emerald-800 font-medium'
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-colors ${currentTab === 'home' ? 'bg-emerald-100 text-emerald-800' : ''}`}>
              <Home className="w-5 h-5" strokeWidth={currentTab === 'home' ? 2.6 : 2} />
            </div>
            <span className="text-[11px] mt-0.5 whitespace-nowrap">Nhà</span>
          </button>

          <button
            id="nav-tab-explore"
            type="button"
            onClick={() => onSelectTab('explore')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all duration-150 min-w-[58px] ${
              currentTab === 'explore'
                ? 'text-emerald-800 font-bold scale-105'
                : 'text-neutral-500 hover:text-emerald-800 font-medium'
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-colors ${currentTab === 'explore' ? 'bg-emerald-100 text-emerald-800' : ''}`}>
              <Compass className="w-5 h-5" strokeWidth={currentTab === 'explore' ? 2.6 : 2} />
            </div>
            <span className="text-[11px] mt-0.5 whitespace-nowrap">Khám phá</span>
          </button>
        </div>

        {/* Central Gap Space specifically reserved for the FAB */}
        <div className="w-[24%] pointer-events-none" aria-hidden="true" />

        {/* Right Side: 2 standard buttons (Lịch sử, Cài đặt) */}
        <div className="flex items-center justify-around w-[38%]">
          <button
            id="nav-tab-history"
            type="button"
            onClick={() => onSelectTab('history')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all duration-150 min-w-[58px] ${
              currentTab === 'history'
                ? 'text-emerald-800 font-bold scale-105'
                : 'text-neutral-500 hover:text-emerald-800 font-medium'
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-colors ${currentTab === 'history' ? 'bg-emerald-100 text-emerald-800' : ''}`}>
              <History className="w-5 h-5" strokeWidth={currentTab === 'history' ? 2.6 : 2} />
            </div>
            <span className="text-[11px] mt-0.5 whitespace-nowrap">Lịch sử</span>
          </button>

          <button
            id="nav-tab-settings"
            type="button"
            onClick={() => onSelectTab('settings')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all duration-150 min-w-[58px] ${
              currentTab === 'settings'
                ? 'text-emerald-800 font-bold scale-105'
                : 'text-neutral-500 hover:text-emerald-800 font-medium'
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-colors ${currentTab === 'settings' ? 'bg-emerald-100 text-emerald-800' : ''}`}>
              <Settings className="w-5 h-5" strokeWidth={currentTab === 'settings' ? 2.6 : 2} />
            </div>
            <span className="text-[11px] mt-0.5 whitespace-nowrap">Cài đặt</span>
          </button>
        </div>
      </nav>

      {/* Prominent Central FAB - Rendered AFTER and OVER nav with z-50 */}
      <div className="absolute left-1/2 -top-9 -translate-x-1/2 flex flex-col items-center pointer-events-auto z-50">
        {/* Vibrant aura glow */}
        <div className="absolute -inset-1 bg-emerald-600/30 rounded-full blur-md pointer-events-none" />

        {/* The prominent circular FAB button */}
        <button
          id="btn-fab-scan-camera"
          type="button"
          onClick={onOpenScanner}
          aria-label="Quét mã tái chế"
          className="relative group w-16 h-16 rounded-full bg-gradient-to-b from-emerald-700 via-emerald-800 to-emerald-950 text-white shadow-[0_8px_20px_rgba(22,101,52,0.45)] flex items-center justify-center border-4 border-white transition-all duration-200 active:scale-95 hover:scale-105 hover:shadow-[0_12px_28px_rgba(22,101,52,0.55)] focus:outline-none ring-2 ring-emerald-500/50 cursor-pointer"
        >
          {/* Subtle glossy sheen */}
          <div className="absolute inset-x-2 top-1 h-3 bg-white/25 rounded-full blur-[1px] pointer-events-none" />

          {/* Recycle Icon */}
          <Recycle className="w-8 h-8 text-white transition-transform duration-300 group-hover:rotate-45" strokeWidth={2.6} />

          {/* Glowing pulse indicator dot */}
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-300 border-2 border-emerald-900"></span>
          </span>
        </button>

        {/* Text 'Quét mã' clearly positioned under the button with guaranteed clearance */}
        <span className="mt-1 text-[11px] font-extrabold text-emerald-950 tracking-tight text-center select-none whitespace-nowrap drop-shadow-sm">
          Quét mã
        </span>
      </div>
    </div>
  );
};
