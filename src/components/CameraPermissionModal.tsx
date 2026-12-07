import React from 'react';
import { Camera, ShieldCheck, Check, X } from 'lucide-react';

interface CameraPermissionModalProps {
  isOpen: boolean;
  onAllow: (type: 'granted' | 'session') => void;
  onDeny: () => void;
}

export const CameraPermissionModal: React.FC<CameraPermissionModalProps> = ({
  isOpen,
  onAllow,
  onDeny,
}) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      id="modal-camera-permission"
    >
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-emerald-100 flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
        {/* Animated Camera Icon */}
        <div className="relative mb-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-inner">
            <Camera className="w-8 h-8" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs border-2 border-white">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
        </div>

        <h3 className="text-base font-extrabold text-neutral-900 tracking-tight">
          "RecycleScan" muốn truy cập Máy ảnh
        </h3>

        <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
          Ứng dụng cần quyền sử dụng Camera để quét trực tiếp và phân loại các biểu tượng mã tái chế trên 5 loại vật liệu (Nhựa, Kim loại, Giấy, Vải, Thủy tinh).
        </p>

        <div className="w-full mt-5 space-y-2">
          {/* Nút 1: Cho phép khi dùng ứng dụng */}
          <button
            id="btn-permission-allow-always"
            type="button"
            onClick={() => onAllow('granted')}
            className="w-full py-3 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 active:scale-[0.98] text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Cho phép khi dùng ứng dụng</span>
          </button>

          {/* Nút 2: Chỉ lần này */}
          <button
            id="btn-permission-allow-once"
            type="button"
            onClick={() => onAllow('session')}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 active:scale-[0.98] text-emerald-900 font-bold text-xs transition"
          >
            Chỉ lần này
          </button>

          {/* Nút 3: Không cho phép */}
          <button
            id="btn-permission-deny"
            type="button"
            onClick={onDeny}
            className="w-full py-2.5 px-4 rounded-xl hover:bg-neutral-100 active:scale-[0.98] text-neutral-500 font-semibold text-xs transition flex items-center justify-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            <span>Không cho phép</span>
          </button>
        </div>

        <p className="text-[10px] text-neutral-400 mt-3">
          Bạn có thể thay đổi lại quyền này bất kỳ lúc nào trong mục Cài đặt.
        </p>
      </div>
    </div>
  );
};
