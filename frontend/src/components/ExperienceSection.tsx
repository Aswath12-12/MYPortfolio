import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  GraduationCap,
  Shield,
  Terminal,
  X,
} from 'lucide-react';
import type { Education, Experience, Internship } from '../types/portfolio';

interface Props {
  internships: Internship[];
  experiences: Experience[];
  education: Education[];
}

export function ExperienceSection({
  internships,
  experiences,
  education,
}: Props) {
  const [previewMedia, setPreviewMedia] = useState<{
    url: string;
    title: string;
  } | null>(null);

  return (
    <section
      id="experience"
      className="py-20 border-t border-slate-200/70 dark:border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Internship & Experience */}
        <div className="space-y-8">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
              <Briefcase className="w-3.5 h-3.5" />
              Professional Experience &amp; Internship
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              Industry Training &amp; Engineering
            </h2>
          </div>

          <div className="space-y-6">
            {internships.map((intern) => (
              <motion.div
                key={intern.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4 }}
                className="glass-card rounded-3xl p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-200/70 dark:border-white/10 pb-6">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-blue/10 text-electric-blue dark:text-electric-cyan text-xs font-mono">
                      <span>{intern.title || 'Internship'}</span>
                      {intern.year && <span>• {intern.year}</span>}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {intern.position}
                    </h3>
                    <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-electric-cyan shrink-0" />
                      <span>{intern.organization}</span>
                    </p>
                    {intern.technical_role && (
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        Technical Role: {intern.technical_role}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 lg:text-right">
                    {intern.duration && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono">
                        <Calendar className="w-3.5 h-3.5 text-electric-blue" />
                        {intern.duration}
                      </span>
                    )}
                    {intern.training_structure && (
                      <span className="px-3 py-1.5 rounded-xl bg-electric-violet/10 border border-electric-violet/25 text-xs font-mono text-electric-violet dark:text-violet-300">
                        {intern.training_structure}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {intern.description}
                </p>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 p-5 space-y-3">
                    <div className="flex items-center gap-2 font-display font-semibold text-sm text-electric-blue dark:text-electric-cyan">
                      <Terminal className="w-4 h-4" />
                      <span>Technical Experience</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(intern.technical_experience || []).map((item, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-charcoal border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 p-5 space-y-3">
                    <div className="flex items-center gap-2 font-display font-semibold text-sm text-electric-violet">
                      <Shield className="w-4 h-4" />
                      <span>Cybersecurity Exposure</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(intern.cybersecurity_exposure || []).map((item, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-charcoal border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {(intern.mentor_note || intern.takeaways) && (
                  <div className="rounded-2xl bg-gradient-to-r from-electric-blue/10 via-transparent to-electric-violet/10 border border-electric-blue/20 p-5 space-y-2">
                    {intern.mentor_note && (
                      <p className="text-xs font-mono text-electric-blue dark:text-electric-cyan">
                        Mentorship: {intern.mentor_note}
                      </p>
                    )}
                    {intern.takeaways && (
                      <p className="text-sm text-slate-700 dark:text-slate-200 italic">
                        "{intern.takeaways}"
                      </p>
                    )}
                  </div>
                )}

                {(intern.certificate_url || intern.photo_url) && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {intern.certificate_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewMedia({
                            url: intern.certificate_url,
                            title: `${intern.organization} — Certificate`,
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-card text-xs font-semibold text-electric-blue dark:text-electric-cyan"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View Internship Certificate
                      </button>
                    )}
                    {intern.photo_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewMedia({
                            url: intern.photo_url,
                            title: `${intern.organization} — Photo`,
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-card text-xs font-semibold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View Internship Photo
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            ))}

            {/* Additional General Experiences (added via Admin) */}
            {experiences.map((exp) => (
              <div key={exp.id} className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {exp.title}
                    </h3>
                    <p className="text-sm text-electric-blue dark:text-electric-cyan font-medium">
                      {exp.organization} {exp.role ? `• ${exp.role}` : ''}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {[exp.start_date, exp.end_date].filter(Boolean).join(' – ')}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {exp.description}
                </p>
                {exp.highlights?.length > 0 && (
                  <ul className="list-disc list-inside text-sm text-slate-600 dark:text-slate-300 space-y-1">
                    {exp.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Academic Education Timeline */}
        <div id="education" className="space-y-8">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
              <GraduationCap className="w-3.5 h-3.5" />
              Education
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              Academic Journey
            </h2>
          </div>

          <div className="relative pl-6 border-l-2 border-electric-blue/30 space-y-8">
            {education.map((edu) => (
              <div key={edu.id} className="relative glass-card rounded-2xl p-6 sm:p-7 space-y-4">
                <span className="absolute -left-[33px] top-7 w-4 h-4 rounded-full bg-electric-cyan border-4 border-white dark:border-obsidian shadow-glow-cyan" />

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-electric-blue/15 text-electric-blue dark:text-electric-cyan mb-2">
                      {edu.current_level}
                    </span>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {edu.institution}
                    </h3>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mt-0.5">
                      {edu.degree || `Department of ${edu.department}`}
                    </p>
                  </div>
                  {(edu.start_year || edu.end_year) && (
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {[edu.start_year, edu.end_year].filter(Boolean).join(' – ')}
                    </span>
                  )}
                </div>

                {edu.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {edu.description}
                  </p>
                )}

                <div className="grid md:grid-cols-2 gap-5 pt-2">
                  {edu.courses?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Key Coursework
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {edu.courses.map((c, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg text-xs bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {edu.milestones?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Academic Milestones
                      </p>
                      <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                        {edu.milestones.map((m, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-electric-cyan mt-2 shrink-0" />
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Media Preview Modal */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPreviewMedia(null)}
        >
          <div
            className="bg-charcoal border border-white/15 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <h4 className="font-display font-semibold text-white text-sm">
                {previewMedia.title}
              </h4>
              <button
                type="button"
                onClick={() => setPreviewMedia(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 flex items-center justify-center">
              {previewMedia.url.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={previewMedia.url}
                  title={previewMedia.title}
                  className="w-full h-[72vh] rounded-lg bg-white"
                />
              ) : (
                <img
                  src={previewMedia.url}
                  alt={previewMedia.title}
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
