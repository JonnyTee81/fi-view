'use client';

import { RefreshCw } from 'lucide-react';

interface RefreshBannerProps {
  isRefreshing: boolean;
}

export default function RefreshBanner({ isRefreshing }: RefreshBannerProps) {
  if (!isRefreshing) return null;

  return (
    <div className="border-b border-blue-900/50 bg-gradient-to-r from-blue-950/50 to-cyan-950/50 backdrop-blur-sm">
      <div className="px-4 sm:px-6 py-2">
        <div className="flex items-center gap-3">
          <RefreshCw className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
          <p className="text-sm font-medium text-blue-200">
            Refreshing your data from Google Sheets...
          </p>
        </div>
      </div>
    </div>
  );
}
