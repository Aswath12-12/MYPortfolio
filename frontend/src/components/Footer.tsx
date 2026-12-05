import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import type { WebsiteSettings } from '../types/portfolio';

interface Props {
  settings: WebsiteSettings | null;
}

export function Footer({ settings }: Props) {
  return (
    <footer className="border-t border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-charcoal/50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <div className="text-center sm:text-left">
          <div className="font-display font-bold text-base gradient-text">
            {settings?.site_name || 'ASWATH.DEV'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {settings?.footer_tagline ||
              'Building Ideas Into Intelligent Digital Experiences.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>
            &copy; {new Date().getFullYear()}{' '}
            {settings?.footer_text || 'PK Haris Aswath (ASWATH.DEV).'}
          </span>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1 text-slate-500 hover:text-electric-blue dark:hover:text-electric-cyan transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin CMS
          </Link>
        </div>
      </div>
    </footer>
  );
}
