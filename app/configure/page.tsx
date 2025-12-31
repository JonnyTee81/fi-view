'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import CSVUploader from '@/app/components/DataInput/CSVUploader';
import GoogleSheetsConnectorV2 from '@/app/components/DataInput/GoogleSheetsConnectorV2';
import { useData } from '@/app/contexts/DataContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { getSampleTransactions, getSampleCategories } from '@/lib/dataProcessing/sampleData';
import { parseTransactionsCSV, parseCategoriesCSV } from '@/lib/dataProcessing/csvParser';
import { Button } from '@/app/components/ui/button';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import UserMenu from '@/app/components/UserMenu';
import { createClient } from '@/lib/supabase/client';

export default function ConfigurePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { setTransactions, setCategories } = useData();
  const [errors, setErrors] = useState<string[]>([]);

  // Refresh session if coming back from OAuth
  useEffect(() => {
    const refresh = searchParams.get('refresh');
    if (refresh === 'true' && user) {
      const supabase = createClient();

      // Debug: Check what's in the session
      supabase.auth.getSession().then(({ data: { session } }) => {
        console.log('Session after OAuth:', session);
        console.log('Provider token:', session?.provider_token);
        console.log('Provider refresh token:', session?.provider_refresh_token);

        // Remove the query param
        router.replace('/configure');
      });
    }
  }, [searchParams, user, router]);

  const handleLoadSample = () => {
    setTransactions(getSampleTransactions());
    setCategories(getSampleCategories());
    // Navigate to cash flow page
    router.push('/cash-flow');
  };

  const handleLoadTransactions = (csvString: string) => {
    try {
      const parsed = parseTransactionsCSV(csvString);
      setTransactions(parsed);
      setErrors([]);
    } catch (error) {
      setErrors(['Failed to parse transactions CSV: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    }
  };

  const handleLoadCategories = (csvString: string) => {
    try {
      const parsed = parseCategoriesCSV(csvString);
      setCategories(parsed);
      setErrors([]);
      // Navigate after categories are loaded
      setTimeout(() => {
        router.push('/cash-flow');
      }, 500);
    } catch (error) {
      setErrors(['Failed to parse categories CSV: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      {/* Header */}
      <div className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/30">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  VizFlow
                </h1>
              </Link>
              <div className="h-6 w-px bg-slate-700" />
              <span className="text-lg text-slate-300">Configure Data Source</span>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={handleLoadSample} className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20">
                Load Sample Data
              </Button>
              {user && <UserMenu />}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="space-y-8">
          {/* Introduction */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-white">Load Your Tiller Data</h2>
            <p className="text-zinc-400">
              Connect your Tiller spreadsheet or upload CSV files to get started
            </p>
          </div>

          {/* Google Sheets Integration */}
          <div className="card p-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">
                  1
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Connect to Google Sheets</h3>
                  <p className="text-sm text-zinc-400">Recommended - Direct integration with your Tiller spreadsheet</p>
                </div>
              </div>
              <GoogleSheetsConnectorV2
                onTransactionsLoaded={(data) => {
                  setTransactions(data);
                }}
                onCategoriesLoaded={(data) => {
                  setCategories(data);
                  setTimeout(() => {
                    router.push('/cash-flow');
                  }, 500);
                }}
                onError={(error) => {
                  setErrors([error]);
                }}
              />
            </div>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full" style={{ borderTop: '1px solid var(--border)' }}></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-4 text-zinc-500 bg-[var(--background)]">OR</span>
            </div>
          </div>

          {/* CSV Upload */}
          <div className="card p-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                  2
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Upload CSV Files</h3>
                  <p className="text-sm text-zinc-400">Upload exported CSV files from your Tiller spreadsheet</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <CSVUploader
                  label="Transactions CSV"
                  onUpload={handleLoadTransactions}
                  instructions="Upload your Transactions sheet with columns: Date, Category, Amount"
                />
                <CSVUploader
                  label="Categories CSV"
                  onUpload={handleLoadCategories}
                  instructions="Upload your Categories sheet with columns: Category, Group, Type, Hide from Reports"
                />
              </div>
            </div>
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <div className="p-4 rounded-lg" style={{ background: '#7f1d1d', border: '1px solid #991b1b' }}>
              <div className="text-sm text-red-300 font-semibold mb-2">Errors:</div>
              {errors.map((error, i) => (
                <div key={i} className="text-sm text-red-200">
                  • {error}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
