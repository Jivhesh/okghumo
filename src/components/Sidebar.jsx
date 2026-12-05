import {
  LayoutDashboard,
  CheckSquare,
  Sparkles,
  Trophy,
  RotateCcw,
  Ghost,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Task Manager', icon: CheckSquare },
  { id: 'excuses', label: 'Excuse Generator', icon: Sparkles },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
];

export default function Sidebar({ activeTab, setActiveTab, xp, streak, onReset }) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#111118] border-r border-white/10">
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/25">
            <Ghost className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white">DIDN&apos;T</h1>
            <p className="text-[11px] text-zinc-400">Anti-Productivity Suite</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/10 text-purple-300 border border-purple-500/30 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-purple-400' : 'text-zinc-500'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 m-3 rounded-2xl bg-gradient-to-br from-purple-950/50 to-indigo-950/30 border border-purple-500/20">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
            <span>Current XP</span>
            <span className="font-mono text-purple-300 font-semibold">{xp.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Avoidance Streak</span>
            <span className="font-mono text-indigo-300 font-semibold">{streak} tasks</span>
          </div>
        </div>

        <div className="px-4 pb-5">
          <button
            onClick={onReset}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-white/5 border border-white/5 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-[#111118]/90 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
            <Ghost className="h-4 w-4 text-white" />
          </div>
          <span className="font-extrabold tracking-tight text-white">DIDN&apos;T</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/25">
            {xp.toLocaleString()} XP
          </span>
          <button
            onClick={onReset}
            title="Reset Demo Data"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#111118]/95 backdrop-blur-md border-t border-white/10 grid grid-cols-4 px-2 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                isActive ? 'text-purple-300' : 'text-zinc-500'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-purple-400' : ''}`} />
              <span className="truncate max-w-full px-1">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
