'use client';

import { useState } from 'react';

type NavItem = {
  id: string;
  label: string;
  icon: string;
  href: string;
};

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState('cashflow');

  const navItems: NavItem[] = [
    { id: 'cashflow', label: 'Cash Flow', icon: '💰', href: '/cashflow' },
  ];

  return (
    <aside className="w-64 h-screen flex flex-col" style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--border)' }}>
      {/* Logo */}
      <div className="p-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: 'var(--accent-green)' }}
            >
              <span className="text-white font-bold text-sm">V</span>
            </div>
            <span className="text-white font-semibold">VizFlow</span>
          </div>
          <span className="text-xs text-zinc-500 ml-10">Visualize your money</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveItem(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition-colors ${
              activeItem === item.id
                ? 'sidebar-active'
                : 'text-zinc-400 hover:text-white'
            }`}
            style={
              activeItem === item.id
                ? {}
                : { background: 'transparent' }
            }
            onMouseEnter={(e) => {
              if (activeItem !== item.id) {
                e.currentTarget.style.background = 'var(--sidebar-hover)';
              }
            }}
            onMouseLeave={(e) => {
              if (activeItem !== item.id) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
