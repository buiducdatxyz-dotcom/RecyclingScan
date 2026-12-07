export interface TrainingSampleInput {
  image: string;
  correctedCodeId: string;
  predictedCodeId: string | null;
  rawLabel: string;
  confidence: number;
  roboflowUploadConsent: boolean;
}

/** Store a user-approved correction locally for later review; this never calls Roboflow. */
export async function saveTrainingSample(input: TrainingSampleInput): Promise<{ id: string }> {
  const response = await fetch('/api/training-samples', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...input, consented: true })
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof body?.error === 'string' ? body.error : 'Không lưu được mẫu quét.');
  }
  return body as { id: string };
}

/** Downscale and re-encode a local scan before saving, which also strips camera EXIF metadata. */
export function prepareTrainingImage(source: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const maxDimension = 1600;
      const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Trình duyệt không thể xử lý ảnh để lưu.'));
        return;
      }
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    image.onerror = () => reject(new Error('Không đọc được ảnh quét để lưu mẫu.'));
    image.src = source;
  });
}
