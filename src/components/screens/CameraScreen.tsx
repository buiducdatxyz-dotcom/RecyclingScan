import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  X, 
  Zap, 
  ZapOff, 
  Image as ImageIcon, 
  Plus, 
  Camera, 
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  SwitchCamera,
  AlertCircle,
  RefreshCw,
  Cpu,
  Layers,
  ExternalLink
} from 'lucide-react';
import { HistoryItem, RecycleCodeItem, SettingsState, MaterialCategoryType } from '../../types';
import { RecycleSymbolIcon } from '../RecycleSymbolIcon';
import { ScanRegionsPreview } from '../ScanRegionsPreview';
import { scanImage } from '../../services/scanImage';
import { RecycleOcrCheck } from '../RecycleOcrCheck';
import type { RoboflowDetection, RoboflowParseResult } from '../../services/roboflowService';
import { checkRoboflowConfigured } from '../../services/roboflowService';
import { MATERIAL_CATEGORIES, RECYCLE_CODES } from '../../data/recycleData';
import { prepareTrainingImage, saveTrainingSample } from '../../services/scanLearningService';

interface CameraScreenProps {
  onClose: () => void;
  onScanSuccess: (items: HistoryItem[]) => void;
  soundEnabled?: boolean;
  vibrationEnabled?: boolean;
  settings?: SettingsState;
  onUpdateSettings?: (newSettings: Partial<SettingsState>) => void;
}

export interface RecognitionResult {
  codeItem: RecycleCodeItem | null;
  confidence: number;
  detection: RoboflowDetection | null;
  imageUrl?: string;
  notes: string;
  source: 'roboflow' | 'ai';
  materialType: MaterialCategoryType | null;
  matchLevel: 'code' | 'material' | 'label' | 'none';
  rawLabel: string;
  detected: boolean;
}

function toRecognitionResult(parsed: RoboflowParseResult, image: string): RecognitionResult {
  return {
    codeItem: parsed.matchedItem, confidence: parsed.confidence, detection: parsed.detection,
    imageUrl: image, notes: parsed.message, source: 'roboflow', materialType: parsed.materialType,
    matchLevel: parsed.matchLevel, rawLabel: parsed.rawLabel, detected: parsed.detected,
  };
}

function waitForVideoFrame(video: HTMLVideoElement, timeoutMs = 5000): Promise<boolean> {
  const isReady = () => video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0 && video.videoHeight > 0;
  if (isReady()) return Promise.resolve(true);

  return new Promise((resolve) => {
    const events = ['loadeddata', 'canplay', 'playing', 'resize'] as const;
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      events.forEach((eventName) => video.removeEventListener(eventName, checkReady));
      resolve(isReady());
    };
    const checkReady = () => {
      if (isReady()) finish();
    };
    const timeoutId = window.setTimeout(finish, timeoutMs);
    events.forEach((eventName) => video.addEventListener(eventName, checkReady));
    checkReady();
  });
}

