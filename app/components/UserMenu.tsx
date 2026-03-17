'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/app/contexts/AuthContext';
import Link from 'next/link';
import { LogOut, User, LayoutDashboard, Settings } from 'lucide-react';

export default function UserMenu() {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [isOpen]);

  if (!user) return null;

  // Get user's profile picture from Google OAuth
  const userAvatar = user.user_metadata?.avatar_url || user.user_metadata?.picture;
  const userEmail = user.email;
  const userName = user.user_metadata?.full_name || user.user_metadata?.name;

  return (
    <div className="flex items-center gap-3" ref={menuRef}>
      <span className="text-sm text-slate-300 hidden sm:inline">Welcome back!</span>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center gap-2 p-1 rounded-full hover:bg-slate-800/50 transition-colors"
        aria-label={isOpen ? 'Close user menu' : 'Open user menu'}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {userAvatar ? (
          <img
            src={userAvatar}
            alt={userName || 'User avatar'}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full border-2 border-teal-500/50"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-purple-500 flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute top-full right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-lg shadow-xl overflow-hidden z-50"
          role="menu"
          aria-label="User account menu"
        >
          {/* User Info */}
          <div className="p-4 border-b border-slate-700 bg-slate-800/50">
            <div className="flex items-center gap-3">
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName || 'User avatar'}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full border-2 border-teal-500/50"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-purple-500 flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                {userName && (
                  <p className="text-sm font-medium text-white truncate">{userName}</p>
                )}
                <p className="text-xs text-slate-400 truncate">{userEmail}</p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <Link
              href="/cash-flow"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800/50 hover:text-white transition-colors"
              role="menuitem"
            >
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
              Dashboard
            </Link>

            <Link
              href="/configure"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800/50 hover:text-white transition-colors"
              role="menuitem"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              Configure
            </Link>

            <Link
              href="/account"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800/50 hover:text-white transition-colors"
              role="menuitem"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              Account
            </Link>

            <div className="border-t border-slate-700 my-2" role="separator"></div>

            <button
              onClick={() => {
                setIsOpen(false);
                signOut();
              }}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-slate-800/50 hover:text-red-300 transition-colors"
              role="menuitem"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
