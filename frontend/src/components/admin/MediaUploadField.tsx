import React, { useRef, useState } from 'react';
import { FileText, FolderOpen, Trash2, Upload, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { MediaAsset, MediaCategory } from '../../types/portfolio';
import { ImageCropperModal } from './ImageCropperModal';

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
  category: MediaCategory;
  accept?: string;
  enableCrop?: boolean;
  cropAspectRatio?: number;
}

export function MediaUploadField({
  label,
  value,
  onChange,
  category,
  accept = 'image/*,.pdf',
  enableCrop = false,
  cropAspectRatio = 1,
}: Props) {
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaAsset[]>([]);

  const performUpload = async (file: File) => {
    setUploading(true);
    setProgress(0);
    try {
      const res = await adminApi.uploadMedia(file, category, label, (pct) => {
        setProgress(pct);
      });
      onChange(res.asset.public_url);
      showToast('File uploaded successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (enableCrop && file.type.startsWith('image/')) {
      setCropFile(file);
      return;
    }
    void performUpload(file);
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    try {
      const res = await adminApi.getMedia();
      setLibraryItems(res.media);
    } catch {
      showToast('Failed to load media library.', 'error');
    }
  };

  const isPdf = value.toLowerCase().endsWith('.pdf');
  const isVideo = /\.(mp4|webm|mov)$/i.test(value);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-mono uppercase tracking-wider text-slate-300">
        {label}
      </label>

      <div className="rounded-xl bg-obsidian/60 border border-white/10 p-3 space-y-3">
        {value && (
          <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-white/5 border border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              {isPdf ? (
                <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-300 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
              ) : isVideo ? (
                <div className="w-10 h-10 rounded-lg bg-violet-500/15 text-violet-300 flex items-center justify-center shrink-0 font-mono text-[10px]">
                  VIDEO
                </div>
              ) : (
                <img
                  src={value}
                  alt={label}
                  className="w-12 h-12 rounded-lg object-cover border border-white/10 shrink-0"
                />
              )}
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-electric-cyan truncate hover:underline"
              >
                {value}
              </a>
            </div>
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 shrink-0"
              title="Clear URL"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-electric-blue/20 border border-electric-blue/35 text-xs font-semibold text-cyan-100 hover:bg-electric-blue/30 disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? `Uploading ${progress}%` : 'Upload File'}</span>
          </button>

          <button
            type="button"
            onClick={openLibrary}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            <FolderOpen className="w-3.5 h-3.5 text-electric-cyan" />
            <span>Choose from Library</span>
          </button>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste external / uploaded URL..."
            className="flex-1 min-w-[180px] px-3 py-2 rounded-lg bg-charcoal border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-electric-cyan"
          />
        </div>

        {uploading && (
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-electric-blue to-electric-cyan transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      <ImageCropperModal
        file={cropFile}
        aspectRatio={cropAspectRatio}
        onCancel={() => setCropFile(null)}
        onCropComplete={(cropped) => {
          setCropFile(null);
          void performUpload(cropped);
        }}
        onUploadOriginal={(original) => {
          setCropFile(null);
          void performUpload(original);
        }}
      />

      {libraryOpen && (
        <div
          className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLibraryOpen(false)}
        >
          <div
            className="bg-charcoal border border-white/15 rounded-2xl max-w-3xl w-full max-h-[82vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <h4 className="font-display font-bold text-white text-sm">
                Select from Media Library
              </h4>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto grid sm:grid-cols-3 gap-3">
              {libraryItems.length === 0 ? (
                <p className="col-span-3 text-center text-sm text-slate-400 py-8">
                  No uploaded assets in Media Library yet.
                </p>
              ) : (
                libraryItems.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onChange(asset.public_url);
                      setLibraryOpen(false);
                    }}
                    className="rounded-xl bg-obsidian border border-white/10 hover:border-electric-cyan p-2.5 text-left space-y-2 transition-colors"
                  >
                    {asset.mime_type.startsWith('image/') ? (
                      <img
                        src={asset.public_url}
                        alt={asset.original_name}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-24 rounded-lg bg-white/5 flex items-center justify-center text-xs font-mono text-electric-cyan">
                        {asset.mime_type.split('/')[1]?.toUpperCase() || 'FILE'}
                      </div>
                    )}
                    <p className="text-xs text-slate-200 truncate">
                      {asset.original_name}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
