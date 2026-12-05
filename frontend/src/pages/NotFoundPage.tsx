import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-obsidian text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-40" />
      <div className="relative z-10 glass-card rounded-3xl p-10 max-w-md w-full text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-electric-blue/15 border border-electric-blue/30 flex items-center justify-center text-electric-cyan">
          <Compass className="w-8 h-8" />
        </div>
        <div>
          <p className="font-mono text-sm text-electric-cyan tracking-widest">
            ERROR 404
          </p>
          <h1 className="font-display text-3xl font-bold text-white mt-1">
            Route Not Found
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            The page you requested does not exist on ASWATH.DEV.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-blue to-electric-cyan text-white text-sm font-semibold shadow-glow"
        >
          <ArrowLeft className="w-4 h-4" />
          Return Home
        </Link>
      </div>
    </div>
  );
}
