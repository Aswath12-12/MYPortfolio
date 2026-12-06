import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Compass,
  Download,
  Github,
  Linkedin,
  Mail,
  Send,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import type { Achievement, Profile, SocialLink, WebsiteSettings } from '../types/portfolio';
import { resolveAssetUrl } from '../services/api';

interface Props {
  profile: Profile | null;
  settings: WebsiteSettings | null;
  socialLinks: SocialLink[];
  achievements: Achievement[];
}

export function HeroSection({
  profile,
  settings,
  socialLinks,
  achievements,
}: Props) {
  const fullName = profile?.full_name || 'PK Haris Aswath';
  const shortName = profile?.short_name || 'Aswath';
  const heroTitle =
    profile?.hero_title || 'Building Ideas Into Intelligent Digital Experiences.';
  const heroSubtitle =
    profile?.hero_subtitle ||
    'Developer | AI Enthusiast | Innovator | Creative Thinker';
  const heroIntro =
    profile?.hero_intro ||
    'Exploring technology, developing meaningful applications, and transforming innovative ideas into reality.';
  const heroBio =
    profile?.hero_bio ||
    "Hey, I'm Aswath. I enjoy turning ideas into practical digital solutions through software development, artificial intelligence, innovation, and creativity.";

  const featuredBadges = achievements.filter((a) => a.is_featured).slice(0, 3);
  const showResume = settings?.show_resume_button ?? true;

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('github')) return <Github className="w-4 h-4" />;
    if (p.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
    if (p.includes('mail') || p.includes('email')) return <Mail className="w-4 h-4" />;
    return <ExternalLink className="w-4 h-4" />;
  };

  const hasConfiguredEmail = Boolean(profile?.email?.trim());
  const hasSocials = socialLinks.length > 0 || hasConfiguredEmail;

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28"
    >
      {/* Ambient Futuristic Glow */}
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-60 dark:opacity-35" />
      <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-electric-blue/15 blur-[120px]" />
      <div className="pointer-events-none absolute top-24 right-1/5 w-80 h-80 rounded-full bg-electric-violet/15 blur-[110px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full glass-card text-xs font-mono text-electric-blue dark:text-electric-cyan">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{shortName}.</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600 dark:text-slate-300">
                {profile?.availability_status || 'Third-Year IT Student & Builder'}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-sm sm:text-base font-mono tracking-wider uppercase text-electric-blue dark:text-electric-cyan">
                {fullName}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight leading-[1.1] text-slate-900 dark:text-white">
                {heroTitle}
              </h1>
            </div>

            <p className="text-base sm:text-lg font-medium gradient-text">
              {heroSubtitle}
            </p>

            <div className="space-y-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
              <p className="font-medium text-slate-800 dark:text-slate-200">
                {heroIntro}
              </p>
              {heroBio.split('\n\n').map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white font-semibold text-sm shadow-glow hover:opacity-95 transition-all"
              >
                <span>{settings?.hero_cta_primary || 'Explore My Projects'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('about')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl glass-card text-slate-800 dark:text-slate-100 font-semibold text-sm hover:border-electric-blue/50"
              >
                <Compass className="w-4 h-4 text-electric-cyan" />
                <span>{settings?.hero_cta_secondary || 'Know My Journey'}</span>
              </button>

              {showResume && profile?.resume_url && (
                <a
                  href={resolveAssetUrl(profile.resume_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl glass-card text-slate-800 dark:text-slate-100 font-medium text-sm hover:border-electric-violet/50"
                >
                  <Download className="w-4 h-4 text-electric-violet" />
                  <span>Download Resume</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 font-medium text-sm hover:border-electric-blue/50 hover:text-electric-blue dark:hover:text-electric-cyan transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Contact Me</span>
              </button>
            </div>

            {/* Social Icons (Only shown when configured in Admin, never invented) */}
            {hasSocials && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-card text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-electric-blue dark:hover:text-electric-cyan"
                  >
                    {renderSocialIcon(link.platform)}
                    <span>{link.label}</span>
                  </a>
                ))}
                {hasConfiguredEmail && (
                  <a
                    href={`mailto:${profile!.email}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-card text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-electric-blue dark:hover:text-electric-cyan"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </a>
                )}
              </div>
            )}

            {/* Featured Achievement Badges */}
            {featuredBadges.length > 0 && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10">
                <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2.5">
                  Featured Recognitions
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {featuredBadges.map((badge) => (
                    <button
                      key={badge.id}
                      type="button"
                      onClick={() => scrollTo('achievements')}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-electric-blue/10 dark:bg-electric-blue/15 border border-electric-blue/25 text-xs font-medium text-electric-blue dark:text-cyan-200 hover:bg-electric-blue/20 transition-colors text-left"
                    >
                      <Award className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                      <span>{badge.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Column: Profile Photo or Elegant HA Initials Placeholder */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-sm">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-electric-blue via-electric-cyan to-electric-violet opacity-40 blur-xl" />
              <div className="relative rounded-3xl glass-card p-4 overflow-hidden">
                {profile?.profile_image_url ? (
                  <div className="aspect-[4/4.5] w-full rounded-2xl overflow-hidden bg-charcoal">
                    <img
                      src={resolveAssetUrl(profile.profile_image_url)}
                      alt={fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/4.5] w-full rounded-2xl bg-gradient-to-br from-charcoal via-slate-900 to-obsidian border border-white/10 flex flex-col items-center justify-center relative overflow-hidden p-8 text-center">
                    <div className="absolute inset-0 bg-grid-pattern opacity-40" />
                    <div className="relative z-10 w-32 h-32 rounded-3xl bg-gradient-to-tr from-electric-blue/25 via-electric-cyan/20 to-electric-violet/30 border border-electric-cyan/30 flex items-center justify-center shadow-glow-cyan mb-5">
                      <span className="font-display text-5xl font-bold tracking-tight gradient-text">
                        HA
                      </span>
                    </div>
                    <p className="relative z-10 font-display text-lg font-semibold text-white">
                      {fullName}
                    </p>
                    <p className="relative z-10 text-xs font-mono text-electric-cyan mt-1">
                      {profile?.department || 'Information Technology'} •{' '}
                      {profile?.academic_status || 'Third Year'}
                    </p>
                    <p className="relative z-10 text-[11px] text-slate-400 mt-3 max-w-[220px]">
                      {profile?.institution ||
                        "St. Xavier's Catholic College of Engineering, Nagercoil"}
                    </p>
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between px-1 text-xs">
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {profile?.leadership_position || 'Class Representative'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-500 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {shortName}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
