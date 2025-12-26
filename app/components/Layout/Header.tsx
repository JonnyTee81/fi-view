'use client';

interface HeaderProps {
  monthlyIncome: number;
}

export default function Header({ monthlyIncome }: HeaderProps) {
  return (
    <header className="p-6" style={{ borderBottom: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Budget Flow</h1>
        <div className="text-right">
          <div className="text-sm text-zinc-400">Monthly Income</div>
          <div className="text-2xl font-bold" style={{ color: 'var(--accent-green)' }}>
            ${monthlyIncome.toLocaleString()}
          </div>
        </div>
      </div>
    </header>
  );
}
