import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, Check, Clock3, Eye, Image as ImageIcon, LoaderCircle, RefreshCw, ShieldCheck, Trash2, UploadCloud, X } from 'lucide-react';
import { RECYCLE_CODES } from '../data/recycleData';

type SampleStatus = 'pending_review' | 'approved' | 'rejected' | 'uploading' | 'uploaded';
type Sample = {
  id: string;
  filename: string;
  correctedCodeId: string;
  predictedCodeId: string | null;
  roboflowUploadConsent?: boolean;
  rawLabel: string;
  confidence: number;
  status: SampleStatus;
  createdAt: string;
  reviewedAt?: string;
  reviewNote?: string;
  uploadedAt?: string;
  roboflowImageId?: string | null;
  uploadNote?: string;
  uploadError?: string;
};
type QueueFilter = 'pending_review' | 'approved' | 'uploaded' | 'rejected' | 'all';

const FILTERS: Array<{ id: QueueFilter; label: string }> = [
  { id: 'pending_review', label: 'Chờ duyệt' },
  { id: 'approved', label: 'Đã duyệt' },
  { id: 'uploaded', label: 'Đã tải' },
  { id: 'rejected', label: 'Từ chối' },
  { id: 'all', label: 'Tất cả' }
];

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Không rõ thời gian' : date.toLocaleString('vi-VN');
}

async function readJsonResponse(response: Response) {
  const contentType = response.headers.get('content-type')?.toLowerCase() || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      `Máy chủ trả về trang HTML thay vì JSON (HTTP ${response.status}). Có thể backend chưa được cập nhật hoặc bạn đang chạy máy chủ tĩnh. Hãy khởi động lại bằng npm run dev; nếu chạy bản dist, hãy build lại rồi chạy npm start.`
    );
  }
  return response.json();
}

async function responseError(response: Response) {
  const body = await readJsonResponse(response).catch((cause) => {
    if (cause instanceof Error) return { error: cause.message };
    return {};
  });
  return typeof body?.error === 'string' ? body.error : `Máy chủ trả về lỗi ${response.status}.`;
}

