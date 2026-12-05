import React, { useEffect, useState } from 'react';
import { Edit3, ExternalLink, Eye, Plus, Save, Star, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { Project, PublishStatus } from '../../types/portfolio';
import { MediaUploadField } from './MediaUploadField';
import { TagListInput } from './TagListInput';
import { ConfirmDialog } from './ConfirmDialog';

const EMPTY_PROJECT: Partial<Project> = {
  title: '',
  slug: '',
  tagline: '',
  category: 'Full-Stack Web Application',
  organization: '',
  role: 'Developer',
  status: 'In Progress',
  expected_launch: '',
  description: '',
  problem_statement: '',
  vision: '',
  objectives: [],
  architecture: '',
  future_scope: '',
  features: [],
  tech_stack: [],
  github_url: '',
  live_demo_url: '',
  docs_url: '',
  video_url: '',
  cover_image_url: '',
  is_featured: false,
  display_order: 0,
  publish_status: 'draft',
};

export function AdminProjectsPanel() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [editing, setEditing] = useState<Partial<Project> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [newScreenshotUrl, setNewScreenshotUrl] = useState('');
  const [newScreenshotCaption, setNewScreenshotCaption] = useState('');

  const load = async () => {
    try {
      const res = await adminApi.getProjects();
      setProjects(res.projects);
    } catch {
      showToast('Failed to load projects.', 'error');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.id) {
        const res = await adminApi.updateProject(editing.id, editing);
        setProjects((prev) =>
          prev.map((p) => (p.id === editing.id ? res.project : p))
        );
        setEditing(res.project);
        showToast('Project updated.', 'success');
      } else {
        const res = await adminApi.createProject(editing);
        setProjects((prev) => [...prev, res.project]);
        setEditing(res.project);
        showToast('Project created.', 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (id: number, status: PublishStatus) => {
    try {
      const res = await adminApi.updateProjectStatus(id, status);
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...res.project } : p))
      );
      showToast(`Project status changed to ${status}.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteProject(deleteId);
      setProjects((prev) => prev.filter((p) => p.id !== deleteId));
      if (editing?.id === deleteId) setEditing(null);
      setDeleteId(null);
      showToast('Project deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const addScreenshot = async () => {
    if (!editing?.id || !newScreenshotUrl.trim()) return;
    try {
      const res = await adminApi.addProjectImage(editing.id, {
        image_url: newScreenshotUrl.trim(),
        caption: newScreenshotCaption.trim(),
        display_order: (editing.images?.length || 0) + 1,
      });
      const updatedImages = [...(editing.images || []), res.image];
      setEditing({ ...editing, images: updatedImages });
      setProjects((prev) =>
        prev.map((p) =>
          p.id === editing.id ? { ...p, images: updatedImages } : p
        )
      );
      setNewScreenshotUrl('');
      setNewScreenshotCaption('');
      showToast('Screenshot attached.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to attach image', 'error');
    }
  };

  const removeScreenshot = async (imageId: number) => {
    if (!editing?.id) return;
    try {
      await adminApi.deleteProjectImage(editing.id, imageId);
      const updatedImages = (editing.images || []).filter((i) => i.id !== imageId);
      setEditing({ ...editing, images: updatedImages });
      setProjects((prev) =>
        prev.map((p) =>
          p.id === editing.id ? { ...p, images: updatedImages } : p
        )
      );
      showToast('Screenshot removed.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Remove failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Projects CMS
          </h2>
          <p className="text-sm text-slate-400">
            Add, edit, publish, draft, or archive projects with cover images, multi-screenshots, and videos.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({ ...EMPTY_PROJECT, display_order: projects.length + 1 })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold shadow-glow"
        >
          <Plus className="w-4 h-4" />
          Add New Project
        </button>
      </div>

      {/* Project List */}
      <div className="grid md:grid-cols-2 gap-4">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-electric-cyan">
                  {proj.category}
                </span>
                <div className="flex items-center gap-1.5">
                  {proj.is_featured && (
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  )}
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                      proj.publish_status === 'published'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : proj.publish_status === 'draft'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-600/30 text-slate-300'
                    }`}
                  >
                    {proj.publish_status}
                  </span>
                </div>
              </div>

              <h3 className="font-display text-lg font-bold text-white">
                {proj.title}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2">
                {proj.tagline || proj.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                {(['published', 'draft', 'archived'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => quickStatus(proj.id, st)}
                    className={`px-2 py-1 rounded text-[10px] font-mono capitalize ${
                      proj.publish_status === st
                        ? 'bg-electric-blue text-white'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {proj.publish_status === 'published' && (
                  <a
                    href={`/projects/${proj.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg text-slate-400 hover:text-electric-cyan"
                    title="View Live Page"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setEditing(proj)}
                  className="p-2 rounded-lg text-slate-300 hover:text-electric-cyan bg-white/5"
                  title="Edit Project"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(proj.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 bg-white/5"
                  title="Delete Project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/15 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="font-display text-lg font-bold text-white">
                {editing.id ? `Edit: ${editing.title}` : 'Create New Project'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="p-6 overflow-y-auto space-y-5 flex-1"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Title *</label>
                  <input
                    type="text"
                    required
                    value={editing.title || ''}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Category *</label>
                  <input
                    type="text"
                    required
                    value={editing.category || ''}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Slug (auto-generated if blank)</label>
                  <input
                    type="text"
                    value={editing.slug || ''}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Development Status</label>
                  <input
                    type="text"
                    value={editing.status || ''}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Organization</label>
                  <input
                    type="text"
                    value={editing.organization || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, organization: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Role</label>
                  <input
                    type="text"
                    value={editing.role || ''}
                    onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Expected Launch</label>
                  <input
                    type="text"
                    value={editing.expected_launch || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, expected_launch: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Publish Status</label>
                  <select
                    value={editing.publish_status || 'draft'}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        publish_status: e.target.value as PublishStatus,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft (Hidden)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono uppercase text-slate-300">Tagline</label>
                <input
                  type="text"
                  value={editing.tagline || ''}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono uppercase text-slate-300">Description *</label>
                <textarea
                  rows={4}
                  required
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Problem Statement</label>
                  <textarea
                    rows={3}
                    value={editing.problem_statement || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, problem_statement: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Project Vision</label>
                  <textarea
                    rows={3}
                    value={editing.vision || ''}
                    onChange={(e) => setEditing({ ...editing, vision: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">System Architecture</label>
                  <textarea
                    rows={3}
                    value={editing.architecture || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, architecture: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Future Scope</label>
                  <textarea
                    rows={3}
                    value={editing.future_scope || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, future_scope: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              <TagListInput
                label="Technologies"
                items={editing.tech_stack || []}
                onChange={(items) => setEditing({ ...editing, tech_stack: items })}
              />
              <TagListInput
                label="Features / Focus Areas"
                items={editing.features || []}
                onChange={(items) => setEditing({ ...editing, features: items })}
              />
              <TagListInput
                label="Objectives"
                items={editing.objectives || []}
                onChange={(items) => setEditing({ ...editing, objectives: items })}
              />

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">GitHub URL</label>
                  <input
                    type="url"
                    value={editing.github_url || ''}
                    onChange={(e) => setEditing({ ...editing, github_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Live Demo URL</label>
                  <input
                    type="url"
                    value={editing.live_demo_url || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, live_demo_url: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase text-slate-300">Docs URL</label>
                  <input
                    type="url"
                    value={editing.docs_url || ''}
                    onChange={(e) => setEditing({ ...editing, docs_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <MediaUploadField
                  label="Cover Image"
                  value={editing.cover_image_url || ''}
                  onChange={(url) => setEditing({ ...editing, cover_image_url: url })}
                  category="project"
                  accept="image/*"
                  enableCrop
                  cropAspectRatio={16 / 9}
                />
                <MediaUploadField
                  label="Video Demonstration (MP4/WebM or YouTube URL)"
                  value={editing.video_url || ''}
                  onChange={(url) => setEditing({ ...editing, video_url: url })}
                  category="video"
                  accept="video/mp4,video/webm,video/quicktime"
                />
              </div>

              {/* Screenshots Gallery (available once project is saved) */}
              {editing.id && (
                <div className="rounded-xl bg-obsidian/50 border border-white/10 p-4 space-y-3">
                  <h4 className="font-display font-semibold text-sm text-white">
                    Multiple Screenshots
                  </h4>
                  <MediaUploadField
                    label="Upload or Select Screenshot"
                    value={newScreenshotUrl}
                    onChange={setNewScreenshotUrl}
                    category="screenshot"
                    accept="image/*"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newScreenshotCaption}
                      onChange={(e) => setNewScreenshotCaption(e.target.value)}
                      placeholder="Optional caption..."
                      className="flex-1 px-3 py-2 rounded-lg bg-charcoal border border-white/10 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={addScreenshot}
                      className="px-4 py-2 rounded-lg bg-electric-blue text-white text-xs font-semibold"
                    >
                      Attach Screenshot
                    </button>
                  </div>

                  {(editing.images || []).length > 0 && (
                    <div className="grid sm:grid-cols-3 gap-3 pt-2">
                      {(editing.images || []).map((img) => (
                        <div
                          key={img.id}
                          className="relative rounded-lg overflow-hidden border border-white/10 bg-charcoal"
                        >
                          <img
                            src={img.image_url}
                            alt={img.caption || 'Screenshot'}
                            className="w-full h-24 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeScreenshot(img.id)}
                            className="absolute top-1.5 right-1.5 p-1 rounded bg-black/70 text-rose-400 hover:text-rose-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/10">
                <div className="flex items-center gap-5">
                  <label className="flex items-center gap-2 text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.is_featured)}
                      onChange={(e) =>
                        setEditing({ ...editing, is_featured: e.target.checked })
                      }
                      className="accent-amber-400"
                    />
                    Featured Project
                  </label>
                  <label className="flex items-center gap-2 text-xs font-mono text-slate-300">
                    Order:
                    <input
                      type="number"
                      value={editing.display_order ?? 0}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          display_order: Number(e.target.value),
                        })
                      }
                      className="w-16 px-2 py-1 rounded bg-obsidian border border-white/10 text-white"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  {editing.id && editing.publish_status === 'published' && (
                    <a
                      href={`/projects/${editing.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/10 text-xs text-electric-cyan"
                    >
                      <Eye className="w-4 h-4" />
                      Preview Live
                    </a>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save Project'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Project?"
        description="This permanently removes the project and its attached screenshots."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
