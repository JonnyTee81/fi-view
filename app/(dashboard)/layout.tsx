'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/app/contexts/ThemeContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { useData } from '@/app/contexts/DataContext';
import Link from 'next/link';
import { BarChart3, LineChart, TrendingUp, Receipt, Wallet, Menu, X, Sun, Moon } from 'lucide-react';
import UserMenu from '@/app/components/UserMenu';
import SyncStatus from '@/app/components/SyncStatus';
import RefreshBanner from '@/app/components/RefreshBanner';
import Footer from '@/app/components/Footer';
import { toast } from 'sonner';
import {
  listSheets,
  fetchSheetData,
  parseTransactionsFromSheet,
  parseCategoriesFromSheet,
} from '@/lib/googleSheets/supabaseClient';

const navItems = [
  { name: 'Cash Flow', href: '/cash-flow', icon: BarChart3 },
  { name: 'Trends', href: '/trends', icon: LineChart },
  { name: 'Portfolio', href: '/portfolio', icon: TrendingUp },
  { name: 'Transactions', href: '/transactions', icon: Receipt },
  { name: 'Budget', href: '#', icon: Wallet, comingSoon: true },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, signInWithGoogle } = useAuth();
  const {
    transactions,
    categories,
    setTransactions,
    setCategories,
    saveToCache,
    setLastSyncTime,
    refreshInBackground,
    isDataStale,
    loading,
  } = useData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAutoRefreshing, setIsAutoRefreshing] = useState(false);

  const hasData = transactions.length > 0 && categories.length > 0;

  const handleRefresh = async () => {
    if (!user) return;
    try {
      const response = await fetch('/api/user-settings');
      const { data: settings } = await response.json();

      if (!settings?.google_sheet_id) throw new Error('No Google Sheet configured');

      const sheets = await listSheets(settings.google_sheet_id);
      const transactionsSheet = sheets.find((s) => s.name.toLowerCase().includes('transaction'));
      const categoriesSheet = sheets.find((s) => s.name.toLowerCase().includes('categor'));

      if (!transactionsSheet || !categoriesSheet) throw new Error('Could not find required sheets');

      const transactionsData = await fetchSheetData(settings.google_sheet_id, transactionsSheet.name);
      const freshTransactions = parseTransactionsFromSheet(transactionsData);
      setTransactions(freshTransactions);

      const categoriesData = await fetchSheetData(settings.google_sheet_id, categoriesSheet.name);
      const freshCategories = parseCategoriesFromSheet(categoriesData);
      setCategories(freshCategories);

      const syncTime = new Date();
      setLastSyncTime(syncTime);

      await Promise.all([
        fetch('/api/user-settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ last_sync_time: syncTime.toISOString() }),
        }),
        saveToCache(freshTransactions, freshCategories),
      ]);
    } catch (error: any) {
      console.error('Error refreshing data:', error);
      if (error?.message?.includes('Google access token')) {
        toast.error('Google connection expired.', {
          description: 'Re-authenticate to continue syncing your data.',
          action: { label: 'Reconnect', onClick: () => signInWithGoogle() },
          duration: 10000,
        });
      } else {
        toast.error('Failed to refresh data. Please try again.');
      }
    }
  };

  useEffect(() => {
    const checkAndRefresh = async () => {
      if (user && hasData && isDataStale() && !isAutoRefreshing && !loading) {
        setIsAutoRefreshing(true);
        try {
          const success = await refreshInBackground();
          if (success) toast.success('Data refreshed successfully');
        } catch (error: any) {
          if (error?.message?.includes('Google access token')) {
            toast.error('Google connection expired.', {
              description: 'Re-authenticate to continue syncing your data.',
              action: { label: 'Reconnect', onClick: () => signInWithGoogle() },
              duration: 10000,
            });
          }
        } finally {
          setIsAutoRefreshing(false);
        }
      }
    };
    checkAndRefresh();
  }, [user, hasData, isDataStale, refreshInBackground, loading]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-slate-900/95 border-r border-slate-800/50 backdrop-blur-sm">
            <div className="flex items-center justify-between p-6 border-b border-slate-800/50">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  VizFlow
                </h1>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="p-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    pathname === item.href
                      ? 'bg-gradient-to-r from-teal-500/10 to-purple-500/10 text-teal-400 border border-teal-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  } ${item.comingSoon ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={(e) => {
                    if (item.comingSoon) e.preventDefault();
                    setSidebarOpen(false);
                  }}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                  {item.comingSoon && (
                    <span className="ml-auto text-xs bg-slate-800 px-2 py-1 rounded">Soon</span>
                  )}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow border-r border-slate-800/50 bg-slate-900/50 backdrop-blur-sm">
          <div className="flex items-center gap-3 p-6 border-b border-slate-800/50">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                VizFlow
              </h1>
            </Link>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  pathname === item.href
                    ? 'bg-gradient-to-r from-teal-500/10 to-purple-500/10 text-teal-400 border border-teal-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                } ${item.comingSoon ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={(e) => item.comingSoon && e.preventDefault()}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
                {item.comingSoon && (
                  <span className="ml-auto text-xs bg-slate-800 px-2 py-1 rounded">Soon</span>
                )}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Column */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/30 sticky top-0 z-40">
          <div className="px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Mobile: hamburger + logo */}
              <div className="flex items-center gap-3 lg:hidden">
                <button onClick={() => setSidebarOpen(true)} className="text-slate-400 hover:text-white">
                  <Menu className="w-6 h-6" />
                </button>
                <Link href="/" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                  <h1 className="text-lg font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    VizFlow
                  </h1>
                </Link>
              </div>

              {/* Desktop: SyncStatus */}
              <div className="hidden lg:block">
                <SyncStatus onRefresh={handleRefresh} />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 sm:gap-3 ml-auto">
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 text-slate-400 hover:text-white transition-colors"
                  title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                {user && <UserMenu />}
              </div>
            </div>
          </div>
        </header>

        <RefreshBanner isRefreshing={isAutoRefreshing} />

        {children}

        <Footer />
      </div>
    </div>
  );
}
