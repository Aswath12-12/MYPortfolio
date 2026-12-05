import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type {
  Education,
  Experience,
  Internship,
  LeadershipRole,
  PublishStatus,
} from '../../types/portfolio';
import { MediaUploadField } from './MediaUploadField';
import { TagListInput } from './TagListInput';
import { ConfirmDialog } from './ConfirmDialog';

// ==================================================
// INTERNSHIP PANEL
// ==================================================
export function AdminInternshipsPanel() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Internship[]>([]);
  const [editing, setEditing] = useState<Partial<Internship> | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .getInternships()
      .then((res) => setItems(res.internships))
      .catch(() => showToast('Failed to load internships.', 'error'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        const res = await adminApi.updateInternship(editing.id, editing);
        setItems((prev) =>
          prev.map((i) => (i.id === editing.id ? res.internship : i))
        );
        showToast('Internship updated.', 'success');
      } else {
        const res = await adminApi.createInternship(editing);
        setItems((prev) => [...prev, res.internship]);
        showToast('Internship added.', 'success');
      }
      setEditing(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteInternship(deleteId);
      setItems((prev) => prev.filter((i) => i.id !== deleteId));
      setDeleteId(null);
      showToast('Internship deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Internship Management
          </h2>
          <p className="text-sm text-slate-400">
            Manage organization, duration, technical exposure, mentorship, certificates, and photos.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              organization: '',
              position: '',
              technical_role: '',
              title: '',
              year: '2026',
              duration: '',
              training_structure: '',
              description: '',
              technical_experience: [],
              cybersecurity_exposure: [],
              mentor_name: '',
              mentor_note: '',
              takeaways: '',
              certificate_url: '',
              photo_url: '',
              display_order: items.length + 1,
              publish_status: 'published',
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Internship
        </button>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="glass-card rounded-2xl p-6 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-mono text-electric-cyan">
                  {item.title} • {item.duration}
                </span>
                <h3 className="font-display text-xl font-bold text-white">
                  {item.position} — {item.organization}
                </h3>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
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
            <p className="text-sm text-slate-300">{item.description}</p>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/15 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="font-display font-bold text-white">
                {editing.id ? 'Edit Internship' : 'Add Internship'}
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
                  placeholder="Organization *"
                  value={editing.organization || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, organization: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Position *"
                  value={editing.position || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, position: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Technical Role"
                  value={editing.technical_role || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, technical_role: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Internship Title"
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={editing.year || ''}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Duration (e.g. 30 Days)"
                  value={editing.duration || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, duration: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Training Structure"
                  value={editing.training_structure || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, training_structure: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Mentor Note"
                  value={editing.mentor_note || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, mentor_note: e.target.value })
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

              <textarea
                rows={2}
                placeholder="Key Takeaways"
                value={editing.takeaways || ''}
                onChange={(e) =>
                  setEditing({ ...editing, takeaways: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
              />

              <TagListInput
                label="Technical Experience Tags"
                items={editing.technical_experience || []}
                onChange={(items) =>
                  setEditing({ ...editing, technical_experience: items })
                }
              />
              <TagListInput
                label="Cybersecurity Exposure Tags"
                items={editing.cybersecurity_exposure || []}
                onChange={(items) =>
                  setEditing({ ...editing, cybersecurity_exposure: items })
                }
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <MediaUploadField
                  label="Internship Certificate"
                  value={editing.certificate_url || ''}
                  onChange={(url) =>
                    setEditing({ ...editing, certificate_url: url })
                  }
                  category="certificate"
                />
                <MediaUploadField
                  label="Internship Photograph"
                  value={editing.photo_url || ''}
                  onChange={(url) => setEditing({ ...editing, photo_url: url })}
                  category="internship"
                  accept="image/*"
                />
              </div>

              <div className="flex justify-between items-center pt-2">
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
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold"
                >
                  <Save className="w-4 h-4" />
                  Save Internship
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Internship?"
        description="This internship entry will be permanently removed."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// ==================================================
// GENERAL EXPERIENCE PANEL
// ==================================================
export function AdminExperiencesPanel() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Experience[]>([]);
  const [editing, setEditing] = useState<Partial<Experience> | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .getExperiences()
      .then((res) => setItems(res.experiences))
      .catch(() => showToast('Failed to load experiences.', 'error'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        const res = await adminApi.updateExperience(editing.id, editing);
        setItems((prev) =>
          prev.map((x) => (x.id === editing.id ? res.experience : x))
        );
        showToast('Experience updated.', 'success');
      } else {
        const res = await adminApi.createExperience(editing);
        setItems((prev) => [...prev, res.experience]);
        showToast('Experience added.', 'success');
      }
      setEditing(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteExperience(deleteId);
      setItems((prev) => prev.filter((x) => x.id !== deleteId));
      setDeleteId(null);
      showToast('Experience deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Professional Experience
          </h2>
          <p className="text-sm text-slate-400">
            Add future jobs, freelance work, or consulting roles alongside your internship.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              organization: '',
              role: '',
              employment_type: 'Full-time',
              start_date: '',
              end_date: '',
              location: '',
              description: '',
              highlights: [],
              tech_stack: [],
              display_order: items.length + 1,
              publish_status: 'published',
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Experience
        </button>
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
          No extra experience entries yet (your EIT LLP internship is managed in the Internship tab).
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((x) => (
            <div key={x.id} className="glass-card rounded-2xl p-5 flex justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-white">{x.title}</h3>
                <p className="text-xs text-electric-cyan">{x.organization}</p>
                <p className="text-sm text-slate-300 mt-1">{x.description}</p>
              </div>
              <div className="flex gap-2 items-start">
                <button
                  type="button"
                  onClick={() => setEditing(x)}
                  className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-electric-cyan"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(x.id)}
                  className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/15 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="font-display font-bold text-white">
                {editing.id ? 'Edit Experience' : 'Add Experience'}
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
                  placeholder="Title *"
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Organization *"
                  value={editing.organization || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, organization: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Start Date"
                  value={editing.start_date || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, start_date: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="End Date"
                  value={editing.end_date || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, end_date: e.target.value })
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
              <TagListInput
                label="Highlights"
                items={editing.highlights || []}
                onChange={(items) => setEditing({ ...editing, highlights: items })}
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold"
                >
                  <Save className="w-4 h-4" />
                  Save Experience
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Experience?"
        description="This experience entry will be permanently deleted."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// ==================================================
// LEADERSHIP PANEL
// ==================================================
export function AdminLeadershipPanel() {
  const { showToast } = useToast();
  const [roles, setRoles] = useState<LeadershipRole[]>([]);
  const [editing, setEditing] = useState<Partial<LeadershipRole> | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .getLeadership()
      .then((res) => setRoles(res.leadershipRoles))
      .catch(() => showToast('Failed to load leadership roles.', 'error'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        const res = await adminApi.updateLeadership(editing.id, editing);
        setRoles((prev) =>
          prev.map((r) => (r.id === editing.id ? res.leadershipRole : r))
        );
        showToast('Leadership role updated.', 'success');
      } else {
        const res = await adminApi.createLeadership(editing);
        setRoles((prev) => [...prev, res.leadershipRole]);
        showToast('Leadership role added.', 'success');
      }
      setEditing(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteLeadership(deleteId);
      setRoles((prev) => prev.filter((r) => r.id !== deleteId));
      setDeleteId(null);
      showToast('Leadership role deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Leadership &amp; Responsibilities
          </h2>
          <p className="text-sm text-slate-400">
            Update academic year, leadership positions, responsibilities, and photographs.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              position: '',
              academic_level: 'Third Year',
              department: 'Information Technology',
              institution: "St. Xavier's Catholic College of Engineering, Nagercoil",
              start_date: '',
              end_date: 'Present',
              description: '',
              responsibilities: [],
              photo_url: '',
              display_order: roles.length + 1,
              publish_status: 'published',
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Role
        </button>
      </div>

      <div className="space-y-4">
        {roles.map((r) => (
          <div key={r.id} className="glass-card rounded-2xl p-6 flex justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-electric-cyan">
                {r.academic_level} • {r.department}
              </span>
              <h3 className="font-display text-xl font-bold text-white">{r.position}</h3>
              <p className="text-sm text-slate-300 mt-1">{r.description}</p>
            </div>
            <div className="flex gap-2 items-start">
              <button
                type="button"
                onClick={() => setEditing(r)}
                className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-electric-cyan"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(r.id)}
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
                {editing.id ? 'Edit Leadership Role' : 'Add Leadership Role'}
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
                  placeholder="Position *"
                  value={editing.position || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, position: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Academic Level (e.g. Third Year)"
                  value={editing.academic_level || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, academic_level: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Department"
                  value={editing.department || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, department: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Institution"
                  value={editing.institution || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, institution: e.target.value })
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
              <TagListInput
                label="Responsibilities"
                items={editing.responsibilities || []}
                onChange={(items) =>
                  setEditing({ ...editing, responsibilities: items })
                }
              />
              <MediaUploadField
                label="Supporting Photograph"
                value={editing.photo_url || ''}
                onChange={(url) => setEditing({ ...editing, photo_url: url })}
                category="other"
                accept="image/*"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold"
                >
                  <Save className="w-4 h-4" />
                  Save Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Leadership Role?"
        description="This leadership entry will be removed."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// ==================================================
// EDUCATION PANEL
// ==================================================
export function AdminEducationPanel() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Education[]>([]);
  const [editing, setEditing] = useState<Partial<Education> | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .getEducation()
      .then((res) => setItems(res.education))
      .catch(() => showToast('Failed to load education.', 'error'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        const res = await adminApi.updateEducation(editing.id, editing);
        setItems((prev) =>
          prev.map((ed) => (ed.id === editing.id ? res.education : ed))
        );
        showToast('Education updated.', 'success');
      } else {
        const res = await adminApi.createEducation(editing);
        setItems((prev) => [...prev, res.education]);
        showToast('Education entry added.', 'success');
      }
      setEditing(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await adminApi.deleteEducation(deleteId);
      setItems((prev) => prev.filter((ed) => ed.id !== deleteId));
      setDeleteId(null);
      showToast('Education deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Education &amp; Academic Milestones
          </h2>
          <p className="text-sm text-slate-400">
            Manage academic details, courses, milestones, and supporting certificates.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              institution: '',
              department: '',
              degree: '',
              current_level: '',
              start_year: '',
              end_year: '',
              description: '',
              courses: [],
              milestones: [],
              certificate_url: '',
              display_order: items.length + 1,
              publish_status: 'published',
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Education
        </button>
      </div>

      <div className="space-y-4">
        {items.map((ed) => (
          <div key={ed.id} className="glass-card rounded-2xl p-6 flex justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-electric-cyan">
                {ed.current_level} • {ed.department}
              </span>
              <h3 className="font-display text-xl font-bold text-white">
                {ed.institution}
              </h3>
              <p className="text-sm text-slate-300 mt-1">{ed.description}</p>
            </div>
            <div className="flex gap-2 items-start">
              <button
                type="button"
                onClick={() => setEditing(ed)}
                className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-electric-cyan"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(ed.id)}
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
                {editing.id ? 'Edit Education' : 'Add Education'}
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
                  placeholder="Institution *"
                  value={editing.institution || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, institution: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Department"
                  value={editing.department || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, department: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Degree / Program"
                  value={editing.degree || ''}
                  onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Current Level (e.g. Third Year)"
                  value={editing.current_level || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, current_level: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Start Year"
                  value={editing.start_year || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, start_year: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="End Year"
                  value={editing.end_year || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, end_year: e.target.value })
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
              <TagListInput
                label="Courses"
                items={editing.courses || []}
                onChange={(items) => setEditing({ ...editing, courses: items })}
              />
              <TagListInput
                label="Milestones"
                items={editing.milestones || []}
                onChange={(items) => setEditing({ ...editing, milestones: items })}
              />
              <MediaUploadField
                label="Academic Certificate"
                value={editing.certificate_url || ''}
                onChange={(url) =>
                  setEditing({ ...editing, certificate_url: url })
                }
                category="certificate"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold"
                >
                  <Save className="w-4 h-4" />
                  Save Education
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Education Entry?"
        description="This academic record will be permanently removed."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
