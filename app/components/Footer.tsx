import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-slate-800/50 bg-slate-950/30 backdrop-blur-sm">
      <div className="container mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Brand/Copyright */}
          <div className="text-sm text-slate-400">
            © {currentYear} VizFlow. All rights reserved.
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <Link
              href="/privacy"
              className="text-slate-400 hover:text-teal-400 transition-colors"
            >
              Privacy Policy
            </Link>
            <a
              href="https://github.com/anthropics/claude-code"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-teal-400 transition-colors"
            >
              Built with Claude Code
            </a>
            <a
              href="mailto:support@vizflow.app"
              className="text-slate-400 hover:text-teal-400 transition-colors"
            >
              Support
            </a>
          </div>

          {/* Version/Status */}
          <div className="text-xs text-slate-500">
            v1.0.0
          </div>
        </div>
      </div>
    </footer>
  );
}
