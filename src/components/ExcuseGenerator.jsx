import { useState } from 'react';
import { Sparkles, Copy, Check, RefreshCw } from 'lucide-react';
import { EXCUSES } from '../data/mockData';

const CATEGORIES = Object.keys(EXCUSES);

export default function ExcuseGenerator({ onGenerate }) {
  const [category, setCategory] = useState('College');
  const [currentExcuse, setCurrentExcuse] = useState(EXCUSES.College[0]);
  const [copied, setCopied] = useState(false);

  const generateExcuse = (selectedCategory = category) => {
    const pool = EXCUSES[selectedCategory];
    const candidates = pool.filter((item) => item !== currentExcuse);
    const next = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    setCurrentExcuse(next);
    setCopied(false);
    onGenerate(selectedCategory);
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    const pool = EXCUSES[cat];
    setCurrentExcuse(pool[Math.floor(Math.random() * pool.length)]);
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentExcuse);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is restricted
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Excuse Generator</h2>
        <p className="text-sm text-zinc-400">
          Artisanal, locally-sourced excuses. Zero AI, 100% plausible deniability.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-[#13131c] text-zinc-400 border border-white/10 hover:text-zinc-200 hover:border-white/20'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Excuse Card */}
      <div className="rounded-2xl bg-gradient-to-br from-[#171524] to-[#12121a] border border-purple-500/25 p-6 sm:p-10 text-center space-y-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/25 text-xs font-medium">
          <Sparkles className="h-3.5 w-3.5" />
          {category} Excuse
        </div>

        <blockquote className="text-xl sm:text-2xl font-semibold text-white leading-relaxed max-w-2xl mx-auto">
          &ldquo;{currentExcuse}&rdquo;
        </blockquote>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => generateExcuse(category)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-purple-600/25 transition-all cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Generate New Excuse (+5 XP)
          </button>

          <button
            onClick={handleCopy}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-sm font-medium transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                Copied to Clipboard
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-zinc-400" />
                Copy Excuse
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
