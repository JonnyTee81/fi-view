'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useData } from '@/app/contexts/DataContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { Button } from '@/app/components/ui/button';

interface SyncStatusProps {
  onRefresh: () => Promise<void>;
}

export default function SyncStatus({ onRefresh }: SyncStatusProps) {
  const { lastSyncTime } = useData();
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

  return (
    <div className="flex items-center gap-3 text-sm text-slate-400">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-teal-400"></div>
        <span>Google Sheet last synced {formatSyncTime(lastSyncTime)}</span>
      </div>
      <Button
        onClick={handleRefresh}
        disabled={isRefreshing}
        className="h-8 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
      >
        <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
        {isRefreshing ? 'Syncing...' : 'Refresh'}
      </Button>
    </div>
  );
}
