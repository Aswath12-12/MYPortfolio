import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type {
  PortfolioEvent,
  PublishStatus,
  Skill,
  SkillProficiency,
} from '../../types/portfolio';
import { MediaUploadField } from './MediaUploadField';
import { TagListInput } from './TagListInput';
import { ConfirmDialog } from './ConfirmDialog';

// ==================================================
// SKILLS PANEL
// ==================================================
const PROFICIENCIES: SkillProficiency[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Currently Learning',
];

export function AdminSkillsPanel() {
  const { showToast } = useToast();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [form, setForm] = useState<Partial<Skill>>({
    name: '',
    category: 'Programming',
    proficiency: 'Intermediate',
    publish_status: 'published',
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .getSkills()
      .then((res) => setSkills(res.skills))
      .catch(() => showToast('Failed to load skills.', 'error'));
  }, []);

  const existingCategories = Array.from(new Set(skills.map((s) => s.category)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        const res = await adminApi.updateSkill(editingId, form);
        setSkills((prev) => prev.map((s) => (s.id === editingId ? res.skill : s)));
        setEditingId(null);
        showToast('Skill updated.', 'success');
      } else {
        const res = await adminApi.createSkill({
          ...form,
          display_order: skills.length + 1,
        });
        setSkills((prev) => [...prev, res.skill]);
        showToast('Skill added.', 'success');
      }
      setForm({
        name: '',
        category: form.category || 'Programming',
        proficiency: 'Intermediate',
        publish_status: 'published',
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const moveSkill = async (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= skills.length) return;
    const copy = [...skills];
    const temp = copy[idx];
    copy[idx] = copy[targetIdx];
    copy[targetIdx] = temp;
    const reindexed = copy.map((s, i) => ({ ...s, display_order: i + 1 }));
    setSkills(reindexed);
    try {
      await adminApi.reorderSkills(
        reindexed.map((s) => ({ id: s.id, display_order: s.display_order }))
      );
    } catch {
      showToast('Failed to save skill order.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteSkill(deleteId);
      setSkills((prev) => prev.filter((s) => s.id !== deleteId));
      setDeleteId(null);
      showToast('Skill deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Technical Skills Manager
        </h2>
        <p className="text-sm text-slate-400">
          Add skills, create custom categories, adjust honest proficiency levels, and reorder.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-2xl p-5 grid sm:grid-cols-5 gap-3 items-end"
      >
        <div className="space-y-1">
          <label className="text-[11px] font-mono uppercase text-slate-300">
            Skill Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. FastAPI"
            value={form.name || ''}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-mono uppercase text-slate-300">
            Category
          </label>
          <input
            type="text"
            required
            list="skill-categories-list"
            placeholder="e.g. Backend"
            value={form.category || ''}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
          <datalist id="skill-categories-list">
            {existingCategories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-mono uppercase text-slate-300">
            Proficiency
          </label>
          <select
            value={form.proficiency || 'Intermediate'}
            onChange={(e) =>
              setForm({ ...form, proficiency: e.target.value as SkillProficiency })
            }
            className="w-full px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          >
            {PROFICIENCIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-mono uppercase text-slate-300">
            Status
          </label>
          <select
            value={form.publish_status || 'published'}
            onChange={(e) =>
              setForm({
                ...form,
                publish_status: e.target.value as PublishStatus,
              })
            }
            className="w-full px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'Update' : 'Add'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({
                  name: '',
                  category: 'Programming',
                  proficiency: 'Intermediate',
                  publish_status: 'published',
                });
              }}
              className="px-3 py-2 rounded-xl bg-white/10 text-xs text-slate-300"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="glass-card rounded-2xl overflow-hidden divide-y divide-white/10">
        {skills.map((skill, idx) => (
          <div
            key={skill.id}
            className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-500 w-6">
                #{idx + 1}
              </span>
              <span className="font-semibold text-white">{skill.name}</span>
              <span className="px-2 py-0.5 rounded bg-white/5 text-xs text-electric-cyan font-mono">
                {skill.category}
              </span>
              <span className="px-2 py-0.5 rounded bg-electric-blue/15 text-xs text-slate-200">
                {skill.proficiency}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => moveSkill(idx, -1)}
                disabled={idx === 0}
                className="p-1.5 rounded bg-white/5 text-slate-300 disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveSkill(idx, 1)}
                disabled={idx === skills.length - 1}
                className="p-1.5 rounded bg-white/5 text-slate-300 disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(skill.id);
                  setForm(skill);
                }}
                className="p-1.5 rounded bg-white/5 text-slate-300 hover:text-electric-cyan"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(skill.id)}
                className="p-1.5 rounded bg-white/5 text-slate-400 hover:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Skill?"
        description="This skill will be removed from your portfolio."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// ==================================================
// EVENTS & HACKATHONS PANEL
// ==================================================
export function AdminEventsPanel({
  mode = 'all',
}: {
  mode?: 'all' | 'hackathons';
}) {
  const { showToast } = useToast();
  const [events, setEvents] = useState<PortfolioEvent[]>([]);
  const [editing, setEditing] = useState<Partial<PortfolioEvent> | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  useEffect(() => {
    adminApi
      .getEvents()
      .then((res) => setEvents(res.events))
      .catch(() => showToast('Failed to load events.', 'error'));
  }, []);

  const visibleEvents =
    mode === 'hackathons'
      ? events.filter((e) => e.event_type === 'hackathon')
      : events;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        const res = await adminApi.updateEvent(editing.id, editing);
        setEvents((prev) =>
          prev.map((ev) => (ev.id === editing.id ? res.event : ev))
        );
        showToast('Event updated.', 'success');
      } else {
        const res = await adminApi.createEvent(editing);
        setEvents((prev) => [...prev, res.event]);
        showToast('Event added.', 'success');
      }
      setEditing(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteEvent(deleteId);
      setEvents((prev) => prev.filter((ev) => ev.id !== deleteId));
      setDeleteId(null);
      showToast('Event deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            {mode === 'hackathons'
              ? 'Hackathons Manager'
              : 'Technical Events, Expos & Workshops'}
          </h2>
          <p className="text-sm text-slate-400">
            Manage YUKTHI 2.0, IntelliTech 2026, project expos, photographs, videos, and certificates.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              event_type: mode === 'hackathons' ? 'hackathon' : 'expo',
              role: '',
              year: '',
              event_date: '',
              location: '',
              project_name: '',
              description: '',
              highlights: [],
              showcase_items: [],
              cover_image_url: '',
              gallery_images: [],
              video_url: '',
              certificate_url: '',
              participation_details: '',
              is_featured: false,
              display_order: events.length + 1,
              publish_status: 'published',
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add {mode === 'hackathons' ? 'Hackathon' : 'Event'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {visibleEvents.map((ev) => (
          <div key={ev.id} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase text-electric-cyan">
                {ev.event_type}
              </span>
              <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[10px] uppercase">
                {ev.publish_status}
              </span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">{ev.title}</h3>
            {ev.role && <p className="text-xs text-electric-blue">{ev.role}</p>}
            <p className="text-xs text-slate-400 line-clamp-2">{ev.description}</p>
            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditing(ev)}
                className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-electric-cyan"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(ev.id)}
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
          <div className="bg-charcoal border border-white/15 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="font-display font-bold text-white">
                {editing.id ? `Edit: ${editing.title}` : 'Add Event / Hackathon'}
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
                  placeholder="Event Title *"
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <select
                  value={editing.event_type || 'expo'}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      event_type: e.target.value as PortfolioEvent['event_type'],
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                >
                  <option value="hackathon">Hackathon</option>
                  <option value="expo">Project Expo</option>
                  <option value="exhibition">Technical Exhibition</option>
                  <option value="workshop">Workshop</option>
                  <option value="other">Other</option>
                </select>
                <input
                  type="text"
                  placeholder="Role (e.g. Interactive Game Developer)"
                  value={editing.role || ''}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Year / Date"
                  value={editing.year || ''}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Project Name / Showcase"
                  value={editing.project_name || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, project_name: e.target.value })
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
              </div>

              <textarea
                rows={3}
                placeholder="Event Description"
                value={editing.description || ''}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
              />

              <TagListInput
                label="Showcased Projects / Demos"
                items={editing.showcase_items || []}
                onChange={(items) =>
                  setEditing({ ...editing, showcase_items: items })
                }
              />

              <MediaUploadField
                label="Cover Image"
                value={editing.cover_image_url || ''}
                onChange={(url) => setEditing({ ...editing, cover_image_url: url })}
                category="event"
                accept="image/*"
              />

              <div className="rounded-xl bg-obsidian/50 border border-white/10 p-4 space-y-3">
                <MediaUploadField
                  label="Add Event Gallery Photo"
                  value={newPhotoUrl}
                  onChange={setNewPhotoUrl}
                  category="event"
                  accept="image/*"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newPhotoUrl.trim()) return;
                    setEditing({
                      ...editing,
                      gallery_images: [
                        ...(editing.gallery_images || []),
                        newPhotoUrl.trim(),
                      ],
                    });
                    setNewPhotoUrl('');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-electric-blue text-white text-xs font-semibold"
                >
                  Append Photo to Gallery
                </button>
                {(editing.gallery_images || []).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {(editing.gallery_images || []).map((url, idx) => (
                      <div key={idx} className="relative">
                        <img
                          src={url}
                          alt="Gallery"
                          className="w-20 h-16 object-cover rounded-lg border border-white/10"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              gallery_images: (editing.gallery_images || []).filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          className="absolute -top-1 -right-1 bg-rose-600 text-white rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <MediaUploadField
                  label="Event Certificate"
                  value={editing.certificate_url || ''}
                  onChange={(url) =>
                    setEditing({ ...editing, certificate_url: url })
                  }
                  category="certificate"
                />
                <MediaUploadField
                  label="Video Demonstration"
                  value={editing.video_url || ''}
                  onChange={(url) => setEditing({ ...editing, video_url: url })}
                  category="video"
                  accept="video/mp4,video/webm,video/quicktime"
                />
              </div>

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
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Event?"
        description="This event will be permanently removed."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
