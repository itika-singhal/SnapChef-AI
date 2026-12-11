export interface ProcessedImage {
  base64: string;
  mimeType: string;
  previewDataUrl: string;
}

function resizeCanvasImage(
  img: HTMLImageElement,
  maxDimension: number,
  quality: number
): string {
  const canvas = document.createElement('canvas');
  let { width, height } = img;

  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image canvas context.');
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

function loadImageFromSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image.'));
    img.src = src;
  });
}

export async function processImageFile(file: File): Promise<ProcessedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromSrc(objectUrl);
    const aiDataUrl = resizeCanvasImage(img, 1024, 0.8);
    const thumbDataUrl = resizeCanvasImage(img, 420, 0.72);
    const base64 = aiDataUrl.split(',')[1] ?? '';

    return {
      base64,
      mimeType: 'image/jpeg',
      previewDataUrl: thumbDataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function processImageUrl(url: string): Promise<ProcessedImage> {
  const img = await loadImageFromSrc(url);
  const aiDataUrl = resizeCanvasImage(img, 1024, 0.82);
  const thumbDataUrl = resizeCanvasImage(img, 420, 0.75);
  const base64 = aiDataUrl.split(',')[1] ?? '';

  return {
    base64,
    mimeType: 'image/jpeg',
    previewDataUrl: thumbDataUrl,
  };
}
