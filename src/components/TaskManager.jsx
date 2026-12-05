import { useState } from 'react';
import { Plus, ShieldCheck, Skull, Sparkles, Tag } from 'lucide-react';

const CATEGORIES = ['Work', 'College', 'Assignments', 'Life'];

export default function TaskManager({ tasks, onAddTask, onAvoidTask, onCompleteAccidentally }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Work');
  const [xp, setXp] = useState(100);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title, category, xp);
    setTitle('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Task Manager</h2>
          <p className="text-sm text-zinc-400">
            Add responsibilities below, then bravely refuse to do them.
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 self-start sm:self-auto">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} pending avoidance
        </span>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[#13131c] border border-white/10 p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Reply to that email from 3 weeks ago..."
            className="md:col-span-6 px-4 py-2.5 rounded-xl bg-[#0b0b10] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500/60"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#0b0b10] border border-white/10 text-sm text-zinc-200 focus:outline-none focus:border-purple-500/60"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={xp}
            onChange={(e) => setXp(Number(e.target.value))}
            className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#0b0b10] border border-white/10 text-sm text-zinc-200 focus:outline-none focus:border-purple-500/60"
          >
            <option value={50}>+50 XP (Mild chore)</option>
            <option value={100}>+100 XP (Standard dread)</option>
            <option value={150}>+150 XP (Major deadline)</option>
            <option value={250}>+250 XP (Existential crisis)</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-md shadow-purple-600/20 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add to Ignore List
          </button>
        </div>
      </form>

      {/* Task List */}
      {tasks.length === 0 ? (
        <div className="rounded-2xl bg-[#13131c] border border-dashed border-white/15 p-12 text-center">
          <div className="h-12 w-12 rounded-2xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="h-6 w-6 text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">Zero responsibilities left</h3>
          <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
            You&apos;ve avoided everything. Go take a well-deserved nap, or add more tasks just to
            ignore them.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl bg-[#13131c] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-purple-500/25 transition-colors"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/5 text-zinc-300 border border-white/10">
                    <Tag className="h-3 w-3 text-purple-400" />
                    {task.category}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/25">
                    +{task.xp} XP
                  </span>
                  <span className="text-xs text-zinc-500">{task.createdAt}</span>
                </div>
                <h4 className="text-base font-medium text-white break-words">{task.title}</h4>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => onAvoidTask(task.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 border border-purple-500/30 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-purple-400" />
                  Avoid Successfully
                </button>
                <button
                  onClick={() => onCompleteAccidentally(task.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                >
                  <Skull className="h-4 w-4 text-rose-400" />
                  Accidentally Completed
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
