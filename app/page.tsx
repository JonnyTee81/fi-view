'use client';

import Link from 'next/link';
import { useAuth } from '@/app/contexts/AuthContext';
import { useData } from '@/app/contexts/DataContext';
import { getSampleTransactions, getSampleCategories } from '@/lib/dataProcessing/sampleData';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { ArrowRight, BarChart3, Zap, Shield, TrendingUp, PieChart, Filter, Loader2 } from 'lucide-react';

export default function LandingPage() {
  const { user, loading, signInWithGoogle } = useAuth();
  const { setTransactions, setCategories } = useData();
  const router = useRouter();

  const handleViewDemo = () => {
    setTransactions(getSampleTransactions());
    setCategories(getSampleCategories());
    router.push('/cash-flow');
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Error signing in:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/30 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                VizFlow
              </h1>
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center gap-3">
              {loading ? (
                <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
              ) : user ? (
                <Link href="/cash-flow">
                  <Button className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20">
                    Go to Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    className="text-slate-300 hover:text-white hover:bg-slate-800/50"
                    onClick={handleSignIn}
                  >
                    Sign In with Google
                  </Button>
                  <Button
                    className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20"
                    onClick={handleSignIn}
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-block px-4 py-2 rounded-full bg-gradient-to-r from-teal-500/10 via-cyan-500/10 to-purple-500/10 border border-teal-500/20 backdrop-blur-sm">
            <span className="text-sm font-medium bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Visualize Your Financial Flow
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
            Transform Your{' '}
            <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Budget Data
            </span>
            {' '}Into Insights
          </h1>

          <p className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto">
            Interactive Sankey diagrams that reveal where your money flows. Connect your Tiller spreadsheet and see your finances in a whole new light.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {user ? (
              <Link href="/cash-flow">
                <Button size="lg" className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/30 px-8 h-12 text-lg">
                  Go to Dashboard
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            ) : (
              <>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/30 px-8 h-12 text-lg"
                  onClick={handleSignIn}
                >
                  Sign Up with Google
                  <ArrowRight className="w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-700 text-slate-300 hover:bg-slate-800/50 hover:text-white px-8 h-12 text-lg"
                  onClick={handleViewDemo}
                >
                  View Demo
                </Button>
              </>
            )}
          </div>

          {/* Hero Image Placeholder */}
          <div className="mt-16 rounded-2xl overflow-hidden border border-slate-800/50 shadow-2xl shadow-teal-500/10 backdrop-blur-sm bg-slate-900/30">
            <div className="aspect-video bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
              <BarChart3 className="w-32 h-32 text-slate-700" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-20 md:py-32">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white">
              Powerful Features
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Everything you need to visualize and understand your financial flow
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm hover:bg-slate-900/70 transition-all hover:shadow-lg hover:shadow-teal-500/10 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center mb-4 shadow-lg shadow-teal-500/20">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">Interactive Sankey Diagrams</CardTitle>
                <CardDescription className="text-slate-400">
                  Visualize money flow from income sources through expense categories with beautiful, interactive diagrams
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 2 */}
            <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm hover:bg-slate-900/70 transition-all hover:shadow-lg hover:shadow-cyan-500/10 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/20">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">Google Sheets Integration</CardTitle>
                <CardDescription className="text-slate-400">
                  Connect directly to your Tiller spreadsheet with one-click OAuth - no CSV exports needed
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 3 */}
            <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm hover:bg-slate-900/70 transition-all hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4 shadow-lg shadow-purple-500/20">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">Privacy First</CardTitle>
                <CardDescription className="text-slate-400">
                  All data processing happens in your browser. No data sent to external servers, ever
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 4 */}
            <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm hover:bg-slate-900/70 transition-all hover:shadow-lg hover:shadow-teal-500/10 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center mb-4 shadow-lg shadow-teal-500/20">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">Savings Rate Tracking</CardTitle>
                <CardDescription className="text-slate-400">
                  Instantly see your savings rate, net income, and spending patterns with summary cards
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 5 */}
            <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm hover:bg-slate-900/70 transition-all hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
                  <PieChart className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">Category Breakdown</CardTitle>
                <CardDescription className="text-slate-400">
                  Click any category to see detailed transaction breakdowns with interactive pie charts
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 6 */}
            <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm hover:bg-slate-900/70 transition-all hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-violet-500 flex items-center justify-center mb-4 shadow-lg shadow-purple-500/20">
                  <Filter className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">Date Range Filtering</CardTitle>
                <CardDescription className="text-slate-400">
                  Filter by current month, last 30 days, last 3 months, or custom date ranges
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20 md:py-32">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-br from-teal-500/10 via-cyan-500/10 to-purple-500/10 border border-teal-500/20 backdrop-blur-sm p-12 md:p-16 text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold text-white">
              Ready to Visualize Your Finances?
            </h2>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              Connect your Tiller spreadsheet in seconds and start exploring your financial data like never before
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {user ? (
                <Link href="/cash-flow">
                  <Button size="lg" className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/30 px-8 h-12 text-lg">
                    Go to Dashboard
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/30 px-8 h-12 text-lg"
                    onClick={handleSignIn}
                  >
                    Sign Up with Google
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-slate-600 text-slate-300 hover:bg-slate-800/50 hover:text-white px-8 h-12 text-lg"
                    onClick={handleViewDemo}
                  >
                    Try Demo
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 backdrop-blur-sm bg-slate-950/30">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                VizFlow for Tiller
              </span>
            </div>
            <div className="flex items-center gap-8">
              <Link href="/cash-flow" className="text-slate-400 hover:text-white transition-colors">
                Dashboard
              </Link>
              <Link href="/privacy" className="text-slate-400 hover:text-white transition-colors">
                Privacy
              </Link>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                GitHub
              </a>
            </div>
            <p className="text-slate-500 text-sm">
              Built with Next.js, React, D3.js, and Tailwind CSS
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
