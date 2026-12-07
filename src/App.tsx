import { useEffect, useState } from 'react';
import { TabType, HistoryItem, SettingsState, RecycleCodeItem } from './types';
import { INITIAL_HISTORY_ITEMS, RECYCLE_CODES } from './data/recycleData';
import { BottomNavBar } from './components/BottomNavBar';
import { HomeScreen } from './components/screens/HomeScreen';
import { ExploreScreen } from './components/screens/ExploreScreen';
import { HistoryScreen } from './components/screens/HistoryScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { CameraScreen } from './components/screens/CameraScreen';
import { SortingGameScreen } from './components/screens/SortingGameScreen';
import { FlutterCodeViewerModal } from './components/FlutterCodeViewerModal';
import { 
  Wifi, 
  Battery, 
  Code2, 
  Smartphone, 
  Maximize2, 
  Leaf, 
  X, 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  Award,
  ChevronRight
} from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isSortingGameOpen, setIsSortingGameOpen] = useState<boolean>(false);
  const [isFlutterCodeModalOpen, setIsFlutterCodeModalOpen] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isEcoTipOpen, setIsEcoTipOpen] = useState<boolean>(false);
  const [isDeviceFrame, setIsDeviceFrame] = useState<boolean>(true);

  // App State
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(INITIAL_HISTORY_ITEMS);
  
  // Bộ sưu tập: Danh sách ID các mã tái chế người dùng đã quét mở khóa
  const [unlockedCodeIds, setUnlockedCodeIds] = useState<string[]>(() => {
    const defaultUnlocked = INITIAL_HISTORY_ITEMS.map((h) => h.codeId).filter(Boolean) as string[];
    try {
      const saved = localStorage.getItem('recycle_unlocked_codes');
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        return Array.from(new Set([...defaultUnlocked, ...parsed]));
      }
    } catch {}
    return Array.from(new Set(defaultUnlocked));
  });

  const [settings, setSettings] = useState<SettingsState>(() => {
    return {
      vibration: true,
      sound: true,
      autoSaveHistory: true,
      cameraGrid: true,
      colabApiUrl: '',
      useColabApi: false
    };
  });

  // Ký hiệu sưu tầm dùng ảnh chuẩn trong thư mục symbols, không lưu ảnh thay thế ở thiết bị.
  useEffect(() => {
    try {
      localStorage.removeItem('recycle_custom_images');
    } catch {
      // Ảnh chuẩn vẫn dùng được nếu trình duyệt chặn localStorage.
    }
  }, []);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleUpdateSettings = (newSettings: Partial<SettingsState>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    showToast('Đã lưu cấu hình');
  };

  const handleScanSuccess = (newItems: HistoryItem[]) => {
    if (!newItems.length) return;
    setHistoryItems((prev) => [...newItems, ...prev]);

    const detectedIds = Array.from(new Set(newItems.flatMap((item) => {
      if (item.codeId) return [item.codeId];
      const normalizedCode = item.code.toUpperCase();
      const matched = RECYCLE_CODES.find((code) =>
        normalizedCode.includes(code.code) || normalizedCode.includes(code.number) || item.title.includes(code.code)
      );
      return matched ? [matched.id] : [];
    })));

    setUnlockedCodeIds((previous) => {
      const newlyUnlocked = detectedIds.filter((id) => !previous.includes(id));
      const next = newlyUnlocked.length ? [...previous, ...newlyUnlocked] : previous;
      if (newlyUnlocked.length) localStorage.setItem('recycle_unlocked_codes', JSON.stringify(next));
      showToast(newlyUnlocked.length
        ? `Đã lưu ${newItems.length} ký hiệu; mở khóa ${newlyUnlocked.length} mã mới!`
        : `Đã lưu ${newItems.length} ký hiệu tái chế vào lịch sử.`);
      return next;
    });
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistoryItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Đã xóa khỏi lịch sử quét');
  };

  return (
    <div className="min-h-screen bg-neutral-900 flex flex-col items-center justify-start text-neutral-900 font-sans selection:bg-emerald-200">
      {/* Top Banner Toolbar for AI Studio */}
      <header className="w-full bg-neutral-950 border-b border-neutral-800 px-4 py-2.5 flex items-center justify-between z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-emerald-700 flex items-center justify-center text-white font-bold text-xs shadow-xs">
            RS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-white tracking-tight">
                RecycleScan
              </span>
              <span className="hidden sm:inline-flex text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                Flutter UI Spec
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Device Frame / Fullscreen view */}
          <button
            type="button"
            onClick={() => setIsDeviceFrame(!isDeviceFrame)}
            className="hidden sm:flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-semibold transition border border-neutral-700"
            title={isDeviceFrame ? 'Chế độ toàn màn hình' : 'Chế độ khung điện thoại'}
          >
            {isDeviceFrame ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Toàn màn hình</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                <span>Khung Mobile</span>
              </>
            )}
          </button>

          {/* Button to view authentic Flutter Dart source code */}
          <button
            id="btn-open-flutter-code"
            type="button"
            onClick={() => setIsFlutterCodeModalOpen(true)}
            className="hidden sm:flex items-center gap-1.5 py-1.5 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition shadow-sm active:scale-95"
          >
            <Code2 className="w-4 h-4" />
            <span>Xem mã Flutter (Dart)</span>
          </button>
        </div>
      </header>

      {/* Main Scaffold Container (simulating mobile device or full view) */}
      <div className={`w-full flex-1 flex items-center justify-center ${isDeviceFrame ? 'py-4 sm:py-6 px-0 sm:px-4' : 'p-0'}`}>
        <div 
          className={`relative bg-[#e8f5e9] flex flex-col overflow-hidden transition-all duration-300 ${
            isDeviceFrame 
              ? 'w-full max-w-[420px] h-[100dvh] sm:h-[840px] sm:max-h-[92vh] sm:rounded-[44px] shadow-[0_20px_60px_rgba(0,0,0,0.6)] sm:border-[10px] sm:border-neutral-800 ring-1 ring-white/10' 
              : 'w-full max-w-2xl min-h-[calc(100vh-50px)] shadow-2xl'
          }`}
          id="mobile-scaffold"
        >
          {/* Mobile Status Bar Simulation */}
          <div className="hidden sm:flex w-full bg-emerald-950 text-white/90 px-6 pt-2 pb-1.5 items-center justify-between text-[11px] font-semibold shrink-0 z-30 select-none">
            <span>09:41</span>
            {/* Dynamic Island / Notch capsule */}
            <div className="w-20 h-4 bg-black rounded-full mx-auto hidden sm:block" />
            <div className="flex items-center gap-2">
              <Wifi className="w-3.5 h-3.5" />
              <div className="flex items-center gap-0.5">
                <span className="text-[10px]">100%</span>
                <Battery className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Toast Notification Banner */}
          {toastMessage && (
            <div className="absolute top-12 inset-x-4 z-50 bg-emerald-900 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-emerald-400/30 flex items-center gap-2.5 animate-in slide-in-from-top duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span className="text-xs font-bold leading-tight flex-1">{toastMessage}</span>
            </div>
          )}

          {/* Screens Content Area (IndexedStack representation) */}
          <div className="flex-1 flex flex-col w-full overflow-hidden relative">
            {currentTab === 'home' && (
              <HomeScreen
                onOpenDrawer={() => setIsDrawerOpen(true)}
                onOpenEcoTip={() => setIsEcoTipOpen(true)}
                unlockedCodeIds={unlockedCodeIds}
                onNavigateToCamera={() => setIsCameraOpen(true)}
                onOpenSortingGame={() => setIsSortingGameOpen(true)}
              />
            )}

            {currentTab === 'explore' && (
              <ExploreScreen
                onOpenDrawer={() => setIsDrawerOpen(true)}
                onOpenEcoTip={() => setIsEcoTipOpen(true)}
                onNavigateToCamera={() => setIsCameraOpen(true)}
              />
            )}

            {currentTab === 'history' && (
              <HistoryScreen
                historyItems={historyItems}
                onDeleteItem={handleDeleteHistoryItem}
              />
            )}

            {currentTab === 'settings' && (
              <SettingsScreen
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
              />
            )}
          </div>

          {/* Fullscreen Camera Modal Screen (Màn hình 5 - Quét mã) */}
          {isCameraOpen && (
            <CameraScreen
              onClose={() => setIsCameraOpen(false)}
              onScanSuccess={handleScanSuccess}
              soundEnabled={settings.sound}
              vibrationEnabled={settings.vibration}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
            />
          )}

          {isSortingGameOpen && (
            <SortingGameScreen onClose={() => setIsSortingGameOpen(false)} vibrationEnabled={settings.vibration} />
          )}

          {/* Custom Bottom Navigation Bar với Docked Center FAB */}
          {!isCameraOpen && !isSortingGameOpen && (
            <div className="shrink-0">
              <BottomNavBar
                currentTab={currentTab}
                onSelectTab={(tab) => setCurrentTab(tab)}
                onOpenScanner={() => setIsCameraOpen(true)}
              />
              {/* Home bar indicator */}
              <div className="w-full bg-white pb-1 pt-0.5 flex justify-center">
                <div className="w-32 h-1 bg-neutral-300 rounded-full" />
              </div>
            </div>
          )}

          {/* Hamburger Drawer Menu */}
          {isDrawerOpen && (
            <div 
              className="absolute inset-0 bg-black/60 z-50 flex animate-in fade-in duration-200"
              id="drawer-side-menu"
            >
              <div className="w-4/5 max-w-xs h-full bg-[#f0fdf4] p-5 flex flex-col justify-between shadow-2xl animate-in slide-in-from-left duration-200 border-r border-emerald-200">
                <div className="space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-emerald-200">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-black">
                        RS
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-emerald-950">RecycleScan</h3>
                        <p className="text-[11px] text-emerald-700">Senior Flutter Mobile UI</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsDrawerOpen(false)}
                      className="p-1.5 rounded-full hover:bg-emerald-100 text-emerald-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentTab('home');
                        setIsDrawerOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs text-emerald-950 hover:bg-emerald-100 flex items-center justify-between"
                    >
                      <span>Trang chủ & Bộ sưu tập</span>
                      <ChevronRight className="w-4 h-4 text-emerald-600" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrentTab('explore');
                        setIsDrawerOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs text-emerald-950 hover:bg-emerald-100 flex items-center justify-between"
                    >
                      <span>Khám phá vật liệu</span>
                      <ChevronRight className="w-4 h-4 text-emerald-600" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrentTab('history');
                        setIsDrawerOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs text-emerald-950 hover:bg-emerald-100 flex items-center justify-between"
                    >
                      <span>Lịch sử nhận diện</span>
                      <ChevronRight className="w-4 h-4 text-emerald-600" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrentTab('settings');
                        setIsDrawerOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs text-emerald-950 hover:bg-emerald-100 flex items-center justify-between"
                    >
                      <span>Cài đặt hệ thống</span>
                      <ChevronRight className="w-4 h-4 text-emerald-600" />
                    </button>
                  </div>

                  <div className="p-3 bg-white rounded-2xl border border-emerald-200/80 shadow-xs space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <Award className="w-4 h-4 text-emerald-700" />
                      <span>Thành tích của bạn</span>
                    </div>
                    <p className="text-[11px] text-neutral-600">
                      Bạn đã nhận diện được <strong>{historyItems.length}</strong> đồ vật tái chế. Hãy tiếp tục chung tay bảo vệ môi trường!
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-emerald-200 text-center">
                  <p className="text-[11px] text-emerald-800 font-semibold">
                    Flutter Material 3 Architecture
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Eco Tip Modal (Chiếc lá góc phải) */}
          {isEcoTipOpen && (
            <div 
              className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150"
              id="modal-eco-tip"
            >
              <div className="bg-white rounded-3xl p-5 w-full max-w-xs shadow-2xl border border-emerald-200 animate-in zoom-in-95 duration-200">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto mb-3">
                  <Leaf className="w-6 h-6 fill-emerald-600" />
                </div>
                <h3 className="font-extrabold text-center text-emerald-950 text-base">
                  Quy tắc 3R Môi Trường
                </h3>
                <p className="text-xs text-neutral-600 text-center mt-2 leading-relaxed">
                  <strong>Reduce (Giảm thiểu)</strong>: Hạn chế rác thải nhựa dùng 1 lần.<br />
                  <strong>Reuse (Tái sử dụng)</strong>: Tận dụng chai lọ nhiều lần.<br />
                  <strong>Recycle (Tái chế)</strong>: Phân loại chuẩn theo mã 01-07 để tạo vòng tuần hoàn rác thải.
                </p>
                <button
                  type="button"
                  onClick={() => setIsEcoTipOpen(false)}
                  className="mt-4 w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs transition active:scale-95"
                >
                  Đóng
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Flutter Source Code Viewer Modal */}
      <FlutterCodeViewerModal
        isOpen={isFlutterCodeModalOpen}
        onClose={() => setIsFlutterCodeModalOpen(false)}
      />

    </div>
  );
}
