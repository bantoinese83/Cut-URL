import Link from 'next/link';
import Logo from '@/components/Logo';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/5 bg-neutral-900/30 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Product & Technical */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 font-display">Product</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/api/docs"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  API Documentation
                </Link>
              </li>
              <li>
                <Link
                  href="/status"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  System Status
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Pricing
                </Link>
              </li>
              <li>
                <Link
                  href="/changelog"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Changelog
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Trust */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 font-display">Legal</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/privacy"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/abuse"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Report Abuse
                </Link>
              </li>
              <li>
                <Link
                  href="/security"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Security
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources & SEO */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 font-display">Resources</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/blog"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/help"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Help Center
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/integrations"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Integrations
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Social */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 font-display">Community</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors inline-flex items-center gap-2"
                >
                  GitHub
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors inline-flex items-center gap-2"
                >
                  Twitter
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://discord.gg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors inline-flex items-center gap-2"
                >
                  Discord
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </a>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 font-display">Company</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/about"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/careers"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Careers
                </Link>
              </li>
              <li>
                <Link
                  href="/press"
                  className="text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                >
                  Press Kit
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Separator */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8"></div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left: Branding & Tech Stack */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Logo size="sm" showText={false} className="opacity-80" />
              <div className="flex items-center gap-2">
                <span className="text-sm text-neutral-400">Built by</span>
                <Link
                  href="https://monarch-labs.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-orange-400 hover:text-orange-300 transition-colors font-medium"
                >
                  Monarch Labs Inc.
                </Link>
              </div>
            </div>

            {/* Tech Stack Badge */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-neutral-500">Built with</span>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-white/5 border border-white/10 text-neutral-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                  Next.js
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-white/5 border border-white/10 text-neutral-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  Supabase
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium bg-white/5 border border-white/10 text-neutral-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                  Upstash
                </span>
              </div>
            </div>
          </div>

          {/* Right: Copyright */}
          <div className="text-sm text-neutral-500 text-center md:text-right">
            <p>© {currentYear} Cut URL. All rights reserved.</p>
            <p className="text-xs mt-1">Scaling the future of link management.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
