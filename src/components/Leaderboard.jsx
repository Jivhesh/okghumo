import { useState } from 'react';
import { Trophy, Flame, Edit3, Check } from 'lucide-react';
import { LEADERBOARD_CHAMPIONS } from '../data/mockData';

export default function Leaderboard({ username, xp, streak, onUpdateUsername }) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(username);

  const entries = [
    ...LEADERBOARD_CHAMPIONS.map((c) => ({ ...c, isUser: false })),
    {
      id: 'current-user',
      username,
      title: 'Active Procrastinator',
      xp,
      streak,
      isUser: true,
    },
  ].sort((a, b) => b.xp - a.xp);

  const handleSave = (e) => {
    e.preventDefault();
    if (draftName.trim()) {
      onUpdateUsername(draftName);
    }
    setEditing(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Leaderboard</h2>
          <p className="text-sm text-zinc-400">
            Global rankings of elite responsibility dodgers.
          </p>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="flex items-center gap-2">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              maxLength={28}
              className="px-3 py-1.5 rounded-xl bg-[#13131c] border border-purple-500/50 text-sm text-white focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white cursor-pointer"
            >
              <Check className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <button
            onClick={() => {
              setDraftName(username);
              setEditing(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#13131c] hover:bg-white/5 border border-white/10 text-xs font-medium text-zinc-300 self-start sm:self-auto cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5 text-purple-400" />
            Rename Yourself
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-[#13131c] border border-white/10 overflow-hidden">
        <div className="divide-y divide-white/5">
          {entries.map((entry, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={entry.id}
                className={`px-5 py-4 flex items-center justify-between gap-4 transition-colors ${
                  entry.isUser
                    ? 'bg-gradient-to-r from-purple-500/15 to-indigo-500/10 border-l-2 border-l-purple-400'
                    : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center font-mono text-sm font-bold shrink-0 ${
                      rank === 1
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : rank === 2
                          ? 'bg-zinc-400/20 text-zinc-200 border border-zinc-400/30'
                          : rank === 3
                            ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                            : 'bg-white/5 text-zinc-400 border border-white/10'
                    }`}
                  >
                    {rank === 1 ? <Trophy className="h-4 w-4" /> : `#${rank}`}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white truncate">{entry.username}</span>
                      {entry.isUser && (
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-purple-500/25 text-purple-200 border border-purple-400/30">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 truncate">{entry.title}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-zinc-400">
                    <Flame className="h-3.5 w-3.5 text-fuchsia-400" />
                    {entry.streak}
                  </span>
                  <span className="font-mono text-sm font-bold text-purple-300">
                    {entry.xp.toLocaleString()} XP
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
