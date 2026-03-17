'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/contexts/AuthContext';
import { useData } from '@/app/contexts/DataContext';
import { Button } from '@/app/components/ui/button';
import { ArrowLeft, Trash2, AlertTriangle, User, Database, Sheet } from 'lucide-react';
import Link from 'next/link';
import UserMenu from '@/app/components/UserMenu';
import { toast } from 'sonner';
import { Skeleton } from '@/app/components/ui/skeleton';
import Footer from '@/app/components/Footer';

export default function AccountPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { transactions, categories, lastSyncTime } = useData();
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [googleSheetName, setGoogleSheetName] = useState('');
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showClearCacheModal, setShowClearCacheModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cacheStats, setCacheStats] = useState({ transactions: 0, categories: 0 });
  const [retentionPolicy, setRetentionPolicy] = useState('forever');
  const [isSavingRetention, setIsSavingRetention] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);

  // Load user settings
  useEffect(() => {
    if (user) {
      setIsLoadingSettings(true);
      Promise.all([
        fetch('/api/user-settings').then(res => res.json()),
        fetch('/api/cache-data').then(res => res.json())
      ])
        .then(([settingsData, cacheData]) => {
          if (settingsData.data) {
            setGoogleSheetUrl(settingsData.data.google_sheet_url || '');
            setGoogleSheetName(settingsData.data.google_sheet_name || '');
            setNewUrl(settingsData.data.google_sheet_url || '');
            setRetentionPolicy(settingsData.data.cache_retention_policy || 'forever');
          }
          setCacheStats({
            transactions: cacheData.transactions?.length || 0,
            categories: cacheData.categories?.length || 0,
          });
        })
        .catch(err => console.error('Error loading settings:', err))
        .finally(() => setIsLoadingSettings(false));
    }
  }, [user]);

  const handleUpdateUrl = async () => {
    setIsSaving(true);
    try {
      const extractSpreadsheetId = (url: string): string | null => {
        const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        return match ? match[1] : null;
      };

      const spreadsheetId = extractSpreadsheetId(newUrl);
      if (!spreadsheetId) {
        toast.error('Invalid Google Sheets URL');
        setIsSaving(false);
        return;
      }

      const response = await fetch('/api/user-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          google_sheet_id: spreadsheetId,
          google_sheet_url: newUrl,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        throw new Error(errorData.error || 'Failed to update settings');
      }

      setGoogleSheetUrl(newUrl);
      setIsEditingUrl(false);
      toast.success('Google Sheets URL updated successfully!');
    } catch (error) {
      console.error('Error updating URL:', error);
      toast.error('Failed to update URL. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearCache = async () => {
    setIsClearing(true);
    try {
      const response = await fetch('/api/cache-data', {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to clear cache');
      }

      setCacheStats({ transactions: 0, categories: 0 });
      setShowClearCacheModal(false);
      toast.success('Cache cleared successfully!');
    } catch (error) {
      console.error('Error clearing cache:', error);
      toast.error('Failed to clear cache. Please try again.');
    } finally {
      setIsClearing(false);
    }
  };

  const handleUpdateRetentionPolicy = async (policy: string) => {
    setIsSavingRetention(true);
    try {
      const response = await fetch('/api/user-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cache_retention_policy: policy,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update retention policy');
      }

      setRetentionPolicy(policy);
      toast.success('Retention policy updated successfully!');
    } catch (error) {
      console.error('Error updating retention policy:', error);
      toast.error('Failed to update retention policy. Please try again.');
    } finally {
      setIsSavingRetention(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      // Clear cached data first
      await fetch('/api/cache-data', { method: 'DELETE' });

      // Delete user settings
      await fetch('/api/user-settings', { method: 'DELETE' });

      // Sign out — this clears the local session and cached data
      await signOut();
      router.push('/');
    } catch (error) {
      console.error('Error deleting account:', error);
      toast.error('Failed to delete account. Please try again.');
      setIsDeleting(false);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleString();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="text-center">
          <p className="text-slate-400 mb-4">Please sign in to view your account</p>
          <Link href="/">
            <Button>Go to Homepage</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      {/* Header */}
      <div className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/30">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/cash-flow" className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors">
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Dashboard</span>
              </Link>
            </div>
            <UserMenu />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="space-y-8">
          {/* Page Title */}
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Account Settings</h1>
            <p className="text-slate-400">Manage your profile, data, and privacy settings</p>
          </div>

          {isLoadingSettings ? (
            /* Loading State */
            <div className="space-y-6">
              <div className="card p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-64" />
                  </div>
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
              <div className="card p-6 space-y-4">
                <Skeleton className="h-6 w-56" />
                <Skeleton className="h-20 w-full" />
              </div>
              <div className="card p-6 space-y-4">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          ) : (
            <>
              {/* Profile Section */}
              <div className="card p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white">Profile Information</h2>
                    <p className="text-sm text-slate-400">Your account details from Google</p>
                  </div>
                </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Email</label>
                <div className="px-4 py-2 rounded bg-slate-950 border border-slate-700 text-white">
                  {user.email}
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Name</label>
                <div className="px-4 py-2 rounded bg-slate-950 border border-slate-700 text-white">
                  {user.user_metadata?.full_name || user.user_metadata?.name || 'Not provided'}
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Account Created</label>
                <div className="px-4 py-2 rounded bg-slate-950 border border-slate-700 text-white">
                  {new Date(user.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>

          {/* Google Sheets Connection */}
          <div className="card p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center">
                <Sheet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Google Sheets Connection</h2>
                <p className="text-sm text-slate-400">Manage your connected Tiller spreadsheet</p>
              </div>
            </div>

            <div className="space-y-4">
              {googleSheetName && (
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Spreadsheet Name</label>
                  <div className="px-4 py-2 rounded bg-slate-950 border border-slate-700 text-white">
                    {googleSheetName}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm text-slate-400 mb-1">Spreadsheet URL</label>
                {isEditingUrl ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="w-full px-4 py-2 rounded bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={handleUpdateUrl}
                        disabled={isSaving}
                        className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white"
                      >
                        {isSaving ? 'Saving...' : 'Save'}
                      </Button>
                      <Button
                        onClick={() => {
                          setIsEditingUrl(false);
                          setNewUrl(googleSheetUrl);
                        }}
                        className="bg-slate-700 hover:bg-slate-600 text-white"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <div className="flex-1 px-4 py-2 rounded bg-slate-950 border border-slate-700 text-white truncate">
                      {googleSheetUrl || 'Not configured'}
                    </div>
                    <Button
                      onClick={() => setIsEditingUrl(true)}
                      className="bg-slate-700 hover:bg-slate-600 text-white"
                    >
                      Edit
                    </Button>
                  </div>
                )}
              </div>

              {lastSyncTime && (
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Last Synced</label>
                  <div className="px-4 py-2 rounded bg-slate-950 border border-slate-700 text-white">
                    {formatDate(lastSyncTime)}
                  </div>
                </div>
              )}

              <div className="pt-2">
                <Link href="/configure">
                  <Button className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white">
                    Reconnect Google Sheets
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="card p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Database className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Data Management</h2>
                <p className="text-sm text-slate-400">Manage your cached data and storage</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded bg-slate-950 border border-slate-700">
                  <div className="text-2xl font-bold text-white">{cacheStats.transactions}</div>
                  <div className="text-sm text-slate-400">Cached Transactions</div>
                </div>
                <div className="p-4 rounded bg-slate-950 border border-slate-700">
                  <div className="text-2xl font-bold text-white">{cacheStats.categories}</div>
                  <div className="text-sm text-slate-400">Cached Categories</div>
                </div>
              </div>

              <div className="p-4 rounded bg-blue-950/30 border border-blue-900/50">
                <p className="text-sm text-blue-300">
                  Your data is cached locally in our database for faster loading. This cache is automatically updated when you sync with Google Sheets. You can clear it at any time.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  Cache Retention Policy
                </label>
                <p className="text-sm text-slate-400 mb-3">
                  Choose how long we should keep your cached data in our database
                </p>
                <div className="space-y-2">
                  {[
                    { value: 'forever', label: 'Keep Forever', description: 'Cache is never automatically deleted' },
                    { value: '90days', label: '90 Days', description: 'Auto-delete cache older than 90 days' },
                    { value: '30days', label: '30 Days', description: 'Auto-delete cache older than 30 days' },
                    { value: 'manual', label: 'Manual Only', description: 'Never cache data automatically' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-colors ${
                        retentionPolicy === option.value
                          ? 'bg-teal-950/30 border-teal-500/50'
                          : 'bg-slate-950 border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="retention"
                        value={option.value}
                        checked={retentionPolicy === option.value}
                        onChange={(e) => handleUpdateRetentionPolicy(e.target.value)}
                        disabled={isSavingRetention}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-white">{option.label}</div>
                        <div className="text-xs text-slate-400">{option.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <Button
                onClick={() => setShowClearCacheModal(true)}
                className="bg-slate-700 hover:bg-slate-600 text-white"
              >
                Clear Cached Data Now
              </Button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="card p-6 border-red-900/50">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-red-950 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Danger Zone</h2>
                <p className="text-sm text-slate-400">Irreversible actions</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded bg-red-950/30 border border-red-900/50">
                <h3 className="text-sm font-semibold text-red-300 mb-1">Delete Account</h3>
                <p className="text-sm text-red-200 mb-4">
                  Permanently delete your account and all associated data. This action cannot be undone.
                </p>
                <Button
                  onClick={() => setShowDeleteModal(true)}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Account
                </Button>
              </div>
            </div>
          </div>
            </>
          )}
        </div>
      </div>

      {/* Clear Cache Confirmation Modal */}
      {showClearCacheModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-white mb-4">Clear Cached Data?</h3>
            <p className="text-slate-300 mb-6">
              This will remove all cached transactions and categories from our database. Your Google Sheets data will not be affected. You can re-sync from Google Sheets at any time.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={handleClearCache}
                disabled={isClearing}
                className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white"
              >
                {isClearing ? 'Clearing...' : 'Clear Cache'}
              </Button>
              <Button
                onClick={() => setShowClearCacheModal(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 max-w-md w-full border-red-900/50">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-semibold text-white">Delete Account?</h3>
            </div>
            <p className="text-slate-300 mb-6">
              This will permanently delete your account and all associated data, including:
            </p>
            <ul className="list-disc list-inside text-slate-300 mb-6 space-y-1">
              <li>All cached transactions and categories</li>
              <li>Your Google Sheets connection settings</li>
              <li>Your account preferences</li>
            </ul>
            <p className="text-red-300 font-semibold mb-6">
              This action cannot be undone!
            </p>
            <div className="flex gap-3">
              <Button
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete My Account'}
              </Button>
              <Button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}
