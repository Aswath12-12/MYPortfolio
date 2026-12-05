import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, ExternalLink, MapPin, Star, Trophy, X } from 'lucide-react';
import type { Achievement } from '../types/portfolio';

interface Props {
  achievements: Achievement[];
}

export function AchievementsSection({ achievements }: Props) {
  const [certPreview, setCertPreview] = useState<{
    url: string;
    title: string;
  } | null>(null);

  return (
    <section
      id="achievements"
      className="py-20 border-t border-slate-200/70 dark:border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
            <Trophy className="w-3.5 h-3.5" />
            Achievements &amp; Awards
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
            Recognitions &amp; Milestones
          </h2>
        </div>

        {/* Award Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map((ach, idx) => (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className={`glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4 ${
                ach.is_featured
                  ? 'border-electric-blue/40 dark:border-electric-cyan/35'
                  : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-electric-blue/20 to-electric-cyan/20 border border-electric-cyan/30 flex items-center justify-center text-amber-400">
                    <Award className="w-5 h-5" />
                  </div>
                  {ach.is_featured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-500 dark:text-amber-300 border border-amber-500/30">
                      <Star className="w-3 h-3 fill-current" />
                      FEATURED
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-electric-blue dark:text-electric-cyan">
                    {ach.category || 'Achievement'}
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {ach.title}
                  </h3>
                  {ach.subtitle && (
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                      {ach.subtitle}
                    </p>
                  )}
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {ach.description}
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-200/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                {ach.location && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-electric-cyan" />
                    <span>{ach.location}</span>
                  </div>
                )}
                {ach.certificate_code && (
                  <div className="font-mono text-slate-600 dark:text-slate-300">
                    Certificate Code: {ach.certificate_code}
                  </div>
                )}
                {ach.completion_date && (
                  <div className="font-mono">Date: {ach.completion_date}</div>
                )}

                {(ach.certificate_url || ach.verification_url) && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {ach.certificate_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setCertPreview({
                            url: ach.certificate_url,
                            title: ach.title,
                          })
                        }
                        className="inline-flex items-center gap-1 text-electric-blue dark:text-electric-cyan font-semibold hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Certificate
                      </button>
                    )}
                    {ach.verification_url && (
                      <a
                        href={ach.verification_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-electric-violet font-semibold hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Verify
                      </a>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Achievement Timeline */}
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-6">
            Achievement Timeline
          </h3>
          <div className="relative pl-6 border-l border-electric-blue/30 space-y-6">
            {achievements.map((ach) => (
              <div key={`tl-${ach.id}`} className="relative">
                <span className="absolute -left-[29px] top-1.5 w-3 h-3 rounded-full bg-electric-blue border-2 border-white dark:border-obsidian" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-display font-semibold text-slate-900 dark:text-white text-sm sm:text-base">
                    {ach.title}
                  </h4>
                  <span className="text-xs font-mono text-electric-cyan">
                    {ach.completion_date || ach.recognition}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {ach.innovation || ach.location || ach.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {certPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setCertPreview(null)}
        >
          <div
            className="bg-charcoal border border-white/15 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <h4 className="font-display font-semibold text-white text-sm">
                {certPreview.title}
              </h4>
              <button
                type="button"
                onClick={() => setCertPreview(null)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 flex items-center justify-center">
              {certPreview.url.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={certPreview.url}
                  title={certPreview.title}
                  className="w-full h-[72vh] rounded-lg bg-white"
                />
              ) : (
                <img
                  src={certPreview.url}
                  alt={certPreview.title}
                  className="max-h-[75vh] w-auto rounded-lg object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
