import { Skull, Flame, RotateCcw } from 'lucide-react';

export default function ProductivityFuneral({ fallenTask, onReturn }) {
  if (!fallenTask) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#07070b]/95 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in">
      <div className="max-w-lg w-full rounded-3xl bg-gradient-to-b from-[#18121e] to-[#100e14] border border-rose-500/30 p-8 text-center shadow-2xl shadow-rose-950/50 space-y-6">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center animate-float-slow">
          <Skull className="h-8 w-8 text-rose-400" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-[0.25em] text-rose-400">
            In Loving Memory of Your Free Time
          </p>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Productivity Funeral
          </h2>
        </div>

        <div className="rounded-2xl bg-black/40 border border-white/10 p-5 space-y-2">
          <p className="text-xs text-zinc-400">You tragically &amp; accidentally completed:</p>
          <p className="text-lg font-semibold text-rose-200">&ldquo;{fallenTask.title}&rdquo;</p>
          <div className="pt-2 flex items-center justify-center gap-4 text-xs font-mono">
            <span className="text-rose-400">-50 XP Penalty</span>
            <span className="text-zinc-600">•</span>
            <span className="text-rose-400 inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5" />
              Streak Reset to 0
            </span>
          </div>
        </div>

        <p className="text-sm text-zinc-400 leading-relaxed">
          We gather here today to mourn a perfectly good opportunity to do nothing. Please take a
          moment of silence, then return to your regularly scheduled avoidance.
        </p>

        <button
          onClick={onReturn}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-purple-600/25 transition-all cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Return to Procrastination
        </button>
      </div>
    </div>
  );
}
