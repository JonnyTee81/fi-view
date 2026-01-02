'use client';

import Link from 'next/link';
import { Button } from '@/app/components/ui/button';
import { ArrowLeft, Shield, Database, Lock, Trash2, Eye, Share2 } from 'lucide-react';
import Footer from '@/app/components/Footer';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      {/* Header */}
      <div className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/30">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center mx-auto">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">Privacy Policy</h1>
            <p className="text-slate-400">Last updated: December 30, 2025</p>
          </div>

          {/* Introduction */}
          <div className="card p-6">
            <p className="text-slate-300 leading-relaxed">
              At VizFlow, we take your privacy seriously. This Privacy Policy explains how we collect, use, store, and protect your personal information when you use our financial visualization platform. We believe in transparency, so we've made this policy as clear and straightforward as possible.
            </p>
          </div>

          {/* Data We Collect */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Database className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">Data We Collect</h2>
            </div>

            <div className="space-y-4 text-slate-300">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Authentication Information</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Google account email address</li>
                  <li>Full name from your Google profile</li>
                  <li>Profile picture from your Google account</li>
                  <li>Google account ID (used for authentication)</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Financial Data</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Transaction data from your connected Google Sheet (dates, descriptions, categories, amounts, accounts)</li>
                  <li>Category configuration from your Google Sheet (category names, groups, types, visibility settings)</li>
                  <li>Google Sheets connection settings (spreadsheet ID, name, URL)</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">User Preferences</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Cache retention policy settings</li>
                  <li>Last sync timestamp</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Data We DO NOT Collect */}
          <div className="card p-6 border-2 border-teal-500/20">
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">Data We DO NOT Collect</h2>
            </div>

            <div className="space-y-2 text-slate-300">
              <p className="font-semibold text-teal-300">We want to be crystal clear about what we don't collect:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Passwords (authentication is handled entirely by Google OAuth)</li>
                <li>Credit card or bank account information</li>
                <li>Bank account credentials or login details</li>
                <li>Access to any Google Sheets beyond the one you explicitly connect</li>
                <li>Google Sheets access tokens (stored only in your browser session)</li>
                <li>Analytics, cookies, or tracking data</li>
                <li>Third-party advertising data</li>
                <li>Device information or IP addresses</li>
                <li>Browsing history or usage patterns</li>
              </ul>
            </div>
          </div>

          {/* How We Use Your Data */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">How We Use Your Data</h2>
            </div>

            <div className="space-y-2 text-slate-300">
              <p>We use your data solely for the following purposes:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Display your financial visualizations in the app (Sankey diagrams, cash flow analysis)</li>
                <li>Cache data for faster loading across sessions (based on your retention policy)</li>
                <li>Sync your Google Sheets connection across devices when you sign in</li>
                <li>Improve app performance and reliability</li>
                <li>Provide customer support when requested</li>
              </ul>
              <p className="mt-4 font-semibold text-teal-300">
                We never use your data for marketing, advertising, or any purpose other than providing and improving the VizFlow service.
              </p>
            </div>
          </div>

          {/* Data Storage & Security */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">Data Storage & Security</h2>
            </div>

            <div className="space-y-4 text-slate-300">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Where Your Data Lives</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Stored securely in Supabase PostgreSQL database (hosted on AWS)</li>
                  <li>Database location: United States (configurable)</li>
                  <li>All data is encrypted in transit using HTTPS/TLS</li>
                  <li>Data at rest is encrypted using industry-standard AES-256 encryption</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Access Control</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Row-level security (RLS) ensures you can only access your own data</li>
                  <li>No other users can view or access your financial information</li>
                  <li>VizFlow administrators do not access user data except for debugging when explicitly requested by the user</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Cache Retention</h3>
                <p>You control how long we keep your cached data:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li><strong>Keep Forever:</strong> Cache is never automatically deleted</li>
                  <li><strong>90 Days:</strong> Auto-delete cache older than 90 days</li>
                  <li><strong>30 Days:</strong> Auto-delete cache older than 30 days</li>
                  <li><strong>Manual Only:</strong> Never cache data automatically</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Data Deletion */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Trash2 className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">Data Deletion & Your Rights</h2>
            </div>

            <div className="space-y-4 text-slate-300">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">You're in Control</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>You can delete your cached data at any time from the Account page</li>
                  <li>You can delete your entire account and all associated data at any time</li>
                  <li>Account deletion is immediate and permanent</li>
                  <li>We do not retain any data after account deletion</li>
                  <li>Backups are automatically purged within 7 days of account deletion</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Your Google Sheets Data</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>VizFlow never modifies or deletes your Google Sheets data</li>
                  <li>We only read data from sheets you explicitly connect</li>
                  <li>Disconnecting VizFlow does not affect your Google Sheets</li>
                  <li>You can revoke VizFlow's access to Google Sheets at any time via your Google Account settings</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Third-Party Access */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Share2 className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">Third-Party Access & Sharing</h2>
            </div>

            <div className="space-y-4 text-slate-300">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">We Do Not Sell or Share Your Data</h3>
                <p>Your financial data is private and will never be:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Sold to third parties</li>
                  <li>Shared with advertisers</li>
                  <li>Used for marketing purposes</li>
                  <li>Provided to data brokers</li>
                  <li>Shared with other users</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Third-Party Services We Use</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li><strong>Google OAuth:</strong> For secure authentication (no data shared beyond what's required for sign-in)</li>
                  <li><strong>Google Sheets API:</strong> To read data from your connected spreadsheet (read-only access)</li>
                  <li><strong>Supabase:</strong> For secure database hosting and authentication infrastructure</li>
                  <li><strong>Vercel:</strong> For application hosting and delivery</li>
                </ul>
                <p className="mt-2">
                  These services are bound by their own privacy policies and security standards. We only share the minimum data necessary for these services to function.
                </p>
              </div>
            </div>
          </div>

          {/* Legal Requirements */}
          <div className="card p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Legal Requirements</h2>
            <div className="text-slate-300 space-y-2">
              <p>
                We may disclose your information if required by law, such as to comply with a subpoena or similar legal process, or when we believe in good faith that disclosure is necessary to:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Comply with legal obligations</li>
                <li>Protect and defend our rights or property</li>
                <li>Prevent fraud or abuse of the service</li>
                <li>Protect the safety of users or the public</li>
              </ul>
            </div>
          </div>

          {/* Children's Privacy */}
          <div className="card p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Children's Privacy</h2>
            <p className="text-slate-300">
              VizFlow is not intended for use by children under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that we have collected personal information from a child under 13, we will take steps to delete that information immediately.
            </p>
          </div>

          {/* Changes to Privacy Policy */}
          <div className="card p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Changes to This Privacy Policy</h2>
            <p className="text-slate-300">
              We may update this Privacy Policy from time to time. If we make significant changes, we will notify you by email (if you've provided one) or by displaying a prominent notice in the app. Your continued use of VizFlow after any changes indicates your acceptance of the updated Privacy Policy.
            </p>
          </div>

          {/* Contact */}
          <div className="card p-6 bg-gradient-to-br from-teal-950/30 to-purple-950/30 border-teal-500/20">
            <h2 className="text-2xl font-bold text-white mb-4">Questions or Concerns?</h2>
            <p className="text-slate-300 mb-4">
              If you have any questions about this Privacy Policy or how we handle your data, we're here to help. You can:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4 text-slate-300 mb-4">
              <li>Review and manage your data on the <Link href="/account" className="text-teal-400 hover:text-teal-300 underline">Account page</Link></li>
              <li>Delete your data at any time</li>
              <li>Contact us with privacy-related questions</li>
            </ul>
            <Link href="/account">
              <Button className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white">
                Manage Your Data
              </Button>
            </Link>
          </div>

          {/* Footer */}
          <div className="text-center pt-8 pb-4">
            <p className="text-sm text-slate-500">
              VizFlow is committed to protecting your privacy and being transparent about our data practices.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
