import { useState } from 'react';
import { Smartphone, Volume2, HelpCircle, Info, ChevronDown, ChevronUp, ShieldCheck, Camera } from 'lucide-react';
import { SettingsState } from '../../types';
import { ScanSampleReviewPanel } from '../ScanSampleReviewPanel';

interface SettingsScreenProps {
  settings: SettingsState;
  onUpdateSettings: (newSettings: Partial<SettingsState>) => void;
}

export const SettingsScreen = ({
  settings,
  onUpdateSettings
}: SettingsScreenProps) => {
  // State for ExpansionTiles in "Hỗ trợ" group
  const [expandHelp, setExpandHelp] = useState<boolean>(false);
  const [expandAbout, setExpandAbout] = useState<boolean>(false);
  return (
    <div className="flex-1 flex flex-col w-full pb-32 overflow-y-auto" id="screen-settings">
      {/* 1. Phần đầu: Tiêu đề "Cài đặt" */}
      <header className="sticky top-0 bg-[#f0fdf4]/95 backdrop-blur-md z-20 px-4 py-4 border-b border-emerald-100">
        <h1 className="text-xl font-extrabold text-emerald-950 tracking-tight">
          Cài đặt
        </h1>
        <p className="text-xs text-emerald-800/80 mt-0.5">Tùy chỉnh hệ thống & thông tin ứng dụng</p>
      </header>

      {/* 2. Phần thân */}
      <main className="flex-1 px-4 py-4 space-y-6" id="settings-body">
        {/* ================= NHÓM 1: HỆ THỐNG ================= */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-1.5 px-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
              Hệ thống & Thiết bị
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(22,101,52,0.06)] border border-emerald-100 divide-y divide-emerald-50 overflow-hidden">
            {/* ListTile 0: Quyền Camera */}
            <div className="p-4 flex items-center justify-between hover:bg-neutral-50/50 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">Quyền truy cập Camera</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Mở Quét mã để trình duyệt hỏi quyền. Để đổi quyền, vào cài đặt của trang web trong trình duyệt.
                  </p>
                </div>
              </div>
            </div>

            {/* ListTile 1: Rung (Switch) */}
            <div className="p-4 flex items-center justify-between hover:bg-neutral-50/50 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">Rung</h3>
                  <p className="text-xs text-neutral-500">Rung phản hồi khi quét mã thành công</p>
                </div>
              </div>

              <button
                id="switch-vibration"
                type="button"
                role="switch"
                aria-checked={settings.vibration}
                onClick={() => onUpdateSettings({ vibration: !settings.vibration })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.vibration ? 'bg-emerald-700' : 'bg-neutral-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    settings.vibration ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* ListTile 2: Âm thanh (Switch) */}
            <div className="p-4 flex items-center justify-between hover:bg-neutral-50/50 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">Âm thanh</h3>
                  <p className="text-xs text-neutral-500">Phát âm thanh bíp khi nhận diện được vật liệu</p>
                </div>
              </div>

              <button
                id="switch-sound"
                type="button"
                role="switch"
                aria-checked={settings.sound}
                onClick={() => onUpdateSettings({ sound: !settings.sound })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.sound ? 'bg-emerald-700' : 'bg-neutral-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    settings.sound ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* ================= NHÓM 2: HỖ TRỢ ================= */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-1.5 px-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
              Hỗ trợ & Trợ giúp
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(22,101,52,0.06)] border border-emerald-100 divide-y divide-emerald-50 overflow-hidden">
            {/* ExpansionTile 1: Trung tâm trợ giúp */}
            <div className="transition-all" id="expansion-help-center">
              <button
                type="button"
                onClick={() => setExpandHelp(!expandHelp)}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-neutral-50/50 transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900">Trung tâm trợ giúp</h3>
                    <p className="text-xs text-neutral-500">Hướng dẫn quét và câu hỏi thường gặp</p>
                  </div>
                </div>
                {expandHelp ? (
                  <ChevronUp className="w-5 h-5 text-emerald-700" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-neutral-400" />
                )}
              </button>

              {/* Expansion Content */}
              {expandHelp && (
                <div className="px-5 pb-4 pt-1 bg-emerald-50/40 text-xs text-neutral-700 space-y-3 border-t border-emerald-100/60 animate-in fade-in duration-150">
                  <div className="pt-2">
                    <h4 className="font-bold text-emerald-950 mb-1">1. Làm sao để máy ảnh nhận diện tốt nhất?</h4>
                    <p className="text-neutral-600 leading-relaxed">
                      Giữ khung ngắm cách ký hiệu hình tam giác khoảng 15-20cm, đảm bảo đủ ánh sáng hoặc bật đèn Flash ở góc trên bên phải.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-emerald-950 mb-1">2. Ứng dụng nhận diện được các loại vật liệu nào?</h4>
                    <p className="text-neutral-600 leading-relaxed">
                      Hệ thống nhận diện toàn diện 7 nhóm vật liệu: Nhựa (mã 01-07, ABS, PA), Kim loại (ALU, FE), Giấy & Carton (PAP), Vải (TEX), Thủy tinh (GL), Vật liệu tổng hợp (C/PAP, Tetra Pak) và Gỗ (FOR).
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-emerald-950 mb-1">3. Cần làm gì trước khi bỏ rác tái chế?</h4>
                    <p className="text-neutral-600 leading-relaxed">
                      Đổ sạch chất lỏng, làm sạch khô ráo và phân loại riêng theo từng nhóm vật liệu tương ứng để bảo vệ chuỗi tái chế.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* ExpansionTile 2: Về chúng tôi */}
            <div className="transition-all" id="expansion-about-us">
              <button
                type="button"
                onClick={() => setExpandAbout(!expandAbout)}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-neutral-50/50 transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900">Về chúng tôi & Bản quyền</h3>
                    <p className="text-xs text-neutral-500">Thông tin phiên bản & giải pháp công nghệ</p>
                  </div>
                </div>
                {expandAbout ? (
                  <ChevronUp className="w-5 h-5 text-emerald-700" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-neutral-400" />
                )}
              </button>

              {/* Expansion Content */}
              {expandAbout && (
                <div className="px-5 pb-4 pt-1 bg-emerald-50/40 text-xs text-neutral-700 space-y-2.5 border-t border-emerald-100/60 animate-in fade-in duration-150">
                  <div className="pt-2 flex items-center justify-between">
                    <span className="font-semibold text-neutral-600">Phiên bản ứng dụng:</span>
                    <span className="font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded text-[11px]">v2.1.0 Pro</span>
                  </div>

                  <p className="text-neutral-600 leading-relaxed pt-1">
                    Giải pháp ứng dụng trí tuệ nhân tạo và học sâu hỗ trợ phân loại rác tái chế tại nguồn. Giúp người dùng nâng cao nhận thức bảo vệ môi trường, mở khóa bộ sưu tập ký hiệu và tham gia các thử thách kiến thức xanh nhận huy hiệu danh dự.
                  </p>

                  <div className="flex items-center gap-1.5 text-emerald-800 font-medium pt-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Bảo vệ quyền riêng tư & không lưu trữ hình ảnh cá nhân</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <ScanSampleReviewPanel />
      </main>
    </div>
  );
};
