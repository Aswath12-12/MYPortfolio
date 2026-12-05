import { useState } from 'react';
import { Menu, Moon, Sun, X, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import type { NavItem, WebsiteSettings } from '../types/portfolio';

interface Props {
  settings: WebsiteSettings | null;
  brandName?: string;
}

const DEFAULT_NAV: NavItem[] = [
  { id: 'home', label: 'HOME', visible: true },
  { id: 'about', label: 'ABOUT', visible: true },
  { id: 'skills', label: 'SKILLS', visible: true },
  { id: 'projects', label: 'PROJECTS', visible: true },
  { id: 'experience', label: 'EXPERIENCE', visible: true },
  { id: 'achievements', label: 'ACHIEVEMENTS', visible: true },
  { id: 'events', label: 'HACKATHONS & EVENTS', visible: true },
  { id: 'leadership', label: 'LEADERSHIP', visible: true },
  { id: 'certifications', label: 'CERTIFICATIONS', visible: true },
  { id: 'contact', label: 'CONTACT', visible: true },
];

export function Navbar({ settings, brandName }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = (
    settings?.nav_items && settings.nav_items.length > 0
      ? settings.nav_items
      : DEFAULT_NAV
  ).filter((item) => item.visible);

  const siteBrand = settings?.site_name || brandName || 'ASWATH.DEV';
  const allowToggle = settings?.allow_theme_toggle ?? true;

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-slate-200/80 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => handleNavClick('home')}
          className="font-display font-bold text-lg sm:text-xl tracking-tight flex items-center gap-2 shrink-0"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-electric-blue to-electric-cyan shadow-glow-cyan" />
          <span className="gradient-text">{siteBrand}</span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-1"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-slate-600 dark:text-slate-300 hover:text-electric-blue dark:hover:text-electric-cyan rounded-lg hover:bg-slate-100/80 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {allowToggle && (
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-electric-blue/50 transition-colors"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-electric-blue" />
              )}
            </button>
          )}

          <Link
            to="/admin/login"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-electric-blue/50 hover:text-electric-blue dark:hover:text-electric-cyan transition-colors"
            title="Admin Dashboard"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>CMS</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-white/10 bg-white/95 dark:bg-charcoal/95 backdrop-blur-xl px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="block w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider text-slate-700 dark:text-slate-200 hover:bg-electric-blue/10 hover:text-electric-blue dark:hover:text-electric-cyan transition-colors"
            >
              {item.label}
            </button>
          ))}
          <Link
            to="/admin/login"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-electric-blue dark:text-electric-cyan"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Dashboard</span>
          </Link>
        </div>
      )}
    </header>
  );
}