export const CameraScreen = ({
  onClose,
  onScanSuccess,
  soundEnabled = true,
  vibrationEnabled = true,
  settings,
}: CameraScreenProps) => {
  const [flashOn, setFlashOn] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [roboflowConfigured, setRoboflowConfigured] = useState<boolean | null>(null);
  const [scanResults, setScanResults] = useState<RecognitionResult[]>([]);
  const [selectedScanIndex, setSelectedScanIndex] = useState(0);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [scanComplete, setScanComplete] = useState(true);
  const [scanError, setScanError] = useState('');
  const recognitionRequest = useRef<AbortController | null>(null);
  useEffect(() => () => recognitionRequest.current?.abort(), []);
  const [scanDuration, setScanDuration] = useState<number | null>(null);
  const [coordinateSize, setCoordinateSize] = useState<{ width: number; height: number } | null>(null);
  const [confirmedCodeIds, setConfirmedCodeIds] = useState<string[]>([]);
  const [allowTrainingSave, setAllowTrainingSave] = useState(false);
  const [allowRoboflowUpload, setAllowRoboflowUpload] = useState(false);
  const [trainingSaveState, setTrainingSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [trainingSaveMessage, setTrainingSaveMessage] = useState('');

  useEffect(() => {
    setAllowTrainingSave(false);
    setAllowRoboflowUpload(false);
    setTrainingSaveState('idle');
    setTrainingSaveMessage('');
  }, [scanResults, selectedScanIndex]);

  // Trạng thái camera thật
  const [streamActive, setStreamActive] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraStatus, setCameraStatus] = useState<'idle' | 'starting' | 'active' | 'denied' | 'error' | 'unsupported'>('starting');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const canOpenLiveCamera = window.isSecureContext && Boolean(navigator.mediaDevices?.getUserMedia);
  const cameraRequestId = useRef(0);
  const captureInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scanTimeRef = useRef<Pick<HistoryItem, 'scannedAt' | 'scanSource'>>({});
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanResult = scanResults[selectedScanIndex] || null;
  const confirmedCodeId = confirmedCodeIds[selectedScanIndex] || '';

  useEffect(() => {
    setAllowTrainingSave(false);
    setTrainingSaveState('idle');
    setTrainingSaveMessage('');
  }, [scanResult]);

  /**
   * Dừng toàn bộ các track của stream camera hiện tại
   */
  const stopStream = useCallback(() => {
    cameraRequestId.current += 1;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
  }, []);

  /**
   * Khởi động ống kính Camera thật của thiết bị với chuỗi dự phòng tối ưu
   */
  const startRealCamera = useCallback(async (targetFacing: 'environment' | 'user') => {
    stopStream();
    const requestId = cameraRequestId.current;
    const isCurrent = () => cameraRequestId.current === requestId;
    setCameraStatus('starting');
    setErrorMessage('');
    setFlashOn(false);

    if (!canOpenLiveCamera) {
      setCameraStatus('unsupported');
      setErrorMessage(window.isSecureContext
        ? 'Hãy mở app trực tiếp bằng Safari hoặc Chrome, hoặc chụp ảnh bằng nút bên dưới.'
        : 'Camera trực tiếp cần địa chỉ HTTPS. Nếu đang mở địa chỉ IP của máy tính qua HTTP, hãy dùng link HTTPS của app hoặc chụp ảnh bằng nút bên dưới.');
      return;
    }

    const timeout = window.setTimeout(() => {
      if (!isCurrent()) return;
      stopStream();
      setCameraStatus('error');
      setErrorMessage('Camera chưa phản hồi. Hãy kiểm tra thông báo cấp quyền hoặc chụp ảnh bằng nút bên dưới.');
    }, 15000);

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: targetFacing }, width: { ideal: 1280 }, height: { ideal: 720 } }
        });
      } catch (error) {
        if (!isCurrent()) return;
        if (!(error instanceof DOMException) || !['OverconstrainedError', 'NotFoundError'].includes(error.name)) throw error;
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      const video = videoRef.current;
      if (!isCurrent() || !video) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      video.playsInline = true;
      video.muted = true;
      video.srcObject = stream;
      void video.play().catch(() => undefined);

      const hasFrame = await waitForVideoFrame(video);
      if (!isCurrent()) return;
      if (!hasFrame || !stream.active) throw new Error('Camera has no frame');

      const track = stream.getVideoTracks()[0];
      const actualFacing = track?.getSettings().facingMode;
      if (actualFacing === 'environment' || actualFacing === 'user') setFacingMode(actualFacing);
      track?.addEventListener('ended', () => {
        if (!isCurrent()) return;
        stopStream();
        setCameraStatus('error');
        setErrorMessage('Camera đã ngắt kết nối. Hãy mở lại camera hoặc chọn ảnh để quét.');
      }, { once: true });
      setStreamActive(true);
      setCameraStatus('active');
    } catch (error) {
      if (!isCurrent()) return;
      stopStream();
      const name = error instanceof Error ? error.name : '';
      const denied = name === 'NotAllowedError' || name === 'SecurityError';
      setCameraStatus(denied ? 'denied' : 'error');
      setErrorMessage(denied
        ? 'Hãy cho phép Camera trong cài đặt của trang web. Nếu app đang mở trong khung xem trước, hãy mở trực tiếp bằng Safari hoặc Chrome.'
        : 'Camera chưa cung cấp được hình ảnh. Hãy thử lại, đóng ứng dụng khác đang dùng camera hoặc chụp ảnh bằng nút bên dưới.');
    } finally {
      window.clearTimeout(timeout);
    }
  }, [canOpenLiveCamera, stopStream]);

  // Khởi động Camera khi mở màn hình
  useEffect(() => {
    const start = window.setTimeout(() => void startRealCamera('environment'), 0);
    checkRoboflowConfigured().then(setRoboflowConfigured);

    return () => {
      window.clearTimeout(start);
      stopStream();
    };
  }, [startRealCamera, stopStream]);

  /**
   * Đảo chiều Camera (Trước <-> Sau)
   */
  const handleToggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startRealCamera(nextMode);
  };

  /**
   * Bật/Tắt đèn Flash/Torch nếu camera hỗ trợ
   */
  const handleToggleFlash = async () => {
    const nextState = !flashOn;
    setFlashOn(nextState);

    try {
      const track = streamRef.current?.getVideoTracks()[0];
      if (track && 'applyConstraints' in track) {
        const capabilities = (track.getCapabilities && track.getCapabilities()) as any;
        if (capabilities?.torch) {
          await (track as any).applyConstraints({
            advanced: [{ torch: nextState }]
          });
        }
      }
    } catch (e) {
      console.log('Thiết bị không hỗ trợ điều khiển đèn flash phần cứng:', e);
    }
  };

  const processImageWithRoboflow = async (imageSource: string) => {
    const controller = new AbortController();
    recognitionRequest.current = controller;
    setScanError('');
    setProcessingStatus('Đang tìm ký hiệu trong ảnh…');
    try {
      const { results, reference, complete } = await scanImage(imageSource, controller.signal,
        () => setProcessingStatus('Đang tự kiểm tra các ký hiệu nhỏ…'));
      setCoordinateSize(reference);
      setScanComplete(complete);
      return results.map(result => toRecognitionResult(result, imageSource));
    } finally {
      recognitionRequest.current = null;
    }
  };

  /**
   * Chụp ảnh trực tiếp từ ống kính Camera thật
   */
  const onCaptureImage = async () => {
    if (isProcessing) return;
    const startedAt = performance.now();

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const activeStream = streamRef.current;
    if (!video || !canvas || !activeStream?.active || video.srcObject !== activeStream) {
      setStreamActive(false);
      setCameraStatus('error');
      setErrorMessage('Camera bị ngắt kết nối. Hãy bấm “Bật / Thử lại Camera máy” trước khi chụp.');
      return;
    }

    if (previewImage) return;

    const hasFrame = await waitForVideoFrame(video, 1500);
    if (!hasFrame) {
      setStreamActive(false);
      setCameraStatus('error');
      setErrorMessage('Camera chưa có khung hình để chụp. Hãy thử bật lại camera.');
      return;
    }

    setIsProcessing(true);
    setProcessingStatus('Đang chụp khung hình từ ống kính...');

    try {
      if (vibrationEnabled && 'vibrate' in navigator) {
        navigator.vibrate(80);
      }

      // Lấy độ phân giải thực tế của camera
      const width = video.videoWidth;
      const height = video.videoHeight;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Không thể khởi tạo Canvas 2D');

      ctx.drawImage(video, 0, 0, width, height);
      scanTimeRef.current = { scannedAt: new Date().toISOString(), scanSource: 'camera' };
      const capturedBase64 = canvas.toDataURL('image/jpeg', 0.9);

      setPreviewImage(capturedBase64);

      // Gửi sang Roboflow phân tích
      const results = await processImageWithRoboflow(capturedBase64);
      setScanDuration(performance.now() - startedAt);
      setScanResults(results);
      setConfirmedCodeIds(results.map((result) => result.codeItem?.id || ''));
      setSelectedScanIndex(0);
    } catch (error: any) {
      if (error?.name !== 'AbortError') {
        setPreviewImage(null);
        setScanError(error?.message || 'Không thể nhận diện ảnh.');
      }
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  /**
   * Chọn ảnh từ thư viện thiết bị
   */
  const onSelectImageFromGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isProcessing) return;
    const startedAt = performance.now();
    scanTimeRef.current = {
      scannedAt: new Date().toISOString(),
      scanSource: e.currentTarget === captureInputRef.current ? 'camera' : 'gallery'
    };

    setIsProcessing(true);
    setProcessingStatus('Đang đọc hình ảnh từ thiết bị...');

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      setPreviewImage(base64Data);

      try {
        if (vibrationEnabled && 'vibrate' in navigator) {
          navigator.vibrate(60);
        }

        const results = await processImageWithRoboflow(base64Data);
        setScanDuration(performance.now() - startedAt);
        setScanResults(results);
        setConfirmedCodeIds(results.map((result) => result.codeItem?.id || ''));
        setSelectedScanIndex(0);
      } catch (error: any) {
        if (error?.name !== 'AbortError') {
          setPreviewImage(null);
          setScanError(error?.message || 'Không thể nhận diện ảnh thư viện.');
        }
      } finally {
        setIsProcessing(false);
        setProcessingStatus('');
      }
    };
    reader.onerror = reader.onabort = () => {
      setIsProcessing(false);
      setProcessingStatus('');
      alert('Không đọc được ảnh. Hãy chọn lại ảnh để quét.');
    };
    e.currentTarget.value = '';
    reader.readAsDataURL(file);
  };

  /**
   * Lưu kết quả quét vào lịch sử & mở khóa bộ sưu tập
   */
  const handleConfirmResult = () => {
    const confirmedItems = scanResults.flatMap((result, index) => {
      const confirmedCode = RECYCLE_CODES.find((item) => item.id === confirmedCodeIds[index]);
      if (!confirmedCode) return [];
      return [{
        id: `hist-${Date.now()}-${index}`,
        codeId: confirmedCode.id,
        title: `Mã tái chế ${confirmedCode.categoryName.toLowerCase()} số ${confirmedCode.number} - ${confirmedCode.code}`,
        code: `${confirmedCode.code} ${confirmedCode.number}`,
        categoryName: confirmedCode.categoryName,
        ...scanTimeRef.current,
        status: 'Chưa đánh giá' as const,
        thumbnailUrl: previewImage || confirmedCode.imageUrl || '',
        materialType: confirmedCode.category,
        confidence: result.confidence
      }];
    });
    if (!confirmedItems.length) return;
    onScanSuccess(confirmedItems);
    onClose();
  };

  const handleSaveTrainingSample = async () => {
    if (!scanResult || scanResults.length !== 1 || !allowTrainingSave || !confirmedCodeId) return;
    const sourceImage = previewImage || scanResult.imageUrl;
    if (!sourceImage) {
      setTrainingSaveState('error');
      setTrainingSaveMessage('Không tìm thấy ảnh quét để lưu.');
      return;
    }

    setTrainingSaveState('saving');
    setTrainingSaveMessage('');
    try {
      const image = await prepareTrainingImage(sourceImage);
      await saveTrainingSample({
        image,
        correctedCodeId: confirmedCodeId,
        predictedCodeId: scanResult.codeItem?.id || null,
        rawLabel: scanResult.rawLabel,
        confidence: scanResult.confidence,
        roboflowUploadConsent: allowRoboflowUpload
      });
      setTrainingSaveState('saved');
      setTrainingSaveMessage('Đã lưu mẫu chờ duyệt. Chỉ quản trị viên mới có thể tải lên Roboflow nếu bạn đã đồng ý chia sẻ.');
    } catch (error) {
      setTrainingSaveState('error');
      setTrainingSaveMessage(error instanceof Error ? error.message : 'Không lưu được mẫu quét.');
    }
  };

  const confirmedCode = RECYCLE_CODES.find((item) => item.id === confirmedCodeId) || null;
  const confirmedCodeCount = confirmedCodeIds.filter(Boolean).length;
  const sortingGuide = confirmedCode
    ? MATERIAL_CATEGORIES.find((category) => category.materialType === confirmedCode.category)
    : scanResult?.materialType
      ? MATERIAL_CATEGORIES.find((category) => category.materialType === scanResult.materialType)
      : undefined;

  return (
    <div 
      className="fixed inset-0 z-50 bg-neutral-950 text-white flex flex-col justify-between overflow-hidden select-none animate-in fade-in duration-200"
      id="screen-camera-scanner"
    >
      {/* Canvas ẩn để trích xuất ảnh chụp từ video stream thật */}
      <canvas ref={canvasRef} className="hidden" />

      {/* 1. Background: Real Camera Video Feed */}
      <div className="absolute inset-0 bg-neutral-950 flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            streamActive && !previewImage ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {previewImage && (
          <img
            src={previewImage}
            alt="Ảnh đang xem trước"
            className="absolute inset-0 w-full h-full object-cover filter contrast-105"
          />
        )}

        {/* Màn hình thông báo khi chưa bật được camera thật */}
        {!previewImage && !streamActive && (
          <div className="absolute inset-0 bg-neutral-900/95 flex flex-col items-center justify-center p-6 text-center z-15">
            <div className="w-20 h-20 rounded-full bg-neutral-800 border-2 border-emerald-500/40 flex items-center justify-center mb-4 shadow-xl">
              {cameraStatus === 'starting' ? (
                <Loader2 className="w-9 h-9 text-emerald-400 animate-spin" />
              ) : (
                <Camera className="w-9 h-9 text-emerald-400" />
              )}
            </div>

            <h3 className="text-base font-extrabold text-white mb-2">
              {cameraStatus === 'starting' 
                ? 'Đang khởi động Camera...' 
                : cameraStatus === 'denied'
                ? 'Cần cấp quyền truy cập Camera'
                : 'Kết nối ống kính máy'}
            </h3>

            <p className="text-neutral-400 text-xs max-w-xs mb-5 leading-relaxed">
              {errorMessage || 'Ứng dụng đang mở ống kính camera vật lý trên thiết bị của bạn để quét mã tái chế trực tiếp.'}
            </p>

            <div className="flex flex-col gap-2.5 w-full max-w-xs">
              {canOpenLiveCamera && (<button
                disabled={cameraStatus === 'starting'}
                type="button"
                onClick={() => startRealCamera(facingMode)}
                className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 active:scale-95 font-bold text-xs text-white shadow-lg flex items-center justify-center gap-2 transition"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Bật / Thử lại Camera máy</span>
              </button>)}

              {typeof window !== 'undefined' && window.self !== window.top && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2 transition text-center"
                >
                  <ExternalLink className="w-4 h-4 text-emerald-400" />
                  <span>Mở toàn màn hình để cấp quyền Camera</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => captureInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Camera className="w-4 h-4" />
                <span>Chụp ảnh bằng camera thiết bị</span>
              </button>
            </div>
          </div>
        )}

        {/* Hiệu ứng flash */}
        {flashOn && (
          <div className="absolute inset-0 bg-white/20 pointer-events-none transition-opacity duration-300" />
        )}
      </div>

      {/* 2. Top Bar */}
      <header className="relative z-20 pt-6 px-4 flex items-center justify-between pointer-events-auto">
        {/* Nút X đóng */}
        <button
          id="btn-camera-close"
          type="button"
          onClick={onClose}
          aria-label="Đóng camera"
          className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/80 active:scale-95 transition shadow-lg"
        >
          <X className="w-6 h-6" strokeWidth={2.5} />
        </button>

        {/* Huy hiệu hiển thị kết nối Roboflow Workflows */}
        <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md border border-emerald-500/40 text-[11px] font-bold text-white px-3.5 py-1.5 rounded-full shadow-md">
          <Cpu className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Roboflow: {roboflowConfigured === true ? 'Đã cấu hình' : roboflowConfigured === false ? 'Thiếu khóa' : 'Đang kiểm tra'}</span>
        </div>

        {/* Cụm công tắc điều khiển: Đổi camera & Flash */}
        <div className="flex items-center gap-2">
          {/* Nút đổi camera trước / sau */}
          <button
            type="button"
            onClick={handleToggleFacingMode}
            disabled={!streamActive || Boolean(previewImage)}
            title={`Đổi ống kính (${facingMode === 'environment' ? 'Camera sau' : 'Camera trước'})`}
            className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/80 active:scale-95 transition shadow-lg"
          >
            <SwitchCamera className="w-5 h-5 text-neutral-200" />
          </button>

          {/* Nút Flash */}
          <button
            id="btn-camera-flash"
            type="button"
            onClick={handleToggleFlash}
            aria-label="Bật/Tắt Flash"
            className={`w-11 h-11 rounded-full backdrop-blur-md border border-white/20 flex items-center justify-center active:scale-95 transition shadow-lg ${
              flashOn
                ? 'bg-amber-400 text-neutral-900 border-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.6)]'
                : 'bg-black/60 text-white hover:bg-black/80'
            }`}
          >
            {flashOn ? (
              <Zap className="w-5 h-5 fill-neutral-900" />
            ) : (
              <ZapOff className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* 3. Viewfinder Box ở giữa màn hình */}
      <div className="pointer-events-none relative z-10 flex-1 flex flex-col items-center justify-center px-4">
        <div 
          id="viewfinder-box"
          className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-2xl flex items-center justify-center shadow-2xl"
        >
          <div className="absolute -inset-4 bg-emerald-950/20 rounded-3xl pointer-events-none" />

          {/* 4 Góc định vị máy ảnh */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl shadow-xs" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl shadow-xs" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl shadow-xs" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-xl shadow-xs" />

          {/* Dấu cộng trung tâm ngắm */}
          <div className="relative flex items-center justify-center">
            <Plus className="w-12 h-12 text-emerald-400/90 animate-pulse" strokeWidth={2.5} />
            <div className="absolute w-2 h-2 rounded-full bg-emerald-400" />
          </div>

          {/* Tia laser quét quang học */}
          {streamActive && (
            <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_10px_#34d399] animate-[bounce_2.5s_infinite]" />
          )}

          {/* Hiệu ứng loading Roboflow */}
          {isProcessing && (
            <div className="absolute inset-0 bg-black/85 rounded-2xl flex flex-col items-center justify-center backdrop-blur-xs p-4 text-center">
              <Loader2 className="w-10 h-10 text-emerald-400 animate-spin mb-2" />
              <p className="text-xs font-bold text-white tracking-wide">
                Đang nhận diện bằng Roboflow...
              </p>
              <span className="text-[11px] text-emerald-300 mt-1 font-medium">
                {processingStatus || 'Phân tích mô hình YOLO26s-seg...'}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 bg-black/60 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <p className="text-xs font-semibold text-neutral-200">
            {streamActive 
              ? `Ống kính máy thật (${facingMode === 'environment' ? 'Camera sau' : 'Camera trước'}) đang hoạt động`
              : 'Đang chờ bật camera máy'}
          </p>
        </div>
      </div>

      {/* 4. Controls dưới cùng: Chụp ảnh & Chọn ảnh từ thư viện */}
      <footer className="relative z-20 pb-8 pt-4 px-4 bg-gradient-to-t from-black/95 via-black/80 to-transparent flex flex-col items-center gap-3 pointer-events-auto">
        {previewImage && !scanResult && !isProcessing && (
          <button
            id="btn-camera-retake"
            type="button"
            onClick={() => {
              setPreviewImage(null);
              setErrorMessage('');
              if (streamRef.current?.active) {
                setStreamActive(true);
                setCameraStatus('active');
              }
            }}
            className="w-full max-w-sm rounded-xl border border-emerald-300/50 bg-emerald-950/80 px-4 py-2.5 text-sm font-bold text-emerald-100 shadow-lg transition hover:bg-emerald-900"
          >
            <span className="inline-flex items-center justify-center gap-2"><RefreshCw className="h-4 w-4" />Quay lại camera</span>
          </button>
        )}

        {scanError && (
          <p role="alert" className="w-full max-w-sm rounded-xl bg-red-950/90 px-4 py-2.5 text-xs text-white">
            {scanError}
          </p>
        )}

        {/* Nút chụp tròn lớn */}
        <button
          id="btn-camera-capture"
          type="button"
          onClick={onCaptureImage}
          disabled={isProcessing || !streamActive || Boolean(previewImage)}
          aria-label="Chụp ảnh quét từ camera thật"
          className="w-18 h-18 rounded-full border-4 border-white flex items-center justify-center p-1.5 active:scale-90 transition group my-1 shadow-2xl disabled:opacity-50"
        >
          <div className="w-full h-full rounded-full bg-emerald-500 group-hover:bg-emerald-400 transition flex items-center justify-center">
            <Camera className="w-6 h-6 text-white" />
          </div>
        </button>

        {/* Nút dài hình chữ nhật có nền nhạt, viền đen, icon hình ảnh và text "Sử dụng hình ảnh có sẵn" */}
        <button
          id="btn-camera-gallery"
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="w-full max-w-sm py-3 px-4 rounded-xl bg-neutral-100 hover:bg-neutral-200 active:scale-[0.98] border-2 border-black text-black font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition"
        >
          <ImageIcon className="w-4 h-4 text-black" />
          <span>Sử dụng hình ảnh có sẵn</span>
        </button>

        <input
          ref={captureInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={onSelectImageFromGallery}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onSelectImageFromGallery}
        />
      </footer>

      {/* 5. Modal kết quả nhận diện Roboflow */}
      {scanResult && (
        <div 
          className="fixed inset-0 z-60 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-xs animate-in slide-in-from-bottom duration-300"
          id="modal-scan-result"
        >
          <div className="bg-white text-neutral-900 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-emerald-100 max-h-[90vh] overflow-y-auto">
            {/* Header modal */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-full bg-emerald-100 text-emerald-800">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-extrabold text-emerald-950 text-base">
                    Kết quả nhận diện Roboflow
                  </h3>
                  <span className="text-[11px] text-emerald-700 font-semibold block">
                    {scanResults.filter((result) => result.detected).length} ký hiệu
                    {scanDuration !== null && ` · ${(scanDuration / 1000).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} giây`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setScanResults([]);
                  setConfirmedCodeIds([]);
                  setSelectedScanIndex(0);
                  setPreviewImage(null);
                  setErrorMessage('');
                }}
                className="w-8 h-8 rounded-full bg-neutral-100 text-neutral-500 hover:bg-neutral-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {previewImage && (
              <ScanRegionsPreview
                image={previewImage}
                coordinateSize={coordinateSize}
                regions={scanResults.map((result) => ({
                  box: result.detected ? result.detection : null,
                  label: result.rawLabel || 'Chưa xác định'
                }))}
                selectedIndex={selectedScanIndex}
                onSelect={setSelectedScanIndex}
              />
            )}
            {!scanComplete && (
              <p role="status" className="mt-3 text-xs text-neutral-600">
                Kiểm tra các vùng nhỏ chưa hoàn tất. Kết quả có thể còn thiếu ký hiệu.
              </p>
            )}

            {previewImage && scanResult.detected && scanResult.detection && scanResult.codeItem?.id !== 'mobius-00' && (
              <div key={selectedScanIndex}>
                <RecycleOcrCheck
                  image={previewImage}
                  box={scanResult.detection}
                  coordinateSize={coordinateSize}
                  predicted={scanResult.codeItem}
                  confirmedCodeId={confirmedCodeId}
                  onUseSuggestion={(id) => {
                    setConfirmedCodeIds((previous) =>
                      previous.map((codeId, index) => index === selectedScanIndex ? id : codeId));
                    setAllowTrainingSave(false);
                    setAllowRoboflowUpload(false);
                    setTrainingSaveState('idle');
                    setTrainingSaveMessage('');
                  }}
                />
              </div>
            )}
            {scanResults.length > 1 && (
              <section className="mt-4 space-y-2" aria-label="Các ký hiệu được phát hiện">
                <p className="text-xs leading-relaxed text-neutral-600">
                  Phát hiện {scanResults.length} ký hiệu. Chọn mã đúng cho từng ký hiệu; mục chưa chọn sẽ không được lưu.
                </p>
                {scanResults.map((result, index) => {
                  const predictedLabel = result.codeItem
                    ? `${result.codeItem.number} · ${result.codeItem.code}`
                    : result.materialType
                      ? MATERIAL_CATEGORIES.find((category) => category.materialType === result.materialType)?.title || 'Nhóm vật liệu'
                      : 'Chưa xác định';
                  return (
                    <div key={`${result.rawLabel}-${index}`} className={`rounded-xl border p-3 ${selectedScanIndex === index ? 'border-emerald-500 bg-emerald-50' : 'border-neutral-200 bg-white'}`}>
                      <button
                        type="button"
                        onClick={() => setSelectedScanIndex(index)}
                        className="flex w-full items-center justify-between gap-3 text-left"
                        aria-pressed={selectedScanIndex === index}
                      >
                        <span className="min-w-0">
                          <span className="block text-xs font-extrabold text-neutral-900">Ký hiệu {index + 1}: {predictedLabel}</span>
                          <span className="mt-0.5 block truncate text-[10px] text-neutral-500">Nhãn AI: {result.rawLabel || 'không có'} · {(result.confidence * 100).toFixed(0)}%</span>
                        </span>
                        <span className="shrink-0 text-[10px] font-bold text-emerald-800">{selectedScanIndex === index ? 'Đang xem' : 'Chi tiết'}</span>
                      </button>
                      <select
                        aria-label={`Mã xác nhận cho ký hiệu ${index + 1}`}
                        value={confirmedCodeIds[index] || ''}
                        onChange={(event) => {
                          const value = event.target.value;
                          setConfirmedCodeIds((previous) => previous.map((codeId, codeIndex) => codeIndex === index ? value : codeId));
                          setSelectedScanIndex(index);
                          setTrainingSaveState('idle');
                          setTrainingSaveMessage('');
                        }}
                        className="mt-2 w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-xs text-neutral-900 outline-none focus:border-emerald-600"
                      >
                        <option value="">Không lưu ký hiệu này…</option>
                        {RECYCLE_CODES.map((item) => (
                          <option key={item.id} value={item.id}>{item.number} · {item.code} — {item.categoryName}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </section>
            )}

            {scanResult.detected && scanResult.codeItem ? (
              <>
                {/* Chi tiết kết quả & Biểu tượng tái chế */}
                <div className="flex flex-col items-center py-4 text-center">
                  <RecycleSymbolIcon
                    number={scanResult.codeItem.number}
                    code={scanResult.codeItem.code}
                    size={84}
                    imageUrl={scanResult.codeItem.imageUrl}
                  />
                  <h4 className="font-black text-lg text-emerald-950 mt-3">
                    Mã {scanResult.codeItem.number} - {scanResult.codeItem.code}
                  </h4>
                  <p className="text-sm font-semibold text-neutral-700 mt-0.5">
                    {scanResult.codeItem.fullName}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2 mt-2.5">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Nhãn AI: {scanResult.rawLabel}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Điểm mô hình: {(scanResult.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-500 mt-1">Điểm mô hình là mức tự tin nội bộ, chưa được hiệu chuẩn thành xác suất đúng.</p>
                </div>

                <div className="bg-[#f0fdf4] rounded-2xl p-4 border border-emerald-100 text-xs text-neutral-800 space-y-2">
                  <p className="leading-relaxed">
                    <strong className="text-emerald-950">Đặc tính:</strong> {scanResult.codeItem.description}
                  </p>
                  <div className="pt-2 border-t border-emerald-200/60">
                    <span className="font-bold text-emerald-900">Khả năng tái chế:</span>
                    <p className="mt-1 text-emerald-900 font-medium">
                      {scanResult.codeItem.recyclability} • Ứng dụng: {scanResult.codeItem.commonItems.join(', ')}.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-emerald-200/60 text-[11px] text-emerald-800 font-semibold">
                    {scanResult.notes}
                  </div>
                </div>

                <div className="mt-3 bg-sky-50 rounded-2xl p-4 border border-sky-200 text-xs text-sky-950 space-y-2">
                  <h4 className="font-extrabold text-sm flex items-center gap-2">
                    <span aria-hidden="true">♻️</span> Hướng dẫn phân loại
                  </h4>
                  {sortingGuide?.tips && <p className="leading-relaxed">{sortingGuide.tips}</p>}
                  {sortingGuide?.dos && sortingGuide.dos.length > 0 && (
                    <ul className="space-y-1.5">
                      {sortingGuide.dos.slice(0, 2).map((tip, index) => (
                        <li key={`do-${index}`} className="flex gap-2"><span className="font-bold">•</span><span>{tip}</span></li>
                      ))}
                    </ul>
                  )}
                  {sortingGuide?.donts && sortingGuide.donts.length > 0 && (
                    <div className="pt-2 border-t border-sky-200">
                      <p className="font-bold mb-1">Lưu ý</p>
                      <ul className="space-y-1.5">
                        {sortingGuide.donts.slice(0, 2).map((tip, index) => (
                          <li key={`avoid-${index}`} className="flex gap-2"><span className="font-bold">•</span><span>{tip}</span></li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p className="pt-2 border-t border-sky-200 text-[10px] leading-relaxed text-sky-800">
                    Quy định thu gom khác nhau theo địa phương. Mã vật liệu không đảm bảo món đồ được nhận tái chế tại mọi nơi.
                  </p>
                </div>
              </>
            ) : scanResult.matchLevel === 'material' && scanResult.materialType ? (
              <>
                <div className="my-4 rounded-2xl border border-sky-200 bg-sky-50 p-5 text-center">
                  <Layers className="w-10 h-10 text-sky-700 mx-auto mb-2" />
                  <h4 className="font-extrabold text-sky-950">Đã gợi ý nhóm vật liệu</h4>
                  <p className="mt-1 text-sm font-bold text-sky-900">
                    {sortingGuide?.title || scanResult.materialType}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-sky-900">
                    Mô hình chưa xác nhận được mã tái chế cụ thể. Hãy đọc ký hiệu in trên món đồ và chọn đúng mã bên dưới trước khi lưu.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-white text-sky-900 border border-sky-200">
                      Nhãn AI: {scanResult.rawLabel}
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-white text-sky-900 border border-sky-200">
                      Điểm mô hình: {(scanResult.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-[10px] text-sky-800 mt-2">Điểm mô hình là mức tự tin nội bộ, chưa được hiệu chuẩn thành xác suất đúng.</p>
                </div>
                {sortingGuide && (
                  <div className="bg-sky-50 rounded-2xl p-4 border border-sky-200 text-xs text-sky-950 space-y-2">
                    <h4 className="font-extrabold text-sm flex items-center gap-2">
                      <span aria-hidden="true">♻️</span> Hướng dẫn phân loại theo nhóm vật liệu
                    </h4>
                    {sortingGuide.tips && <p className="leading-relaxed">{sortingGuide.tips}</p>}
                    {sortingGuide.dos.length > 0 && (
                      <ul className="space-y-1.5">
                        {sortingGuide.dos.slice(0, 2).map((tip, index) => (
                          <li key={`family-do-${index}`} className="flex gap-2"><span className="font-bold">•</span><span>{tip}</span></li>
                        ))}
                      </ul>
                    )}
                    {sortingGuide.donts.length > 0 && (
                      <div className="pt-2 border-t border-sky-200">
                        <p className="font-bold mb-1">Lưu ý</p>
                        <ul className="space-y-1.5">
                          {sortingGuide.donts.slice(0, 2).map((tip, index) => (
                            <li key={`family-dont-${index}`} className="flex gap-2"><span className="font-bold">•</span><span>{tip}</span></li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="my-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
                <AlertCircle className="w-9 h-9 text-amber-700 mx-auto mb-2" />
                <h4 className="font-extrabold text-amber-950">{scanResult.matchLevel === 'label' ? 'Đã đọc nhãn, cần xác minh vật liệu' : 'Chưa nhận diện được ký hiệu'}</h4>
                <p className="text-xs text-amber-900 mt-2 leading-relaxed">{scanResult.notes}</p>
                {scanResult.rawLabel && (
                  <p className="text-[11px] text-amber-800 mt-2">Nhãn mô hình trả về: {scanResult.rawLabel}</p>
                )}
                {scanResult.confidence > 0 && (
                  <p className="text-[11px] text-amber-800 mt-1">Điểm mô hình: {(scanResult.confidence * 100).toFixed(0)}% (tham khảo)</p>
                )}
              </div>
            )}

            {scanResults.length > 1 && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[11px] leading-relaxed text-amber-950">
                Ảnh có nhiều ký hiệu nên chưa thể lưu làm mẫu huấn luyện một mã duy nhất. Hãy dùng ảnh cận cảnh chỉ có một ký hiệu để góp dữ liệu học.
              </div>
            )}
            {scanResults.length === 1 && (
            <section className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4" aria-labelledby="scan-learning-title">
              <h4 id="scan-learning-title" className="text-sm font-extrabold text-emerald-950">Giúp cải thiện nhận diện</h4>
              <p className="mt-1 text-[11px] leading-relaxed text-emerald-900">
                Hãy chọn mã đúng theo ký hiệu thật. Việc lưu ảnh và việc chia sẻ ảnh lên Roboflow có hai lựa chọn đồng ý riêng.
              </p>
              <label htmlFor="confirmed-recycle-code" className="mt-3 block text-[11px] font-bold text-emerald-950">Mã bạn xác nhận</label>
              <select
                id="confirmed-recycle-code"
                value={confirmedCodeId}
                onChange={(event) => {
                  setConfirmedCodeIds((previous) => previous.map((codeId, index) => index === selectedScanIndex ? event.target.value : codeId));
                  setAllowTrainingSave(false);
                  setAllowRoboflowUpload(false);
                  setTrainingSaveState('idle');
                  setTrainingSaveMessage('');
                }}
                className="mt-1 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-neutral-900 outline-none focus:border-emerald-600"
              >
                <option value="">Chọn mã tái chế đúng…</option>
                {RECYCLE_CODES.map((item) => (
                  <option key={item.id} value={item.id}>{item.number} · {item.code} — {item.categoryName}</option>
                ))}
              </select>
              <label className="mt-3 flex cursor-pointer items-start gap-2 text-[10px] leading-relaxed text-emerald-950">
                <input
                  type="checkbox"
                  checked={allowTrainingSave}
                  onChange={(event) => setAllowTrainingSave(event.target.checked)}
                  className="mt-0.5 accent-emerald-700"
                />
                <span>Tôi đồng ý lưu ảnh này cùng mã đã xác nhận vào hàng chờ duyệt trên máy chủ ứng dụng.</span>
              </label>
              <label className="mt-2 flex cursor-pointer items-start gap-2 text-[10px] leading-relaxed text-emerald-950">
                <input
                  type="checkbox"
                  checked={allowRoboflowUpload}
                  onChange={(event) => setAllowRoboflowUpload(event.target.checked)}
                  className="mt-0.5 accent-violet-700"
                />
                <span>Nếu mẫu được quản trị viên duyệt, tôi đồng ý cho tải ảnh và mã đã xác nhận lên dự án Roboflow của ứng dụng để hoàn thiện dữ liệu. Việc này không tự huấn luyện mô hình.</span>
              </label>
              <p className="mt-2 text-[10px] leading-relaxed text-emerald-800">Trước khi lưu, hãy chỉ chụp ký hiệu và tránh để lộ khuôn mặt, giấy tờ hoặc thông tin riêng tư trong ảnh.</p>
              <button
                type="button"
                onClick={() => void handleSaveTrainingSample()}
                disabled={!allowTrainingSave || !confirmedCodeId || (!previewImage && !scanResult.imageUrl) || trainingSaveState === 'saving' || trainingSaveState === 'saved'}
                className="mt-3 w-full rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500 disabled:shadow-none"
              >
                {trainingSaveState === 'saving' ? 'Đang lưu mẫu…' : trainingSaveState === 'saved' ? 'Đã lưu mẫu chờ duyệt' : 'Lưu mẫu nhận diện'}
              </button>
              {trainingSaveMessage && (
                <p className={`mt-2 text-[10px] font-semibold ${trainingSaveState === 'error' ? 'text-rose-700' : 'text-emerald-800'}`} role="status">
                  {trainingSaveMessage}
                </p>
              )}
            </section>
            )}

            {/* Hành động */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setPreviewImage(null);
                  setScanResults([]);
                  setConfirmedCodeIds([]);
                  setSelectedScanIndex(0);
                  setErrorMessage('');
                }}
                className="py-3 px-4 rounded-xl border border-neutral-300 font-bold text-xs text-neutral-700 hover:bg-neutral-50 active:scale-95 transition"
              >
                Quét lại
              </button>
              <button
                type="button"
                onClick={handleConfirmResult}
                disabled={confirmedCodeCount === 0}
                className="py-3 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-md active:scale-95 transition disabled:bg-neutral-300 disabled:text-neutral-500 disabled:shadow-none disabled:cursor-not-allowed"
              >
                {confirmedCodeCount ? `Lưu ${confirmedCodeCount} mã đã chọn` : 'Chọn mã để lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
