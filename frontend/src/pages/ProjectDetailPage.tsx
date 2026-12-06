import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  Github,
  Layers,
  Rocket,
  Sparkles,
  Target,
  Video,
  X,
} from 'lucide-react';
import { publicApi, resolveAssetUrl } from '../services/api';
import type { Project, WebsiteSettings } from '../types/portfolio';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ProjectCoverPlaceholder } from '../components/ProjectCoverPlaceholder';

function toEmbedVideoUrl(rawUrl: string): { type: 'iframe' | 'video'; src: string } {
  const url = rawUrl.trim();
  const ytMatch = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return { type: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }
  return { type: 'video', src: url };
}

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!slug) return;
    setLoading(true);
    Promise.all([
      publicApi.getProjectBySlug(slug),
      publicApi.getPortfolio().catch(() => null),
    ])
      .then(([projRes, portfolioRes]) => {
        setProject(projRes.project);
        if (portfolioRes?.settings) setSettings(portfolioRes.settings);
        document.title = `${projRes.project.title} | ASWATH.DEV`;
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Project not found');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-electric-cyan border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar settings={settings} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="glass-card rounded-2xl p-8 max-w-md text-center space-y-4">
            <h1 className="font-display text-2xl font-bold">Project Not Found</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {error || 'The requested project could not be located.'}
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-electric-blue text-white text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Portfolio
            </Link>
          </div>
        </main>
        <Footer settings={settings} />
      </div>
    );
  }

  const videoInfo = project.video_url
    ? toEmbedVideoUrl(resolveAssetUrl(project.video_url))
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar settings={settings} />

      <main className="flex-1 py-10 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-electric-cyan transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Projects
          </Link>

          {/* Header & Cover */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-electric-blue/15 text-electric-blue dark:text-electric-cyan border border-electric-blue/25">
                {project.category}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-500 dark:text-emerald-300 border border-emerald-500/25">
                {project.status}
              </span>
              {project.expected_launch && (
                <span className="px-3 py-1 rounded-full text-xs font-mono bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                  Target: {project.expected_launch}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              {project.title}
            </h1>

            {project.tagline && (
              <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                {project.tagline}
              </p>
            )}

            <div className="flex flex-wrap gap-6 text-xs font-mono text-slate-500 dark:text-slate-400">
              {project.organization && <span>Organization: {project.organization}</span>}
              {project.role && <span>Role: {project.role}</span>}
            </div>

            {/* External Links */}
            {(project.github_url || project.live_demo_url || project.docs_url) && (
              <div className="flex flex-wrap gap-3">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card text-xs font-semibold hover:text-electric-cyan"
                  >
                    <Github className="w-4 h-4" />
                    GitHub Repository
                  </a>
                )}
                {project.live_demo_url && (
                  <a
                    href={project.live_demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-xs font-semibold shadow-glow"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Live Demo
                  </a>
                )}
                {project.docs_url && (
                  <a
                    href={project.docs_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card text-xs font-semibold"
                  >
                    <FileText className="w-4 h-4 text-electric-violet" />
                    Project Documentation
                  </a>
                )}
              </div>
            )}

            {/* Cover Image */}
            <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-xl">
              {project.cover_image_url ? (
                <img
                  src={resolveAssetUrl(project.cover_image_url)}
                  alt={project.title}
                  className="w-full max-h-[460px] object-cover"
                />
              ) : (
                <ProjectCoverPlaceholder
                  title={project.title}
                  category={project.category}
                  slug={project.slug}
                  className="h-72 sm:h-80"
                />
              )}
            </div>
          </div>

          {/* Overview & Details Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-card rounded-2xl p-6 space-y-3 md:col-span-2">
              <div className="flex items-center gap-2 font-display font-semibold text-lg text-electric-blue dark:text-electric-cyan">
                <BookOpen className="w-5 h-5" />
                <h2>Project Overview</h2>
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {project.problem_statement && (
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 font-display font-semibold text-electric-violet">
                  <Target className="w-5 h-5" />
                  <h2>Problem Statement</h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {project.problem_statement}
                </p>
              </div>
            )}

            {project.vision && (
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 font-display font-semibold text-electric-cyan">
                  <Compass className="w-5 h-5" />
                  <h2>Project Vision</h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {project.vision}
                </p>
              </div>
            )}

            {project.objectives && project.objectives.length > 0 && (
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 font-display font-semibold text-electric-blue dark:text-electric-cyan">
                  <Sparkles className="w-5 h-5" />
                  <h2>Objectives</h2>
                </div>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {project.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-electric-cyan shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.features && project.features.length > 0 && (
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 font-display font-semibold text-emerald-500 dark:text-emerald-400">
                  <Layers className="w-5 h-5" />
                  <h2>Key Features &amp; Focus Areas</h2>
                </div>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {project.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.architecture && (
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 font-display font-semibold text-electric-blue dark:text-electric-cyan">
                  <Layers className="w-5 h-5" />
                  <h2>System Architecture</h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {project.architecture}
                </p>
              </div>
            )}

            {project.future_scope && (
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 font-display font-semibold text-electric-violet">
                  <Rocket className="w-5 h-5" />
                  <h2>Future Scope</h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {project.future_scope}
                </p>
              </div>
            )}
          </div>

          {/* Tech Stack */}
          {project.tech_stack && project.tech_stack.length > 0 && (
            <div className="glass-card rounded-2xl p-6 space-y-3">
              <h2 className="font-display font-semibold text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Technologies &amp; Stack
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.tech_stack.map((tech, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-xl text-xs font-mono bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Video Demonstration */}
          {videoInfo && (
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 font-display font-semibold text-lg text-electric-cyan">
                <Video className="w-5 h-5" />
                <h2>Video Demonstration</h2>
              </div>
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/10">
                {videoInfo.type === 'iframe' ? (
                  <iframe
                    src={videoInfo.src}
                    title={`${project.title} Demo`}
                    allowFullScreen
                    className="w-full h-full"
                  />
                ) : (
                  <video src={videoInfo.src} controls className="w-full h-full" />
                )}
              </div>
            </div>
          )}

          {/* Screenshots Gallery */}
          {project.images && project.images.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Project Screenshots
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {project.images.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setLightboxImage(img.image_url)}
                    className="glass-card rounded-xl overflow-hidden text-left group"
                  >
                    <img
                      src={img.image_url}
                      alt={img.caption || project.title}
                      loading="lazy"
                      className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {img.caption && (
                      <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                        {img.caption}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer settings={settings} />

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Project screenshot"
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
