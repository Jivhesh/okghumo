import {
  ShieldOff,
  Zap,
  Flame,
  TrendingDown,
  Clock,
  ArrowRight,
  Skull,
  Sparkles,
} from 'lucide-react';

export default function Dashboard({
  tasksAvoided,
  xp,
  streak,
  productivityPercentage,
  activity,
  tasks,
  onNavigate,
}) {
  const stats = [
    {
      label: 'Tasks Avoided',
      value: tasksAvoided,
      sub: 'Responsibilities successfully dodged',
      icon: ShieldOff,
      accent: 'from-purple-500/20 to-purple-500/5 border-purple-500/25 text-purple-400',
    },
    {
      label: 'Procrastination XP',
      value: xp.toLocaleString(),
      sub: 'Earned by doing literally nothing',
      icon: Zap,
      accent: 'from-indigo-500/20 to-indigo-500/5 border-indigo-500/25 text-indigo-400',
    },
    {
      label: 'Current Streak',
      value: `${streak}`,
      sub: streak > 0 ? 'Consecutive tasks ignored' : 'Streak tragically broken',
      icon: Flame,
      accent: 'from-fuchsia-500/20 to-fuchsia-500/5 border-fuchsia-500/25 text-fuchsia-400',
    },
    {
      label: 'Productivity %',
      value: `${productivityPercentage}%`,
      sub:
        productivityPercentage <= 15
          ? 'Dangerously optimal laziness'
          : 'Careful, you are getting things done',
      icon: TrendingDown,
      accent: 'from-emerald-500/15 to-emerald-500/5 border-emerald-500/20 text-emerald-400',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#191627] via-[#13131d] to-[#111118] border border-purple-500/20 p-6 sm:p-8">
        <div className="absolute -top-24 -right-24 h-56 w-56 rounded-full bg-purple-600/15 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/15 text-purple-300 border border-purple-500/25 mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              Peak Non-Performance
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Don&apos;t get things done.
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 mt-1">
              Get rewarded for not getting them done. You currently have{' '}
              <span className="text-purple-300 font-semibold">{tasks.length}</span>{' '}
              {tasks.length === 1 ? 'task' : 'tasks'} waiting to be ignored.
            </p>
          </div>
          <button
            onClick={() => onNavigate('tasks')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-purple-600/25 transition-all cursor-pointer shrink-0"
          >
            Avoid a Task
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl bg-[#13131c] border border-white/10 p-5 hover:border-purple-500/30 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  {stat.label}
                </span>
                <div
                  className={`h-9 w-9 rounded-xl bg-gradient-to-br border flex items-center justify-center ${stat.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="text-3xl font-bold font-mono text-white tracking-tight">
                {stat.value}
              </div>
              <p className="text-xs text-zinc-500 mt-1.5">{stat.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl bg-[#13131c] border border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-purple-400" />
            <h3 className="text-base font-semibold text-white">Recent Activity</h3>
          </div>
          <span className="text-xs text-zinc-500">Live avoidance log</span>
        </div>

        {activity.length === 0 ? (
          <div className="text-center py-10 text-zinc-500 text-sm">
            No recent activity. You&apos;re even procrastinating on procrastinating.
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {activity.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      item.type === 'avoided'
                        ? 'bg-purple-400'
                        : item.type === 'funeral'
                          ? 'bg-rose-500'
                          : 'bg-indigo-400'
                    }`}
                  />
                  <span className="text-zinc-200 truncate">{item.message}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`font-mono text-xs px-2 py-0.5 rounded-md ${
                      item.type === 'funeral'
                        ? 'bg-rose-500/15 text-rose-300'
                        : item.xpDelta.startsWith('+')
                          ? 'bg-purple-500/15 text-purple-300'
                          : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    {item.type === 'funeral' && <Skull className="inline h-3 w-3 mr-1" />}
                    {item.xpDelta}
                  </span>
                  <span className="text-xs text-zinc-500 w-16 text-right">{item.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
