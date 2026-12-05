import { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BadgeCheck,
  Calendar,
  FolderGit2,
  Image as ImageIcon,
  Mail,
  Plus,
  Wrench,
} from 'lucide-react';
import { adminApi, AdminOverview } from '../../services/api';

interface Props {
  onNavigate: (tab: string) => void;
}

export function AdminOverviewPanel({ onNavigate }: Props) {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getOverview()
      .then(setOverview)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !overview) {
    return (
      <div className="py-12 text-center text-sm text-slate-400">
        Loading dashboard metrics...
      </div>
    );
  }

  const cards = [
    {
      label: 'Published Projects',
      value: overview.counts.projects.published,
      sub: `${overview.counts.projects.draft} draft • ${overview.counts.projects.archived} archived`,
      icon: FolderGit2,
      tab: 'projects',
      accent: 'text-electric-cyan',
    },
    {
      label: 'Unread Messages',
      value: overview.counts.messages.unread,
      sub: `${overview.counts.messages.total} total submissions`,
      icon: Mail,
      tab: 'messages',
      accent: 'text-amber-400',
    },
    {
      label: 'Skills Tracked',
      value: overview.counts.skills,
      sub: 'Across all categories',
      icon: Wrench,
      tab: 'skills',
      accent: 'text-electric-blue',
    },
    {
      label: 'Achievements',
      value: overview.counts.achievements,
      sub: 'Awards & milestones',
      icon: Award,
      tab: 'achievements',
      accent: 'text-emerald-400',
    },
    {
      label: 'Certifications',
      value: overview.counts.certifications,
      sub: 'Gallery credentials',
      icon: BadgeCheck,
      tab: 'certifications',
      accent: 'text-violet-400',
    },
    {
      label: 'Events & Hackathons',
      value: overview.counts.events,
      sub: `${overview.counts.internships} internship entry`,
      icon: Calendar,
      tab: 'events',
      accent: 'text-pink-400',
    },
    {
      label: 'Media Assets',
      value: overview.counts.mediaAssets,
      sub: 'Photos, PDFs & videos',
      icon: ImageIcon,
      tab: 'media',
      accent: 'text-cyan-300',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            CMS Overview
          </h2>
          <p className="text-sm text-slate-400">
            Manage every section of ASWATH.DEV in real time without modifying code.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Manage Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Achievement
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigate(c.tab)}
              className="glass-card rounded-2xl p-5 text-left hover:border-electric-cyan/50 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  {c.label}
                </span>
                <Icon className={`w-5 h-5 ${c.accent}`} />
              </div>
              <div className="font-display text-3xl font-bold text-white">
                {c.value}
              </div>
              <p className="text-xs text-slate-400">{c.sub}</p>
            </button>
          );
        })}
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 font-display font-bold text-white">
          <Activity className="w-5 h-5 text-electric-cyan" />
          <h3>Recent Admin Activity</h3>
        </div>
        {overview.recentLogs.length === 0 ? (
          <p className="text-sm text-slate-400">No recent activity logged yet.</p>
        ) : (
          <div className="divide-y divide-white/10">
            {overview.recentLogs.slice(0, 10).map((log) => (
              <div
                key={log.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded bg-electric-blue/15 text-electric-cyan font-mono">
                    {log.action}
                  </span>
                  <span className="text-slate-300 font-mono">
                    {log.entity_type}
                    {log.entity_id ? ` #${log.entity_id}` : ''}
                  </span>
                </div>
                <span className="text-slate-500 font-mono">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
