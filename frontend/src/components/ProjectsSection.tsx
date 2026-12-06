import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  Github,
  Search,
  Star,
} from 'lucide-react';
import type { Project } from '../types/portfolio';
import { resolveAssetUrl } from '../services/api';
import { ProjectCoverPlaceholder } from './ProjectCoverPlaceholder';

interface Props {
  projects: Project[];
}

export function ProjectsSection({ projects }: Props) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', 'Featured', ...cats];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (category === 'Featured' && !p.is_featured) return false;
      if (category !== 'All' && category !== 'Featured' && p.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tech_stack || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, category, search]);

  return (
    <section
      id="projects"
      className="py-20 border-t border-slate-200/70 dark:border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
              <FolderGit2 className="w-3.5 h-3.5" />
              Project Showcase
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              Featured &amp; Academic Builds
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              Real-world college systems, AI integrations, disaster mesh innovation concepts, e-commerce engineering, and mythological game direction.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or technologies..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-card text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-electric-cyan"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                category === cat
                  ? 'bg-gradient-to-r from-electric-blue to-electric-cyan text-white shadow-glow'
                  : 'glass-card text-slate-600 dark:text-slate-300 hover:text-electric-blue dark:hover:text-electric-cyan'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
            No matching projects found. Try clearing your filter or search query.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.25) }}
                className="group glass-card rounded-2xl overflow-hidden flex flex-col"
              >
                <Link
                  to={`/projects/${project.slug}`}
                  className="relative block overflow-hidden"
                >
                  {project.cover_image_url ? (
                    <img
                      src={resolveAssetUrl(project.cover_image_url)}
                      alt={project.title}
                      loading="lazy"
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <ProjectCoverPlaceholder
                      title={project.title}
                      category={project.category}
                      slug={project.slug}
                    />
                  )}

                  {project.is_featured && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold bg-amber-500/90 text-slate-950 shadow">
                      <Star className="w-3 h-3 fill-current" />
                      FEATURED
                    </span>
                  )}

                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-mono bg-obsidian/80 text-electric-cyan border border-white/10 backdrop-blur-md">
                    {project.status}
                  </span>
                </Link>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-electric-blue dark:text-electric-cyan">
                      {project.category}
                    </div>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="block font-display text-lg font-bold text-slate-900 dark:text-white group-hover:text-electric-blue dark:group-hover:text-electric-cyan transition-colors"
                    >
                      {project.title}
                    </Link>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {project.tagline || project.description}
                    </p>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(project.tech_stack || []).slice(0, 4).map((tech, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                        >
                          {tech}
                        </span>
                      ))}
                      {(project.tech_stack || []).length > 4 && (
                        <span className="px-2 py-1 text-[11px] font-mono text-slate-400">
                          +{project.tech_stack.length - 4}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-white/10">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric-blue dark:text-electric-cyan hover:underline"
                      >
                        <span>View Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>

                      <div className="flex items-center gap-2">
                        {project.github_url && (
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                            aria-label="GitHub Repository"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {project.live_demo_url && (
                          <a
                            href={project.live_demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-electric-cyan hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                            aria-label="Live Demo"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
