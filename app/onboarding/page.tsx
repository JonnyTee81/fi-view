'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/contexts/AuthContext';
import { useData } from '@/app/contexts/DataContext';
import GoogleSheetsConnectorV2 from '@/app/components/DataInput/GoogleSheetsConnectorV2';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { BarChart3, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Footer from '@/app/components/Footer';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { setTransactions, setCategories } = useData();
  const [checkingSettings, setCheckingSettings] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
      return;
    }

    if (user) {
      // Check if user has existing settings
      fetch('/api/user-settings')
        .then(res => res.json())
        .then(data => {
          if (data.data && data.data.google_sheet_id) {
            // User has settings, redirect to cash flow
            router.push('/cash-flow');
          } else {
            setCheckingSettings(false);
          }
        })
        .catch(() => {
          setCheckingSettings(false);
        });
    }
  }, [user, authLoading, router]);

  if (authLoading || checkingSettings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-teal-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <div className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/30">
        <div className="container mx-auto px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
              VizFlow
            </h1>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="space-y-8">
          {/* Welcome */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-white">Welcome to VizFlow!</h2>
            <p className="text-slate-400">
              Let's connect your Tiller spreadsheet to get started
            </p>
          </div>

          {/* Google Sheets Integration */}
          <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">
                  1
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Connect to Google Sheets</h3>
                  <p className="text-sm text-slate-400">Connect your Tiller spreadsheet from Google Drive</p>
                </div>
              </div>
              <GoogleSheetsConnectorV2
                onTransactionsLoaded={(data) => {
                  setTransactions(data);
                }}
                onCategoriesLoaded={async (data) => {
                  setCategories(data);

                  // Save settings will happen in GoogleSheetsConnectorV2
                  // Redirect after a short delay
                  setTimeout(() => {
                    router.push('/cash-flow');
                  }, 500);
                }}
                onError={(error) => {
                  setErrors([error]);
                }}
              />
            </div>
          </Card>

          {/* Errors */}
          {errors.length > 0 && (
            <Card className="bg-red-950/50 border-red-900/50 backdrop-blur-sm p-4">
              <div className="text-sm text-red-300 font-semibold mb-2">Errors:</div>
              {errors.map((error, i) => (
                <div key={i} className="text-sm text-red-200">
                  • {error}
                </div>
              ))}
            </Card>
          )}

          {/* Skip for now */}
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => router.push('/cash-flow')}
              className="border-slate-700 text-slate-300 hover:bg-slate-800/50 hover:text-white"
            >
              Skip for now
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