export const ScanSampleReviewPanel = () => {
  const [token, setToken] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [filter, setFilter] = useState<QueueFilter>('pending_review');
  const [uploadConfigured, setUploadConfigured] = useState(false);
  const [uploadProject, setUploadProject] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<{ id: string; url: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Sample | null>(null);

  useEffect(() => () => {
    if (preview?.url) URL.revokeObjectURL(preview.url);
  }, [preview?.url]);

  const counts = useMemo(() => ({
    pending_review: samples.filter((sample) => sample.status === 'pending_review').length,
    approved: samples.filter((sample) => sample.status === 'approved').length,
    uploaded: samples.filter((sample) => sample.status === 'uploaded').length,
    rejected: samples.filter((sample) => sample.status === 'rejected').length
  }), [samples]);

  const visibleSamples = useMemo(
    () => filter === 'all' ? samples : samples.filter((sample) => sample.status === filter),
    [filter, samples]
  );

  const loadQueue = async (credential: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/training-samples', {
        headers: { Authorization: `Bearer ${credential}` }
      });
      if (!response.ok) throw new Error(await responseError(response));
      const body = await readJsonResponse(response);
      setSamples(Array.isArray(body?.samples) ? body.samples : []);
      setUploadConfigured(Boolean(body?.uploadConfigured));
      setUploadProject(typeof body?.uploadProject === 'string' ? body.uploadProject : null);
      setAuthenticated(true);
    } catch (cause) {
      setAuthenticated(false);
      setError(cause instanceof Error ? cause.message : 'Không mở được hàng chờ duyệt.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (token.trim()) void loadQueue(token.trim());
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setToken('');
    setSamples([]);
    setPreview(null);
    setError('');
  };

  const handleReview = async (sample: Sample, decision: 'approved' | 'rejected') => {
    setBusyId(sample.id);
    setError('');
    try {
      const response = await fetch(`/api/admin/training-samples/${sample.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision })
      });
      if (!response.ok) throw new Error(await responseError(response));
      await loadQueue(token);
      setFilter(decision);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không cập nhật được quyết định duyệt.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpload = async (sample: Sample) => {
    setBusyId(sample.id);
    setError('');
    try {
      const response = await fetch(`/api/admin/training-samples/${sample.id}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error(await responseError(response));
      await loadQueue(token);
      setFilter('uploaded');
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Không tải được mẫu lên Roboflow.';
      await loadQueue(token);
      setError(message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (sample: Sample) => {
    setBusyId(sample.id);
    setError('');
    try {
      const response = await fetch(`/api/admin/training-samples/${sample.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error(await responseError(response));
      if (preview?.id === sample.id) setPreview(null);
      setDeleteTarget(null);
      await loadQueue(token);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không xóa được mẫu nhận diện.');
    } finally {
      setBusyId(null);
    }
  };

  const togglePreview = async (sample: Sample) => {
    if (preview?.id === sample.id) {
      setPreview(null);
      return;
    }
    setError('');
    try {
      const response = await fetch(`/api/admin/training-samples/${sample.id}/image`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error(await responseError(response));
      const url = URL.createObjectURL(await response.blob());
      setPreview({ id: sample.id, url });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không mở được ảnh mẫu.');
    }
  };

  return (
    <section className={authenticated ? 'fixed inset-0 z-[100] overflow-y-auto bg-emerald-50 p-3 sm:p-6' : 'space-y-3'} id="scan-sample-review-panel">
      <div className={`flex items-center justify-between px-1 ${authenticated ? 'mx-auto mb-3 max-w-5xl' : ''}`}>
        <div className="flex items-center gap-1.5">
          {authenticated ? <ShieldCheck className="h-5 w-5 text-violet-700" /> : <span className="h-2 w-2 rounded-full bg-violet-600" />}
          <h2 className={`${authenticated ? 'text-base' : 'text-xs'} font-bold uppercase tracking-wider text-emerald-900`}>{authenticated ? 'Trung tâm quản trị' : 'Duyệt mẫu nhận diện'}</h2>
        </div>
        {authenticated && (
          <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-neutral-700 hover:bg-emerald-100">
            <ArrowLeft className="h-4 w-4" /> Quay lại cài đặt
          </button>
        )}
      </div>

      <div className={`${authenticated ? 'mx-auto max-w-5xl rounded-3xl border border-emerald-100 bg-white p-4 shadow-xl sm:p-6' : 'overflow-hidden rounded-2xl border border-violet-100 bg-white p-4 shadow-[0_2px_10px_rgba(22,101,52,0.06)]'}`}>
        {!authenticated ? (
          <form onSubmit={handleLogin} className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700"><ShieldCheck className="h-5 w-5" /></span>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">Khu vực quản trị</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">Nhập mã quản trị đã cấu hình trên máy chủ để xem ảnh, duyệt hoặc từ chối mẫu.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                autoComplete="current-password"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="Mã quản trị"
                aria-label="Mã quản trị hàng chờ nhận diện"
                className="min-w-0 flex-1 rounded-xl border border-neutral-200 px-3 py-2 text-xs outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
              <button type="submit" disabled={!token.trim() || loading} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                {loading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                Vào trang quản trị
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-lg font-extrabold text-neutral-900">Tác vụ quản trị mẫu quét</p>
                <p className="mt-0.5 text-xs text-neutral-500">Quản lý hàng chờ, kiểm tra ảnh, duyệt và dọn mẫu không chính xác.</p>
              </div>
              <button type="button" onClick={() => void loadQueue(token)} disabled={loading} aria-label="Làm mới hàng chờ" className="rounded-xl border border-neutral-200 p-2.5 text-neutral-600 hover:bg-neutral-50 disabled:opacity-50">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([
                ['pending_review', 'Chờ duyệt', 'bg-amber-50 text-amber-900 border-amber-200'],
                ['approved', 'Đã duyệt', 'bg-emerald-50 text-emerald-900 border-emerald-200'],
                ['uploaded', 'Đã tải Roboflow', 'bg-violet-50 text-violet-900 border-violet-200'],
                ['rejected', 'Đã từ chối', 'bg-rose-50 text-rose-900 border-rose-200']
              ] as const).map(([id, label, style]) => (
                <button key={id} type="button" onClick={() => setFilter(id)} className={`rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 ${style}`}>
                  <span className="block text-2xl font-black">{counts[id]}</span>
                  <span className="text-[10px] font-bold sm:text-xs">{label}</span>
                </button>
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <button type="button" onClick={() => setFilter('pending_review')} className="rounded-2xl border border-neutral-200 p-3 text-left hover:border-violet-300 hover:bg-violet-50">
                <span className="block text-xs font-extrabold text-neutral-900">Kiểm tra và duyệt mẫu</span>
                <span className="mt-1 block text-[10px] leading-relaxed text-neutral-500">Mở ảnh, xác nhận mã đúng hoặc từ chối mẫu sai.</span>
              </button>
              <button type="button" onClick={() => setFilter('approved')} className="rounded-2xl border border-neutral-200 p-3 text-left hover:border-violet-300 hover:bg-violet-50">
                <span className="block text-xs font-extrabold text-neutral-900">Tải mẫu đã duyệt</span>
                <span className="mt-1 block text-[10px] leading-relaxed text-neutral-500">Chỉ gửi ảnh đã có sự đồng ý của người dùng.</span>
              </button>
              <button type="button" onClick={() => setFilter('all')} className="rounded-2xl border border-neutral-200 p-3 text-left hover:border-rose-300 hover:bg-rose-50">
                <span className="block text-xs font-extrabold text-neutral-900">Dọn mẫu sai hoặc không cần thiết</span>
                <span className="mt-1 block text-[10px] leading-relaxed text-neutral-500">Xóa bản lưu cục bộ; bản đã tải lên Roboflow vẫn ở đó.</span>
              </button>
            </div>

            <p className="text-[10px] text-neutral-500">Tổng cộng {samples.length} mẫu · ảnh chỉ tải về máy khi bạn chọn “Xem ảnh”</p>

            <div className={`rounded-xl border px-3 py-2.5 text-[10px] leading-relaxed ${uploadConfigured ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
              <p className="font-bold">{uploadConfigured ? `Đích upload: ${uploadProject}` : 'Chưa cấu hình đích upload Roboflow'}</p>
              {!uploadConfigured && <p className="mt-0.5">Cấu hình ROBOFLOW_DATASET_WORKSPACE và ROBOFLOW_DATASET_PROJECT trong .env, rồi khởi động lại máy chủ. Khóa Roboflow cần quyền tải ảnh lên project.</p>}
              <p className="mt-0.5">Mẫu được tải lên dưới dạng ảnh chờ gán vùng/mặt nạ segmentation. Người duyệt vẫn cần kiểm tra nhãn và chú giải vùng trong Roboflow trước khi huấn luyện.</p>
            </div>

            <div className="flex gap-1 overflow-x-auto pb-1">
              {FILTERS.map((item) => {
                const count = item.id === 'all' ? samples.length : counts[item.id];
                return (
                  <button key={item.id} type="button" onClick={() => setFilter(item.id)} className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${filter === item.id ? 'border-violet-700 bg-violet-700 text-white' : 'border-neutral-200 bg-white text-neutral-600'}`}>
                    {item.label} ({count})
                  </button>
                );
              })}
            </div>

            {error && <p role="alert" className="flex items-start gap-1.5 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-[11px] text-rose-800"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{error}</p>}

            {visibleSamples.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-200 py-8 text-center text-xs text-neutral-500">
                <Clock3 className="mx-auto mb-2 h-5 w-5 text-neutral-400" />Không có mẫu trong mục này.
              </div>
            ) : (
              <div className="max-h-[560px] space-y-2 overflow-y-auto pr-1">
                {visibleSamples.map((sample) => {
                  const code = RECYCLE_CODES.find((item) => item.id === sample.correctedCodeId);
                  const busy = busyId === sample.id;
                  const statusLabel = sample.status === 'pending_review' ? 'Chờ duyệt' : sample.status === 'approved' ? 'Đã duyệt' : sample.status === 'rejected' ? 'Đã từ chối' : sample.status === 'uploading' ? 'Đang tải' : 'Đã tải lên';
                  const statusStyle = sample.status === 'pending_review' ? 'bg-amber-100 text-amber-800' : sample.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : sample.status === 'rejected' ? 'bg-rose-100 text-rose-800' : sample.status === 'uploading' ? 'bg-sky-100 text-sky-800' : 'bg-violet-100 text-violet-800';
                  return (
                    <article key={sample.id} className="rounded-xl border border-neutral-200 bg-white p-3">
                      <div className="flex items-start gap-2.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ImageIcon className="h-5 w-5" /></div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-extrabold text-neutral-900">{code ? `${code.number} · ${code.code}` : sample.correctedCodeId}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${statusStyle}`}>{statusLabel}</span>
                          </div>
                          <p className="mt-1 truncate text-[10px] text-neutral-500">{code?.categoryName || 'Không rõ nhóm'} · {formatDate(sample.createdAt)}</p>
                          <p className="mt-0.5 text-[10px] text-neutral-500">AI: {sample.rawLabel || 'không có nhãn'} · độ tin cậy {Math.round(sample.confidence * 100)}%</p>
                        </div>
                      </div>

                      {preview?.id === sample.id && (
                        <img src={preview.url} alt={`Ảnh mẫu ${code?.number || sample.correctedCodeId}`} className="mt-3 max-h-64 w-full rounded-xl bg-neutral-100 object-contain" />
                      )}
                      {sample.uploadError && <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5 text-[10px] text-rose-700">Lỗi tải lên: {sample.uploadError}</p>}
                      {sample.uploadNote && <p className="mt-2 rounded-lg bg-sky-50 px-2 py-1.5 text-[10px] text-sky-800">{sample.uploadNote}</p>}
                      {sample.status === 'approved' && sample.roboflowUploadConsent !== true && <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1.5 text-[10px] text-amber-800">Người gửi chưa đồng ý chia sẻ ảnh này lên Roboflow. Mẫu cũ cũng mặc định không có quyền tải lên.</p>}
                      {sample.status === 'uploaded' && <p className="mt-2 text-[10px] text-violet-700">Đã chuyển vào batch Roboflow; chưa được gán vùng để huấn luyện.</p>}

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => void togglePreview(sample)} className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[10px] font-bold text-neutral-700 hover:bg-neutral-50">
                          <Eye className="h-3 w-3" /> {preview?.id === sample.id ? 'Ẩn ảnh' : 'Xem ảnh'}
                        </button>
                        {sample.status === 'pending_review' && (
                          <>
                            <button type="button" onClick={() => void handleReview(sample, 'approved')} disabled={busy} className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[10px] font-bold text-white disabled:opacity-50">
                              {busy ? <LoaderCircle className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />} Duyệt
                            </button>
                            <button type="button" onClick={() => void handleReview(sample, 'rejected')} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[10px] font-bold text-rose-700 disabled:opacity-50">
                              <X className="h-3 w-3" /> Từ chối
                            </button>
                          </>
                        )}
                        {sample.status === 'approved' && (
                          <button type="button" onClick={() => void handleUpload(sample)} disabled={!uploadConfigured || sample.roboflowUploadConsent !== true || busy} className="inline-flex items-center gap-1 rounded-lg bg-violet-700 px-2.5 py-1.5 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
                            {busy ? <LoaderCircle className="h-3 w-3 animate-spin" /> : <UploadCloud className="h-3 w-3" />} Tải mẫu đã duyệt lên Roboflow
                          </button>
                        )}
                        {sample.status === 'uploading' && <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-[10px] font-bold text-sky-700"><LoaderCircle className="h-3 w-3 animate-spin" /> Đang gửi ảnh</span>}
                        <button type="button" onClick={() => setDeleteTarget(sample)} disabled={busy || sample.status === 'uploading'} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50">
                          <Trash2 className="h-3 w-3" /> Xóa mẫu
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {error && !authenticated && <p role="alert" className="mt-3 flex items-start gap-1.5 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-[11px] text-rose-800"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{error}</p>}
        {!authenticated && !error && <p className="mt-3 text-[10px] leading-relaxed text-neutral-500">Mã quản trị không được lưu trong trình duyệt; cần cấu hình <code>SCAN_REVIEW_ADMIN_TOKEN</code> trên máy chủ trước khi đăng nhập.</p>}
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-neutral-950/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && busyId !== deleteTarget.id) setDeleteTarget(null); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="delete-sample-title" className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700"><Trash2 className="h-5 w-5" /></span>
              <div>
                <h3 id="delete-sample-title" className="text-sm font-extrabold text-neutral-900">Xóa mẫu quét này?</h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">Ảnh và thông tin mẫu sẽ bị xóa khỏi máy chủ RecycleScan. Nếu mẫu đã được tải lên Roboflow, bản bên đó không bị xóa.</p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={busyId === deleteTarget.id} className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold text-neutral-700 disabled:opacity-50">Hủy</button>
              <button type="button" onClick={() => void handleDelete(deleteTarget)} disabled={busyId === deleteTarget.id} className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                {busyId === deleteTarget.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Xóa mẫu
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
