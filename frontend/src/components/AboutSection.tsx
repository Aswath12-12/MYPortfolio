import { motion } from 'framer-motion';
import { BookOpen, Compass, Cpu, Lightbulb, Target, User } from 'lucide-react';
import type { Profile } from '../types/portfolio';

interface Props {
  profile: Profile | null;
}

export function AboutSection({ profile }: Props) {
  if (!profile) return null;

  return (
    <section id="about" className="py-20 border-t border-slate-200/70 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="space-y-10"
        >
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
              <User className="w-3.5 h-3.5" />
              About Me
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              {profile.full_name}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              {profile.academic_status} • Department of {profile.department} •{' '}
              {profile.institution}
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Journey & Philosophy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="glass-card rounded-2xl p-6 sm:p-7 space-y-3">
                <div className="flex items-center gap-2.5 text-electric-blue dark:text-electric-cyan font-display font-semibold text-lg">
                  <Compass className="w-5 h-5" />
                  <h3>My Journey</h3>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {profile.about_journey}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="glass-card rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-electric-violet font-display font-semibold">
                    <Lightbulb className="w-5 h-5" />
                    <h3>Development Philosophy</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {profile.about_philosophy}
                  </p>
                </div>

                <div className="glass-card rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-electric-cyan font-display font-semibold">
                    <Target className="w-5 h-5" />
                    <h3>Future Goals</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {profile.about_goals}
                  </p>
                </div>
              </div>
            </div>

            {/* Interests & Currently Learning */}
            <div className="lg:col-span-5 space-y-6">
              <div className="glass-card rounded-2xl p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-2.5 text-electric-blue dark:text-electric-cyan font-display font-semibold text-lg">
                  <Cpu className="w-5 h-5" />
                  <h3>Core Interests</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(profile.about_interests || []).map((interest, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6 sm:p-7 space-y-3 border-l-4 border-l-electric-cyan">
                <div className="flex items-center gap-2.5 text-emerald-500 dark:text-emerald-400 font-display font-semibold">
                  <BookOpen className="w-5 h-5" />
                  <h3>Currently Learning</h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {profile.currently_learning}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
