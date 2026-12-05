import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { Profile, SocialLink } from '../../types/portfolio';
import { MediaUploadField } from './MediaUploadField';
import { TagListInput } from './TagListInput';
import { ConfirmDialog } from './ConfirmDialog';

export function AdminProfilePanel() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newSocial, setNewSocial] = useState({
    platform: 'GitHub',
    label: 'GitHub',
    url: '',
    display_order: 0,
    is_visible: true,
  });
  const [deleteSocialId, setDeleteSocialId] = useState<number | null>(null);

  const load = async () => {
    try {
      const res = await adminApi.getProfile();
      setProfile(res.profile);
      setSocialLinks(res.socialLinks);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await adminApi.updateProfile(profile);
      setProfile(res.profile);
      showToast('Profile & contact details saved and published.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleProfileMediaAutoSave = async (
    field: 'profile_image_url' | 'resume_url',
    url: string
  ) => {
    const clean = url.trim() ? url.trim() : null;
    setProfile((prev) => (prev ? { ...prev, [field]: clean } : prev));
    try {
      const res = await adminApi.updateProfileMedia({ [field]: clean });
      setProfile(res.profile);
      if (field === 'profile_image_url') {
        showToast(
          clean
            ? 'Profile photograph saved and live on your portfolio!'
            : 'Profile photograph cleared (showing HA placeholder).',
          'success'
        );
      } else {
        showToast(
          clean ? 'Resume PDF saved and live on your portfolio!' : 'Resume PDF cleared.',
          'success'
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to persist media change',
        'error'
      );
    }
  };

  const handleAddSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSocial.url.trim()) return;
    try {
      const res = await adminApi.createSocialLink({
        ...newSocial,
        icon_name: newSocial.platform.toLowerCase(),
      });
      setSocialLinks((prev) => [...prev, res.socialLink]);
      setNewSocial({
        platform: 'LinkedIn',
        label: 'LinkedIn',
        url: '',
        display_order: socialLinks.length + 1,
        is_visible: true,
      });
      showToast('Social link added.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add social link', 'error');
    }
  };

  const handleDeleteSocial = async () => {
    if (!deleteSocialId) return;
    try {
      await adminApi.deleteSocialLink(deleteSocialId);
      setSocialLinks((prev) => prev.filter((s) => s.id !== deleteSocialId));
      setDeleteSocialId(null);
      showToast('Social link removed.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  if (loading || !profile) {
    return <div className="py-12 text-center text-sm text-slate-400">Loading profile...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Profile, Hero, Biography &amp; Contact
          </h2>
          <p className="text-sm text-slate-400">
            Upload your photograph, resume PDF, edit hero &amp; about sections, and configure contact details.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={(e) => void handleSaveProfile(e)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs sm:text-sm font-semibold shadow-glow disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
        </button>
      </div>

      <form onSubmit={handleSaveProfile} className="glass-card rounded-2xl p-6 space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Full Name</label>
            <input
              type="text"
              required
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Short Name</label>
            <input
              type="text"
              required
              value={profile.short_name}
              onChange={(e) => setProfile({ ...profile, short_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Brand Name</label>
            <input
              type="text"
              required
              value={profile.brand_name}
              onChange={(e) => setProfile({ ...profile, brand_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Availability Badge</label>
            <input
              type="text"
              value={profile.availability_status}
              onChange={(e) =>
                setProfile({ ...profile, availability_status: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Institution</label>
            <input
              type="text"
              value={profile.institution}
              onChange={(e) => setProfile({ ...profile, institution: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Department</label>
            <input
              type="text"
              value={profile.department}
              onChange={(e) => setProfile({ ...profile, department: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Academic Status</label>
            <input
              type="text"
              value={profile.academic_status}
              onChange={(e) =>
                setProfile({ ...profile, academic_status: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Leadership Position</label>
            <input
              type="text"
              value={profile.leadership_position}
              onChange={(e) =>
                setProfile({ ...profile, leadership_position: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 pt-2 border-t border-white/10">
          <div className="space-y-3">
            <MediaUploadField
              label="Profile Photograph (auto-saves immediately; shows HA placeholder when empty)"
              value={profile.profile_image_url || ''}
              onChange={(url) => void handleProfileMediaAutoSave('profile_image_url', url)}
              category="profile"
              accept="image/*"
              enableCrop
              cropAspectRatio={4 / 4.5}
            />
            {profile.profile_image_url && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                <img
                  src={profile.profile_image_url}
                  alt="Live profile preview"
                  className="w-14 h-16 rounded-lg object-cover border border-white/15"
                />
                <div className="text-xs">
                  <p className="font-semibold text-emerald-300">Active on Public Portfolio</p>
                  <p className="text-slate-400">Your uploaded photo is currently live in the Hero section.</p>
                </div>
              </div>
            )}
          </div>

          <MediaUploadField
            label="Resume PDF (auto-saves immediately)"
            value={profile.resume_url || ''}
            onChange={(url) => void handleProfileMediaAutoSave('resume_url', url)}
            category="resume"
            accept=".pdf"
          />
        </div>

        <div className="space-y-4 pt-2 border-t border-white/10">
          <h3 className="font-display font-bold text-white">Hero &amp; Biography</h3>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Hero Main Headline</label>
            <input
              type="text"
              value={profile.hero_title}
              onChange={(e) => setProfile({ ...profile, hero_title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Hero Subheadline</label>
            <input
              type="text"
              value={profile.hero_subtitle}
              onChange={(e) => setProfile({ ...profile, hero_subtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Hero Tagline Intro</label>
            <textarea
              rows={2}
              value={profile.hero_intro}
              onChange={(e) => setProfile({ ...profile, hero_intro: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Hero Introduction Paragraphs</label>
            <textarea
              rows={4}
              value={profile.hero_bio}
              onChange={(e) => setProfile({ ...profile, hero_bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-white/10">
          <h3 className="font-display font-bold text-white">About Me Content</h3>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">My Journey</label>
            <textarea
              rows={4}
              value={profile.about_journey}
              onChange={(e) => setProfile({ ...profile, about_journey: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>

          <TagListInput
            label="My Interests"
            items={profile.about_interests || []}
            onChange={(items) => setProfile({ ...profile, about_interests: items })}
          />

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase text-slate-300">Development Philosophy</label>
              <textarea
                rows={3}
                value={profile.about_philosophy}
                onChange={(e) =>
                  setProfile({ ...profile, about_philosophy: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase text-slate-300">Future Goals</label>
              <textarea
                rows={3}
                value={profile.about_goals}
                onChange={(e) => setProfile({ ...profile, about_goals: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Currently Learning</label>
            <textarea
              rows={2}
              value={profile.currently_learning}
              onChange={(e) =>
                setProfile({ ...profile, currently_learning: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-white/10">
          <h3 className="font-display font-bold text-white">Direct Contact Details</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase text-slate-300">Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="Enter your public email"
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase text-slate-300">Phone</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="Enter phone number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase text-slate-300">Location</label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                placeholder="Nagercoil, Tamil Nadu, India"
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold shadow-glow disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>

      {/* Social Links Manager */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-bold text-white">Social Links</h3>
          <p className="text-xs text-slate-400">
            Add your GitHub, LinkedIn, or other social URLs when ready.
          </p>
        </div>

        <form onSubmit={handleAddSocial} className="grid sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Platform (e.g. GitHub)"
            value={newSocial.platform}
            onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
            className="px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
          <input
            type="text"
            required
            placeholder="Label (e.g. GitHub)"
            value={newSocial.label}
            onChange={(e) => setNewSocial({ ...newSocial, label: e.target.value })}
            className="px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
          <input
            type="url"
            required
            placeholder="https://github.com/..."
            value={newSocial.url}
            onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
            className="px-3 py-2 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-electric-blue text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Link
          </button>
        </form>

        {socialLinks.length === 0 ? (
          <p className="text-xs text-slate-400">No social links configured yet.</p>
        ) : (
          <div className="space-y-2">
            {socialLinks.map((link) => (
              <div
                key={link.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-obsidian/50 border border-white/10 text-sm"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-white">{link.label}</span>
                  <span className="text-slate-400 text-xs ml-2 font-mono">
                    ({link.platform})
                  </span>
                  <p className="text-xs text-electric-cyan truncate">{link.url}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteSocialId(link.id)}
                  className="p-2 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteSocialId !== null}
        title="Delete Social Link?"
        description="This social link will be removed from your public portfolio."
        onConfirm={handleDeleteSocial}
        onCancel={() => setDeleteSocialId(null)}
      />
    </div>
  );
}
