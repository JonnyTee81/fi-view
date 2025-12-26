'use client';

import { useState } from 'react';

type NavItem = {
  id: string;
  label: string;
  icon: string;
  href: string;
};

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState('budget');

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', href: '/dashboard' },
    { id: 'investments', label: 'Investments', icon: '📈', href: '/investments' },
    { id: 'goals', label: 'Goals', icon: '🎯', href: '/goals' },
    { id: 'budget', label: 'Budget', icon: '💰', href: '/budget' },
    { id: 'transactions', label: 'Transactions', icon: '📝', href: '/transactions' },
    { id: 'bills', label: 'Bills', icon: '📄', href: '/bills' },
  ];

  const accountSections = [
    { id: 'cash', label: 'CASH', amount: '$14,827', change: '-0.5%', positive: false },
    { id: 'portfolio', label: 'PORTFOLIO', amount: '$189,423', change: '+2.1%', positive: true },
    { id: 'credit', label: 'CREDIT CARDS', amount: '$8,291', change: '', positive: null },
    { id: 'loans', label: 'LOANS', amount: '$2,776', change: '+8%', positive: false },
  ];

  return (
    <aside className="w-64 h-screen flex flex-col" style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--border)' }}>
      {/* Logo */}
      <div className="p-6">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'var(--accent-green)' }}
          >
            <span className="text-white font-bold text-sm">A</span>
          </div>
          <span className="text-white font-semibold">Agora</span>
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

      {/* Accounts Section */}
      <div className="px-3 pb-6">
        <h3 className="text-xs font-semibold text-zinc-500 mb-3 px-3">Accounts</h3>
        {accountSections.map((section) => (
          <div
            key={section.id}
            className="px-3 py-2 mb-1 rounded-lg cursor-pointer transition-colors"
            style={{ background: 'transparent' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--sidebar-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">{section.label}</span>
              <span className="text-xs text-zinc-500">›</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-white">{section.amount}</span>
              {section.change && (
                <span
                  className={`text-xs ${
                    section.positive ? 'text-green-500' : 'text-red-500'
                  }`}
                >
                  {section.change}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
