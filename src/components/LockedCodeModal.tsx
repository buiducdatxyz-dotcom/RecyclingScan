import { Lock, Camera, X, Sparkles } from 'lucide-react';
import { RecycleCodeItem } from '../types';

interface LockedCodeModalProps {
  item: RecycleCodeItem;
  onClose: () => void;
  onNavigateToCamera: () => void;
}

export const LockedCodeModal = ({
  item,
  onClose,
  onNavigateToCamera
}: LockedCodeModalProps) => {
  return (
    <div 
      className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-xs animate-in fade-in duration-200"
      id="modal-locked-code"
    >
      <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-neutral-200 text-center flex flex-col items-center animate-in zoom-in-95 duration-200">
        {/* Top close button */}
        <div className="w-full flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-500 flex items-center justify-center"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lock Graphic */}
        <div className="relative my-2">
          <div className="w-20 h-20 rounded-full bg-amber-50 border-2 border-dashed border-amber-300 flex items-center justify-center">
            <Lock className="w-9 h-9 text-amber-600 animate-pulse" />
          </div>
          <span className="absolute -bottom-1 -right-1 bg-amber-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
            Khóa
          </span>
        </div>

        {/* Header */}
        <h3 className="text-lg font-black text-neutral-900 mt-2">
          Chưa sưu tầm mã này
        </h3>
        <div className="inline-flex items-center gap-1.5 mt-1 px-3 py-1 bg-neutral-100 rounded-full text-xs font-bold text-neutral-700">
          <span>Mã #{item.number}</span>
          <span>•</span>
          <span>{item.code}</span>
          <span>•</span>
          <span className="text-emerald-800">{item.categoryName}</span>
        </div>

        <p className="text-xs text-neutral-600 mt-3 leading-relaxed px-2">
          Thông tin phân loại chuyên sâu và hướng dẫn tái chế của mã này sẽ được <strong className="text-emerald-900">mở khóa tự động</strong> ngay khi bạn quét thành công sản phẩm có chứa ký hiệu này qua Camera.
        </p>

        {/* Hint Box */}
        <div className="w-full mt-4 p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200 text-left flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <p className="text-[11px] text-emerald-900 leading-normal">
            <strong>Mẹo nhanh:</strong> Bạn có thể dùng tính năng camera hoặc chọn ảnh từ thư viện, hoặc bấm vào các mẫu thử nghiệm có sẵn trong màn hình Quét mã để mở khóa ngay!
          </p>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onNavigateToCamera();
          }}
          className="mt-5 w-full py-3 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition active:scale-[0.98]"
        >
          <Camera className="w-4 h-4" />
          <span>Mở Camera quét mã ngay</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-2 text-xs font-bold text-neutral-500 hover:text-neutral-800 py-1"
        >
          Để sau
        </button>
      </div>
    </div>
  );
};
