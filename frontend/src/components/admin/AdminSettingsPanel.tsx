import React, { useEffect, useState } from 'react';
import { KeyRound, Save } from 'lucide-react';
import { adminApi, authApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { WebsiteSettings } from '../../types/portfolio';
import { MediaUploadField } from './MediaUploadField';

export function AdminSettingsPanel() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((res) => setSettings(res.settings))
      .catch(() => showToast('Failed to load website settings.', 'error'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await adminApi.updateSettings(settings);
      setSettings(res.settings);
      showToast('Website settings updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setChangingPw(true);
    try {
      const res = await authApi.changePassword(
        pwForm.currentPassword,
        pwForm.newPassword
      );
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Password change failed', 'error');
    } finally {
      setChangingPw(false);
    }
  };

  if (!settings) {
    return <div className="py-12 text-center text-sm text-slate-400">Loading settings...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Website Settings, SEO &amp; Security
        </h2>
        <p className="text-sm text-slate-400">
          Configure branding, SEO metadata, theme defaults, navigation items, footer, and admin password.
        </p>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Website Brand Name</label>
            <input
              type="text"
              required
              value={settings.site_name}
              onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">HTML Page Title</label>
            <input
              type="text"
              required
              value={settings.site_title}
              onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase text-slate-300">SEO Meta Description</label>
          <textarea
            rows={2}
            value={settings.meta_description}
            onChange={(e) =>
              setSettings({ ...settings, meta_description: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <MediaUploadField
            label="Open Graph (OG) Social Share Image"
            value={settings.og_image_url || ''}
            onChange={(url) => setSettings({ ...settings, og_image_url: url })}
            category="other"
            accept="image/*"
          />
          <MediaUploadField
            label="Favicon"
            value={settings.favicon_url || ''}
            onChange={(url) => setSettings({ ...settings, favicon_url: url })}
            category="other"
            accept="image/*"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Default Theme</label>
            <select
              value={settings.default_theme}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  default_theme: e.target.value as 'dark' | 'light',
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            >
              <option value="dark">Dark (Default)</option>
              <option value="light">Light</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Hero Primary CTA</label>
            <input
              type="text"
              value={settings.hero_cta_primary}
              onChange={(e) =>
                setSettings({ ...settings, hero_cta_primary: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Hero Secondary CTA</label>
            <input
              type="text"
              value={settings.hero_cta_secondary}
              onChange={(e) =>
                setSettings({ ...settings, hero_cta_secondary: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Footer Copyright Text</label>
            <input
              type="text"
              value={settings.footer_text}
              onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-300">Footer Tagline</label>
            <input
              type="text"
              value={settings.footer_tagline}
              onChange={(e) =>
                setSettings({ ...settings, footer_tagline: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        {/* Navigation Items */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <h3 className="font-display font-bold text-white text-sm">
            Navbar Sections Visibility &amp; Labels
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {settings.nav_items.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-obsidian/60 border border-white/10"
              >
                <input
                  type="checkbox"
                  checked={item.visible}
                  onChange={(e) => {
                    const next = [...settings.nav_items];
                    next[idx] = { ...item, visible: e.target.checked };
                    setSettings({ ...settings, nav_items: next });
                  }}
                  className="accent-cyan-400"
                />
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...settings.nav_items];
                    next[idx] = { ...item, label: e.target.value };
                    setSettings({ ...settings, nav_items: next });
                  }}
                  className="flex-1 bg-transparent text-xs text-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={settings.allow_theme_toggle}
              onChange={(e) =>
                setSettings({ ...settings, allow_theme_toggle: e.target.checked })
              }
              className="accent-cyan-400"
            />
            Allow Public Light/Dark Theme Toggle
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={settings.show_resume_button}
              onChange={(e) =>
                setSettings({ ...settings, show_resume_button: e.target.checked })
              }
              className="accent-cyan-400"
            />
            Show Resume Download Button
          </label>
          <label className="flex items-center gap-2 text-sm text-amber-300">
            <input
              type="checkbox"
              checked={settings.maintenance_mode}
              onChange={(e) =>
                setSettings({ ...settings, maintenance_mode: e.target.checked })
              }
              className="accent-amber-400"
            />
            Enable Maintenance Mode
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold shadow-glow"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Website Settings'}</span>
          </button>
        </div>
      </form>

      {/* Admin Password Change */}
      <form
        onSubmit={handlePasswordChange}
        className="glass-card rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2 font-display font-bold text-white">
          <KeyRound className="w-5 h-5 text-electric-cyan" />
          <h3>Change Admin Password</h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) =>
              setPwForm({ ...pwForm, currentPassword: e.target.value })
            }
            className="px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={10}
            placeholder="New Password (min 10 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={10}
            placeholder="Confirm New Password"
            value={pwForm.confirmPassword}
            onChange={(e) =>
              setPwForm({ ...pwForm, confirmPassword: e.target.value })
            }
            className="px-3.5 py-2.5 rounded-xl bg-obsidian/70 border border-white/10 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={changingPw}
          className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold"
        >
          {changingPw ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
