'use client';

import { ReactNode } from 'react';

interface HeaderProps {
  onLoadSampleData: () => void;
  alertComponent?: ReactNode;
}

export default function Header({ onLoadSampleData, alertComponent }: HeaderProps) {
  return (
    <header className="p-6" style={{ borderBottom: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Cash Flow</h1>
        <div className="flex items-center gap-3">
          {alertComponent}
          <button
            onClick={onLoadSampleData}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              background: 'var(--accent-green)',
              color: 'white'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
          >
            Load Sample Data
          </button>
        </div>
      </div>
    </header>
  );
}
