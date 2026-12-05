import React, { useEffect, useState } from 'react';
import { Edit3, Eye, Plus, Save, Star, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { Achievement, Certification, PublishStatus } from '../../types/portfolio';
import { MediaUploadField } from './MediaUploadField';
import { ConfirmDialog } from './ConfirmDialog';

// ==================================================
// ACHIEVEMENTS PANEL
// ==================================================
const EMPTY_ACH: Partial<Achievement> = {
  title: '',
  subtitle: '',
  category: 'Award',
  organization: '',
  location: '',
  recognition: '',
  innovation: '',
  course_name: '',
  completion_date: '',
  certificate_code: '',
  description: '',
  certificate_url: '',
  verification_url: '',
  is_featured: false,
  display_order: 0,
  publish_status: 'published',
};

export function AdminAchievementsPanel() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Achievement[]>([]);
  const [editing, setEditing] = useState<Partial<Achievement> | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .getAchievements()
      .then((res) => setItems(res.achievements))
      .catch(() => showToast('Failed to load achievements.', 'error'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        const res = await adminApi.updateAchievement(editing.id, editing);
        setItems((prev) =>
          prev.map((a) => (a.id === editing.id ? res.achievement : a))
        );
        showToast('Achievement updated.', 'success');
      } else {
        const res = await adminApi.createAchievement(editing);
        setItems((prev) => [...prev, res.achievement]);
        showToast('Achievement created and saved.', 'success');
      }
      setEditing(null);
      setPreviewMode(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteAchievement(deleteId);
      setItems((prev) => prev.filter((a) => a.id !== deleteId));
      setDeleteId(null);
      showToast('Achievement deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Achievements &amp; Awards
          </h2>
          <p className="text-sm text-slate-400">
            Add awards, hackathon recognitions, certificates, preview, and publish instantly.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({ ...EMPTY_ACH, display_order: items.length + 1 })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold shadow-glow"
        >
          <Plus className="w-4 h-4" />
          Add Achievement
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div key={item.id} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-electric-cyan">
                {item.category}
              </span>
              <div className="flex items-center gap-2">
                {item.is_featured && (
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                )}
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/10 text-slate-200">
                  {item.publish_status}
                </span>
              </div>
            </div>
            <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
            <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setPreviewMode(false);
                  setEditing(item);
                }}
                className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-electric-cyan"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(item.id)}
                className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-rose-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/15 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="font-display font-bold text-white">
                {editing.id ? 'Edit Achievement' : 'Add Achievement'}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs text-electric-cyan"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {previewMode ? 'Edit Form' : 'Preview Card'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="p-6 space-y-4 overflow-y-auto">
                <div className="glass-card rounded-2xl p-6 space-y-3 border-electric-cyan/40">
                  <span className="text-xs font-mono uppercase text-electric-cyan">
                    {editing.category || 'Award'}
                  </span>
                  <h4 className="font-display text-xl font-bold text-white">
                    {editing.title || 'Untitled Achievement'}
                  </h4>
                  {editing.subtitle && (
                    <p className="text-xs text-slate-400">{editing.subtitle}</p>
                  )}
                  <p className="text-sm text-slate-200">{editing.description}</p>
                  {editing.completion_date && (
                    <p className="text-xs font-mono text-slate-400">
                      Date: {editing.completion_date}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Title *"
                    value={editing.title || ''}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle"
                    value={editing.subtitle || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, subtitle: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Organization"
                    value={editing.organization || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, organization: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Category (e.g. Award, Hackathon)"
                    value={editing.category || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={editing.location || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, location: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Date (e.g. 11 September 2026)"
                    value={editing.completion_date || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, completion_date: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Certificate Code"
                    value={editing.certificate_code || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, certificate_code: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                  <input
                    type="url"
                    placeholder="Verification URL"
                    value={editing.verification_url || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, verification_url: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>

                <textarea
                  rows={3}
                  placeholder="Description"
                  value={editing.description || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />

                <MediaUploadField
                  label="Upload Certificate (Image or PDF)"
                  value={editing.certificate_url || ''}
                  onChange={(url) =>
                    setEditing({ ...editing, certificate_url: url })
                  }
                  category="certificate"
                />

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm text-slate-200">
                      <input
                        type="checkbox"
                        checked={Boolean(editing.is_featured)}
                        onChange={(e) =>
                          setEditing({ ...editing, is_featured: e.target.checked })
                        }
                        className="accent-amber-400"
                      />
                      Featured Achievement
                    </label>
                    <select
                      value={editing.publish_status || 'published'}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          publish_status: e.target.value as PublishStatus,
                        })
                      }
                      className="px-3 py-1.5 rounded-xl bg-obsidian border border-white/10 text-xs text-white"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold"
                  >
                    <Save className="w-4 h-4" />
                    Save &amp; Publish
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Achievement?"
        description="This achievement record will be permanently removed."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// ==================================================
// CERTIFICATIONS PANEL
// ==================================================
const EMPTY_CERT: Partial<Certification> = {
  title: '',
  issuing_organization: '',
  issue_date: '',
  credential_id: '',
  verification_url: '',
  category: 'Technical',
  file_url: '',
  file_type: 'image',
  description: '',
  display_order: 0,
  publish_status: 'published',
};

export function AdminCertificationsPanel() {
  const { showToast } = useToast();
  const [certs, setCerts] = useState<Certification[]>([]);
  const [editing, setEditing] = useState<Partial<Certification> | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .getCertifications()
      .then((res) => setCerts(res.certifications))
      .catch(() => showToast('Failed to load certifications.', 'error'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const inferredType = editing.file_url?.toLowerCase().endsWith('.pdf')
      ? 'pdf'
      : editing.file_type || 'image';
    const payload = { ...editing, file_type: inferredType };

    try {
      if (editing.id) {
        const res = await adminApi.updateCertification(editing.id, payload);
        setCerts((prev) =>
          prev.map((c) => (c.id === editing.id ? res.certification : c))
        );
        showToast('Certification updated.', 'success');
      } else {
        const res = await adminApi.createCertification(payload);
        setCerts((prev) => [...prev, res.certification]);
        showToast('Certification uploaded & saved.', 'success');
      }
      setEditing(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteCertification(deleteId);
      setCerts((prev) => prev.filter((c) => c.id !== deleteId));
      setDeleteId(null);
      showToast('Certification deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Certifications Gallery CMS
          </h2>
          <p className="text-sm text-slate-400">
            Upload PDF, JPG, or PNG certificates with issuing organization, date, and verification links.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({ ...EMPTY_CERT, display_order: certs.length + 1 })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold shadow-glow"
        >
          <Plus className="w-4 h-4" />
          Upload Certificate
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {certs.map((c) => (
          <div key={c.id} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-electric-cyan">{c.category}</span>
              <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[10px] uppercase">
                {c.publish_status}
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-white">{c.title}</h3>
            <p className="text-xs text-slate-400">{c.issuing_organization}</p>
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
              <span className="font-mono text-slate-400">{c.issue_date}</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing(c)}
                  className="p-1.5 rounded-lg bg-white/5 text-slate-300 hover:text-electric-cyan"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(c.id)}
                  className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/15 rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="font-display font-bold text-white">
                {editing.id ? 'Edit Certification' : 'Add Certification'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Certificate Title *"
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Issuing Organization"
                  value={editing.issuing_organization || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, issuing_organization: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Issue Date"
                  value={editing.issue_date || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, issue_date: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Credential / Code ID"
                  value={editing.credential_id || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, credential_id: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={editing.category || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="url"
                  placeholder="Verification URL"
                  value={editing.verification_url || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, verification_url: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
              </div>

              <textarea
                rows={3}
                placeholder="Description"
                value={editing.description || ''}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
              />

              <MediaUploadField
                label="Certificate File (PDF / JPG / PNG)"
                value={editing.file_url || ''}
                onChange={(url) =>
                  setEditing({
                    ...editing,
                    file_url: url,
                    file_type: url.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
                  })
                }
                category="certificate"
                accept=".pdf,image/jpeg,image/png,image/webp"
              />

              <div className="flex items-center justify-between pt-2">
                <select
                  value={editing.publish_status || 'published'}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      publish_status: e.target.value as PublishStatus,
                    })
                  }
                  className="px-3 py-1.5 rounded-xl bg-obsidian border border-white/10 text-xs text-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold"
                >
                  <Save className="w-4 h-4" />
                  Save Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Certification?"
        description="This certificate will be removed from the Certifications Gallery."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
