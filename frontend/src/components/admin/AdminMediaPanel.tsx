import React, { useEffect, useRef, useState } from 'react';
import { Copy, FileText, Trash2, Upload, UserCheck, Video } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { MediaAsset, MediaCategory } from '../../types/portfolio';
import { ConfirmDialog } from './ConfirmDialog';

const CATEGORIES: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All Media' },
  { value: 'profile', label: 'Profile Photos' },
  { value: 'project', label: 'Project Covers' },
  { value: 'screenshot', label: 'Screenshots' },
  { value: 'certificate', label: 'Certificates' },
  { value: 'event', label: 'Event Photos' },
  { value: 'internship', label: 'Internship Photos' },
  { value: 'game_art', label: 'Game Concept Art' },
  { value: 'video', label: 'Videos' },
  { value: 'resume', label: 'Resume PDFs' },
  { value: 'other', label: 'Other' },
];

export function AdminMediaPanel() {
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [filterCat, setFilterCat] = useState('all');
  const [uploadCat, setUploadCat] = useState<MediaCategory>('project');
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const load = async (cat = filterCat) => {
    try {
      const res = await adminApi.getMedia(cat);
      setAssets(res.media);
    } catch {
      showToast('Failed to load media library.', 'error');
    }
  };

  useEffect(() => {
    void load(filterCat);
  }, [filterCat]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    try {
      for (const file of files) {
        await adminApi.uploadMedia(file, uploadCat, altText || file.name, setProgress);
      }
      setAltText('');
      showToast(`Uploaded ${files.length} file(s) to Media Library.`, 'success');
      await load(filterCat);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteMedia(deleteId);
      setAssets((prev) => prev.filter((a) => a.id !== deleteId));
      setDeleteId(null);
      showToast('Media asset deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard?.writeText(url);
    showToast('Asset URL copied to clipboard.', 'info');
  };

  const setAsProfilePhoto = async (url: string) => {
    try {
      await adminApi.updateProfileMedia({ profile_image_url: url });
      showToast('Profile photo updated and live on your portfolio!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile photo', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Media Library</h2>
        <p className="text-sm text-slate-400">
          Central upload hub for photos, screenshots, certificates, game art, videos, and resume PDFs.
        </p>
      </div>

      {/* Upload Box */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value as MediaCategory)}
            className="px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          >
            {CATEGORIES.filter((c) => c.value !== 'all').map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Optional description / alt text"
            className="px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />

          <div>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*,.pdf,video/mp4,video/webm,video/quicktime"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? `Uploading ${progress}%` : 'Upload Files'}</span>
            </button>
          </div>
        </div>

        {uploading && (
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-electric-cyan transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => setFilterCat(c.value)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
              filterCat === c.value
                ? 'bg-electric-blue text-white'
                : 'glass-card text-slate-300'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {assets.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-slate-400">
          No media assets in this category yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div className="h-40 bg-obsidian flex items-center justify-center overflow-hidden">
                {asset.mime_type.startsWith('image/') ? (
                  <img
                    src={asset.public_url}
                    alt={asset.alt_text || asset.original_name}
                    className="w-full h-full object-cover"
                  />
                ) : asset.mime_type.startsWith('video/') ? (
                  <Video className="w-10 h-10 text-violet-400" />
                ) : (
                  <FileText className="w-10 h-10 text-rose-400" />
                )}
              </div>

              <div className="p-3.5 space-y-2">
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-white/10 text-electric-cyan">
                  {asset.category}
                </span>
                <p className="text-xs font-medium text-white truncate">
                  {asset.original_name}
                </p>
                <p className="text-[11px] font-mono text-slate-400">
                  {(asset.file_size / 1024).toFixed(1)} KB • {asset.storage_provider}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-white/10 gap-2">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => copyUrl(asset.public_url)}
                      className="inline-flex items-center gap-1 text-xs text-electric-cyan hover:underline"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </button>
                    {asset.mime_type.startsWith('image/') && (
                      <button
                        type="button"
                        onClick={() => void setAsProfilePhoto(asset.public_url)}
                        className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
                        title="Use this image as your live Hero Profile Photo"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Set Profile
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteId(asset.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-400"
                    aria-label="Delete media"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Media Asset?"
        description="This permanently removes the file from storage. Any portfolio item linking to it will lose the image/document."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
