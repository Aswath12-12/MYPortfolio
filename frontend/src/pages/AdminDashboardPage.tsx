import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Sparkles,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AdminOverviewPanel } from '../components/admin/AdminOverviewPanel';
import { AdminProfilePanel } from '../components/admin/AdminProfilePanel';
import { AdminProjectsPanel } from '../components/admin/AdminProjectsPanel';
import {
  AdminAchievementsPanel,
  AdminCertificationsPanel,
} from '../components/admin/AdminAchievementsAndCerts';
import {
  AdminEventsPanel,
  AdminSkillsPanel,
} from '../components/admin/AdminSkillsAndEvents';
import {
  AdminEducationPanel,
  AdminExperiencesPanel,
  AdminInternshipsPanel,
  AdminLeadershipPanel,
} from '../components/admin/AdminCareerAndAcademic';
import { AdminMediaPanel } from '../components/admin/AdminMediaPanel';
import { AdminMessagesPanel } from '../components/admin/AdminMessagesPanel';
import { AdminSettingsPanel } from '../components/admin/AdminSettingsPanel';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'hackathons', label: 'Hackathons', icon: Sparkles },
  { id: 'internship', label: 'Internship', icon: Building2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'leadership', label: 'Leadership', icon: Users },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certifications', label: 'Certifications', icon: BadgeCheck },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'settings', label: 'Website Settings', icon: Settings },
] as const;

type TabId = (typeof NAV_ITEMS)[number]['id'];

export function AdminDashboardPage() {
  const { user, loading, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-electric-cyan border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    showToast('Logged out safely.', 'info');
    navigate('/admin/login', { replace: true });
  };

  const renderPanel = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverviewPanel onNavigate={(t) => setActiveTab(t as TabId)} />;
      case 'profile':
        return <AdminProfilePanel />;
      case 'projects':
        return <AdminProjectsPanel />;
      case 'achievements':
        return <AdminAchievementsPanel />;
      case 'skills':
        return <AdminSkillsPanel />;
      case 'events':
        return <AdminEventsPanel mode="all" />;
      case 'hackathons':
        return <AdminEventsPanel mode="hackathons" />;
      case 'internship':
        return <AdminInternshipsPanel />;
      case 'experience':
        return <AdminExperiencesPanel />;
      case 'leadership':
        return <AdminLeadershipPanel />;
      case 'education':
        return <AdminEducationPanel />;
      case 'certifications':
        return <AdminCertificationsPanel />;
      case 'media':
        return <AdminMediaPanel />;
      case 'messages':
        return <AdminMessagesPanel />;
      case 'settings':
        return <AdminSettingsPanel />;
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-charcoal border-r border-white/10 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
          <div>
            <span className="font-display font-bold text-base gradient-text">
              ASWATH.DEV
            </span>
            <p className="text-[10px] font-mono text-slate-400">ADMIN CMS</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-electric-blue/25 to-electric-cyan/20 text-electric-cyan border border-electric-cyan/30'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="px-2 text-xs">
            <p className="font-semibold text-white truncate">{user.username}</p>
            <p className="text-[11px] font-mono text-slate-400 truncate">
              {user.email}
            </p>
          </div>
          <Link
            to="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-electric-cyan"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Portfolio
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-xs font-semibold text-rose-300"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-charcoal/80 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-white/10 text-slate-300"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
              CMS /{' '}
              <span className="text-electric-cyan">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
            </span>
          </div>

          <Link
            to="/"
            className="text-xs font-semibold text-electric-cyan hover:underline flex items-center gap-1"
          >
            <span>Public Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {renderPanel()}
        </main>
      </div>
    </div>
  );
}
