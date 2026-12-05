import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Cpu, ExternalLink, MapPin, Sparkles, Video } from 'lucide-react';
import type { PortfolioEvent } from '../types/portfolio';

interface Props {
  events: PortfolioEvent[];
}

export function EventsSection({ events }: Props) {
  const [filter, setFilter] = useState<'all' | 'hackathon' | 'expo'>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return events;
    if (filter === 'hackathon') {
      return events.filter((e) => e.event_type === 'hackathon');
    }
    return events.filter((e) => e.event_type !== 'hackathon');
  }, [events, filter]);

  return (
    <section
      id="events"
      className="py-20 border-t border-slate-200/70 dark:border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
              <Sparkles className="w-3.5 h-3.5" />
              Hackathons &amp; Technical Events
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              Hackathons, Expos &amp; Exhibitions
            </h2>
          </div>

          <div className="flex gap-2">
            {(
              [
                ['all', 'All Events'],
                ['hackathon', 'Hackathons'],
                ['expo', 'Expos & Exhibitions'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filter === key
                    ? 'bg-gradient-to-r from-electric-blue to-electric-cyan text-white shadow-glow'
                    : 'glass-card text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {filtered.map((evt, idx) => (
            <motion.article
              key={evt.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="glass-card rounded-2xl overflow-hidden flex flex-col"
            >
              {evt.cover_image_url && (
                <img
                  src={evt.cover_image_url}
                  alt={evt.title}
                  loading="lazy"
                  className="w-full h-52 object-cover"
                />
              )}

              <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase tracking-wider bg-electric-violet/15 text-electric-violet dark:text-violet-300 border border-electric-violet/25">
                      {evt.event_type}
                    </span>
                    {(evt.year || evt.event_date) && (
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        {evt.event_date || evt.year}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {evt.title}
                  </h3>

                  {evt.role && (
                    <p className="text-xs font-mono text-electric-blue dark:text-electric-cyan">
                      Role: {evt.role}
                    </p>
                  )}

                  {evt.project_name && (
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Showcase: {evt.project_name}
                    </p>
                  )}

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {evt.description}
                  </p>

                  {evt.showcase_items && evt.showcase_items.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-electric-cyan" />
                        Projects &amp; Demos Showcased
                      </p>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {evt.showcase_items.map((item, i) => (
                          <div
                            key={i}
                            className="px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-800 dark:text-slate-200"
                          >
                            {i + 1}. {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {evt.gallery_images && evt.gallery_images.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 pt-2">
                      {evt.gallery_images.map((imgUrl, i) => (
                        <a
                          key={i}
                          href={imgUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block rounded-lg overflow-hidden border border-white/10"
                        >
                          <img
                            src={imgUrl}
                            alt={`${evt.title} ${i + 1}`}
                            loading="lazy"
                            className="w-full h-20 object-cover hover:scale-105 transition-transform"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/70 dark:border-white/10 text-xs">
                  {evt.location ? (
                    <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-electric-cyan" />
                      {evt.location}
                    </span>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-3">
                    {evt.video_url && (
                      <a
                        href={evt.video_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-electric-cyan font-semibold hover:underline"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Demo Video
                      </a>
                    )}
                    {evt.certificate_url && (
                      <a
                        href={evt.certificate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-electric-blue dark:text-electric-cyan font-semibold hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Certificate
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
