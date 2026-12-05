import { useEffect, useState } from 'react';
import { publicApi } from '../services/api';
import type { PortfolioPayload } from '../types/portfolio';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { SkillsSection } from '../components/SkillsSection';
import { ProjectsSection } from '../components/ProjectsSection';
import { ExperienceSection } from '../components/ExperienceSection';
import { AchievementsSection } from '../components/AchievementsSection';
import { EventsSection } from '../components/EventsSection';
import { LeadershipSection } from '../components/LeadershipSection';
import { CertificationsSection } from '../components/CertificationsSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';

export function HomePage() {
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    publicApi
      .getPortfolio()
      .then((res) => {
        if (!mounted) return;
        setData(res);
        if (res.settings?.site_title) {
          document.title = res.settings.site_title;
        }
        if (res.settings?.meta_description) {
          const meta = document.querySelector('meta[name="description"]');
          if (meta) meta.setAttribute('content', res.settings.meta_description);
        }
        if (res.settings?.favicon_url) {
          let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.head.appendChild(link);
          }
          link.href = res.settings.favicon_url;
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load portfolio');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl border-2 border-electric-cyan/40 border-t-electric-cyan animate-spin" />
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-electric-cyan">
            Loading ASWATH.DEV
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-obsidian text-slate-100 flex items-center justify-center p-6">
        <div className="glass-card rounded-2xl p-8 max-w-md text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-white">
            Unable to Connect
          </h1>
          <p className="text-sm text-slate-400">
            {error || 'Portfolio data could not be loaded right now.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-electric-blue text-white text-sm font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (data.settings?.maintenance_mode) {
    return (
      <div className="min-h-screen bg-obsidian text-slate-100 flex items-center justify-center p-6">
        <div className="glass-card rounded-2xl p-8 max-w-lg text-center space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-electric-cyan">
            {data.settings.site_name}
          </p>
          <h1 className="font-display text-3xl font-bold">Scheduled Maintenance</h1>
          <p className="text-sm text-slate-400">
            The portfolio is currently being updated. Please check back shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar settings={data.settings} brandName={data.profile?.brand_name} />
      <main className="flex-1">
        <HeroSection
          profile={data.profile}
          settings={data.settings}
          socialLinks={data.socialLinks}
          achievements={data.achievements}
        />
        <AboutSection profile={data.profile} />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} />
        <ExperienceSection
          internships={data.internships}
          experiences={data.experiences}
          education={data.education}
        />
        <AchievementsSection achievements={data.achievements} />
        <EventsSection events={data.events} />
        <LeadershipSection roles={data.leadershipRoles} />
        <CertificationsSection certifications={data.certifications} />
        <ContactSection profile={data.profile} socialLinks={data.socialLinks} />
      </main>
      <Footer settings={data.settings} />
    </div>
  );
}
