import { motion } from 'framer-motion';
import { Award, CheckCircle2, Users } from 'lucide-react';
import type { LeadershipRole } from '../types/portfolio';

interface Props {
  roles: LeadershipRole[];
}

export function LeadershipSection({ roles }: Props) {
  return (
    <section
      id="leadership"
      className="py-20 border-t border-slate-200/70 dark:border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
            <Users className="w-3.5 h-3.5" />
            Leadership &amp; Responsibilities
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
            Student Leadership &amp; Coordination
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            {roles.map((role, idx) => (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="glass-card rounded-2xl p-6 sm:p-7 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-electric-blue/15 text-electric-blue dark:text-electric-cyan mb-2">
                      <Award className="w-3.5 h-3.5" />
                      {role.academic_level || 'Leadership'}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {role.position}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                      {role.department} • {role.institution}
                    </p>
                  </div>

                  {(role.start_date || role.end_date) && (
                    <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-500 dark:text-slate-300">
                      {[role.start_date, role.end_date].filter(Boolean).join(' – ')}
                    </span>
                  )}
                </div>

                {role.photo_url && (
                  <img
                    src={role.photo_url}
                    alt={role.position}
                    loading="lazy"
                    className="w-full h-56 object-cover rounded-xl border border-white/10"
                  />
                )}

                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {role.description}
                </p>

                {role.responsibilities && role.responsibilities.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-white/10">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Key Responsibilities
                    </p>
                    <ul className="space-y-2">
                      {role.responsibilities.map((resp, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                        >
                          <CheckCircle2 className="w-4 h-4 text-electric-cyan shrink-0 mt-0.5" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Leadership Timeline */}
          <div className="lg:col-span-5">
            <div className="glass-card rounded-2xl p-6 sm:p-7 h-full">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-6">
                Leadership Timeline
              </h3>
              <div className="relative pl-6 border-l-2 border-electric-violet/35 space-y-6">
                {roles.map((role) => (
                  <div key={`lead-tl-${role.id}`} className="relative">
                    <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-electric-violet border-2 border-white dark:border-obsidian" />
                    <p className="text-xs font-mono text-electric-violet dark:text-violet-300">
                      {role.academic_level || role.start_date}
                    </p>
                    <h4 className="font-display font-semibold text-slate-900 dark:text-white mt-0.5">
                      {role.position}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {role.department}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
