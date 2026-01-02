'use client';

import { useState } from 'react';
import { RefreshCw, AlertCircle, Check } from 'lucide-react';
import { useData } from '@/app/contexts/DataContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { Button } from '@/app/components/ui/button';

interface SyncStatusProps {
  onRefresh: () => Promise<void>;
}

export default function SyncStatus({ onRefresh }: SyncStatusProps) {
  const { lastSyncTime, isDataStale } = useData();
  const { user } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!user || !lastSyncTime) return null;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatSyncTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const isStale = isDataStale && isDataStale();
  const statusColor = isStale ? 'bg-amber-400' : 'bg-teal-400';
  const StatusIcon = isStale ? AlertCircle : Check;
  const statusText = isStale ? 'Data may be outdated' : 'Up to date';

  return (
    <div className="flex items-center gap-3" role="status" aria-live="polite" aria-label="Data synchronization status">
      {/* Sync Status Indicator */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700/50">
        <div className="flex items-center gap-1.5">
          <div
            className={`w-2 h-2 rounded-full ${statusColor} ${isStale ? 'animate-pulse' : ''}`}
            role="img"
            aria-label={isStale ? 'Warning: data is outdated' : 'Data is up to date'}
          ></div>
          <StatusIcon
            className={`w-3.5 h-3.5 ${isStale ? 'text-amber-400' : 'text-teal-400'}`}
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-col">
          <span className={`text-xs font-medium ${isStale ? 'text-amber-300' : 'text-slate-300'}`}>
            {statusText}
          </span>
          <span className="text-xs text-slate-500">
            Synced {formatSyncTime(lastSyncTime)}
          </span>
        </div>
      </div>

      {/* Refresh Button */}
      <Button
        onClick={handleRefresh}
        disabled={isRefreshing}
        size="sm"
        aria-label={isRefreshing ? 'Syncing data from Google Sheets' : 'Refresh data from Google Sheets'}
        className={`h-8 px-3 ${
          isStale
            ? 'bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-600/50'
            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
        }`}
      >
        <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
        <span className="hidden sm:inline">{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
        <span className="sm:hidden">{isRefreshing ? '...' : 'Sync'}</span>
      </Button>
    </div>
  );
}
