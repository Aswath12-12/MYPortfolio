import { useEffect, useRef, useState } from 'react';
import { Crop, Upload, X, ZoomIn } from 'lucide-react';

interface Props {
  file: File | null;
  aspectRatio?: number; // e.g., 1 for profile square, 16/9 for covers
  onCancel: () => void;
  onCropComplete: (croppedFile: File) => void;
  onUploadOriginal?: (originalFile: File) => void;
}

export function ImageCropperModal({
  file,
  aspectRatio = 1,
  onCancel,
  onCropComplete,
  onUploadOriginal,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  const previewWidth = 720;
  const previewHeight = Math.round(previewWidth / aspectRatio);

  useEffect(() => {
    if (!file) return;
    setImgLoaded(false);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!imgLoaded || !imgRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imgRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const baseScale = Math.max(
      canvas.width / img.width,
      canvas.height / img.height
    );
    const scale = baseScale * zoom;
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const x = (canvas.width - drawW) / 2 + offsetX * 2;
    const y = (canvas.height - drawH) / 2 + offsetY * 2;

    ctx.drawImage(img, x, y, drawW, drawH);
  }, [imgLoaded, zoom, offsetX, offsetY]);

  if (!file) return null;

  const handleSave = () => {
    if (!canvasRef.current || !imgLoaded) return;
    canvasRef.current.toBlob(
      (blob) => {
        if (!blob) return;
        const safeName = file.name.replace(/\.[^.]+$/, '') + '.png';
        const cropped = new File([blob], safeName, { type: 'image/png' });
        onCropComplete(cropped);
      },
      'image/png',
      0.95
    );
  };

  return (
    <div className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-charcoal border border-white/15 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-display font-bold">
            <Crop className="w-5 h-5 text-electric-cyan" />
            <h3>Crop &amp; Adjust Image</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex justify-center bg-obsidian rounded-xl p-4 border border-white/10">
          <canvas
            ref={canvasRef}
            width={previewWidth}
            height={previewHeight}
            className="rounded-lg border border-electric-cyan/40 max-w-full max-h-[340px] w-auto h-auto"
          />
        </div>

        <div className="space-y-3 text-xs text-slate-300">
          <label className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <ZoomIn className="w-3.5 h-3.5 text-electric-cyan" />
              Zoom ({zoom.toFixed(2)}x)
            </span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-48 accent-cyan-400"
            />
          </label>

          <label className="flex items-center justify-between gap-4">
            <span className="font-mono">Horizontal Offset</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={2}
              value={offsetX}
              onChange={(e) => setOffsetX(Number(e.target.value))}
              className="w-48 accent-cyan-400"
            />
          </label>

          <label className="flex items-center justify-between gap-4">
            <span className="font-mono">Vertical Offset</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={2}
              value={offsetY}
              onChange={(e) => setOffsetY(Number(e.target.value))}
              className="w-48 accent-cyan-400"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-white/10 text-xs sm:text-sm text-slate-300"
          >
            Cancel
          </button>
          {onUploadOriginal && (
            <button
              type="button"
              onClick={() => onUploadOriginal(file)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold text-white"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Original
            </button>
          )}
          <button
            type="button"
            disabled={!imgLoaded}
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs sm:text-sm font-semibold disabled:opacity-50"
          >
            Apply Crop &amp; Upload
          </button>
        </div>
      </div>
    </div>
  );
}
