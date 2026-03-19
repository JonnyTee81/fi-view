'use client';

import { useState, useRef, useEffect } from 'react';
import { Category } from '@/lib/types/categories';
import { Filter, X, ChevronDown } from 'lucide-react';

interface Props {
  categories: Category[];
  excluded: Set<string>;
  onChange: (excluded: Set<string>) => void;
}

export default function CategoryExcludeDropdown({ categories, excluded, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Build unique group list from active categories
  const groups = Array.from(
    new Set(
      categories
        .filter((c) => !c.hideFromReports && c.type !== 'Transfer')
        .map((c) => c.group)
    )
  ).sort();

  const toggle = (name: string) => {
    const next = new Set(excluded);
    if (next.has(name)) {
      next.delete(name);
    } else {
      next.add(name);
    }
    onChange(next);
  };

  const clearAll = () => onChange(new Set());

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const count = excluded.size;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors text-sm ${
          count > 0
            ? 'bg-amber-500/10 border-amber-500/50 text-amber-400'
            : 'bg-slate-800/50 border-slate-700/50 text-white hover:border-slate-600'
        }`}
      >
        <Filter className="w-4 h-4" />
        <span className="font-medium">
          {count > 0 ? `${count} hidden` : 'Hide Categories'}
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 z-30 w-64 rounded-lg bg-slate-900 border border-slate-700/50 shadow-xl overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/50">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Hide from Sankey</span>
            {count > 0 && (
              <button onClick={clearAll} className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1">
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          <div className="p-2 max-h-64 overflow-y-auto space-y-1">
            {groups.map((group) => {
              const isExcluded = excluded.has(group);
              return (
                <label
                  key={group}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors ${
                    isExcluded ? 'bg-amber-500/10 text-amber-300' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isExcluded}
                    onChange={() => toggle(group)}
                    className="w-4 h-4 rounded bg-slate-800 border-slate-600 text-amber-500 focus:ring-amber-500 focus:ring-offset-slate-900"
                  />
                  <span className="text-sm">{group}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
