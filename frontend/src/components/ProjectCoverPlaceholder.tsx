import { Cpu, Gamepad2, Globe, Leaf, Radio, ShoppingBag, Sparkles } from 'lucide-react';

interface Props {
  title: string;
  category: string;
  slug?: string;
  className?: string;
}

export function ProjectCoverPlaceholder({
  title,
  category,
  slug = '',
  className = 'h-48',
}: Props) {
  const lower = `${category} ${slug} ${title}`.toLowerCase();

  let gradient = 'from-electric-blue/25 via-charcoal to-electric-violet/25';
  let Icon = Globe;
  let badge = 'SOFTWARE SYSTEM';

  if (lower.includes('game') || lower.includes('murugan')) {
    gradient = 'from-amber-500/20 via-charcoal to-rose-600/25';
    Icon = Gamepad2;
    badge = 'GAME DIRECTION & LORE';
  } else if (lower.includes('ai') || lower.includes('assistant')) {
    gradient = 'from-electric-cyan/25 via-charcoal to-electric-violet/30';
    Icon = Sparkles;
    badge = 'AI SYSTEM';
  } else if (lower.includes('mesh') || lower.includes('sih') || lower.includes('disaster')) {
    gradient = 'from-rose-500/20 via-charcoal to-electric-cyan/25';
    Icon = Radio;
    badge = 'MESH NETWORK';
  } else if (lower.includes('agri') || lower.includes('harvest') || lower.includes('ecoclub')) {
    gradient = 'from-emerald-500/20 via-charcoal to-electric-cyan/20';
    Icon = Leaf;
    badge = 'DIGITAL ECOSYSTEM';
  } else if (lower.includes('commerce') || lower.includes('rose')) {
    gradient = 'from-pink-500/20 via-charcoal to-violet-500/25';
    Icon = ShoppingBag;
    badge = 'E-COMMERCE PLATFORM';
  } else {
    Icon = Cpu;
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-br ${gradient} bg-charcoal flex items-center justify-center ${className}`}
    >
      <div className="absolute inset-0 bg-grid-pattern opacity-40" />
      <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-electric-blue/20 blur-2xl" />
      <div className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-electric-violet/20 blur-2xl" />
      <div className="relative z-10 flex flex-col items-center gap-2.5 px-4 text-center">
        <div className="w-12 h-12 rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md flex items-center justify-center text-electric-cyan shadow-glow-cyan">
          <Icon className="w-6 h-6" />
        </div>
        <span className="text-[10px] font-mono tracking-[0.22em] text-slate-300/80 uppercase">
          {badge}
        </span>
      </div>
    </div>
  );
}
