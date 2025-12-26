'use client';

interface Props {
  onLoadSample: () => void;
}

export default function SampleDataButton({ onLoadSample }: Props) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onLoadSample}
        className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors"
        style={{ background: 'var(--accent-green)' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#059669';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'var(--accent-green)';
        }}
      >
        Load Sample Data
      </button>
      <span className="text-sm text-zinc-400">
        Try the visualizer with demo data
      </span>
    </div>
  );
}
