import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Code2 } from 'lucide-react';
import type { Skill, SkillProficiency } from '../types/portfolio';

interface Props {
  skills: Skill[];
}

const PROFICIENCY_STYLE: Record<SkillProficiency, string> = {
  Advanced:
    'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
  Intermediate:
    'bg-electric-blue/15 text-electric-blue dark:text-cyan-300 border-electric-blue/30',
  Beginner:
    'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
  'Currently Learning':
    'bg-electric-violet/15 text-electric-violet dark:text-violet-300 border-electric-violet/35',
};

export function SkillsSection({ skills }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category)));
    return ['All', ...unique];
  }, [skills]);

  const grouped = useMemo(() => {
    const filtered =
      selectedCategory === 'All'
        ? skills
        : skills.filter((s) => s.category === selectedCategory);
    const map = new Map<string, Skill[]>();
    for (const s of filtered) {
      const arr = map.get(s.category) || [];
      arr.push(s);
      map.set(s.category, arr);
    }
    return Array.from(map.entries());
  }, [skills, selectedCategory]);

  return (
    <section
      id="skills"
      className="py-20 border-t border-slate-200/70 dark:border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-electric-blue dark:text-electric-cyan">
              <Code2 className="w-3.5 h-3.5" />
              Technical Arsenal
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              Skills &amp; Technologies
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Honest proficiency tracking across software engineering, AI, security, and creative technology.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-electric-blue to-electric-cyan text-white shadow-glow'
                  : 'glass-card text-slate-600 dark:text-slate-300 hover:text-electric-blue dark:hover:text-electric-cyan'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grouped Skill Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {grouped.map(([category, list]) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35 }}
              className="glass-card rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 pb-3">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {category}
                </h3>
                <span className="text-xs font-mono text-slate-400">
                  {list.length} {list.length === 1 ? 'skill' : 'skills'}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {list.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                      {skill.name}
                    </span>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-mono border ${
                        PROFICIENCY_STYLE[skill.proficiency]
                      }`}
                    >
                      {skill.proficiency}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
