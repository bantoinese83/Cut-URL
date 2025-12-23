import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import CreateLinkForm from './components/CreateLinkForm';
import Footer from './components/Footer';
import { Globe } from '@/components/Globe';
import { DottedMap } from '@/components/DottedMap';
import Logo from '@/components/Logo';
import { getRealStats, formatNumber, getUptimeInfo, getRedirectSpeedInfo } from '@/lib/stats';

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get real statistics from database
  const stats = await getRealStats();
  const uptimeInfo = getUptimeInfo();
  const speedInfo = getRedirectSpeedInfo();

  return (
    <main className="min-h-screen text-white antialiased relative">
      {/* Navigation */}
      <nav className="fixed z-50 bg-[#050505]/80 w-full border-white/5 border-b top-0 backdrop-blur-md">
        <div className="flex h-16 max-w-7xl mx-auto px-6 items-center justify-between">
          <Logo />

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-xs font-medium text-neutral-400 hover:text-white transition-colors hidden sm:block"
                >
                  Dashboard
                </Link>
                <Link
                  href="/auth/logout"
                  className="text-xs font-medium text-neutral-400 hover:text-white transition-colors"
                >
                  Sign Out
                </Link>
              </>
            ) : (
              <Link
                href="/auth/login"
                className="text-xs font-medium text-neutral-400 hover:text-white transition-colors"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/dashboard"
              className="relative border-gradient bg-transparent hover:bg-white/10 transition-colors text-xs font-semibold text-white rounded-full px-4 py-1.5"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="overflow-hidden pt-32 pb-20 relative min-h-screen flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div className="flex flex-col z-10 relative">
              {/* Badge */}
              <div
                className="inline-flex mb-6 items-center animate-hero-element w-fit"
                style={{ animation: 'fadeInSlide 0.6s ease-out 0.2s forwards' }}
              >
                <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-sm border-orange-500/20 bg-orange-500/10 text-orange-300">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-orange-400"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                  </span>
                  Fast & Reliable
                </div>
              </div>

              {/* Title */}
              <h1
                className="sm:text-6xl lg:text-7xl leading-[1.1] text-5xl font-medium text-white tracking-tighter mb-6 font-display animate-hero-element"
                style={{ animation: 'fadeInSlide 0.8s ease-out 0.4s forwards' }}
              >
                Shorten links with <span className="text-orange-400">powerful</span> analytics
              </h1>

              {/* Description */}
              <p
                className="sm:text-lg leading-relaxed text-base text-neutral-400 max-w-xl animate-hero-element"
                style={{ animation: 'fadeInSlide 0.8s ease-out 0.8s forwards' }}
              >
                Create short, memorable links and track every click with real-time analytics,
                geolocation data, and detailed insights.
              </p>

              {/* Stats - Real Data with Transparency */}
              <div
                className="grid grid-cols-3 gap-6 mt-8 animate-hero-element"
                style={{ animation: 'fadeInSlide 0.8s ease-out 1.0s forwards' }}
              >
                <div className="group relative">
                  <div className="text-3xl font-bold text-orange-400">{uptimeInfo.value}</div>
                  <div className="text-xs text-neutral-400 mt-1">Uptime</div>
                  <div className="text-[10px] text-neutral-500 mt-0.5">Target (SLA)</div>
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-neutral-300 max-w-xs z-10 shadow-xl">
                    {uptimeInfo.note}
                  </div>
                </div>
                <div className="group relative">
                  <div className="text-3xl font-bold text-amber-400">{speedInfo.value}</div>
                  <div className="text-xs text-neutral-400 mt-1">Redirect Speed</div>
                  <div className="text-[10px] text-neutral-500 mt-0.5">Typical</div>
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-neutral-300 max-w-xs z-10 shadow-xl">
                    {speedInfo.note}
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-orange-400">
                    {stats.totalLinks > 0 ? formatNumber(stats.totalLinks) : '0'}
                  </div>
                  <div className="text-xs text-neutral-400 mt-1">Links Created</div>
                  <div className="text-[10px] text-neutral-500 mt-0.5">
                    {stats.totalLinks > 0 ? 'Live count' : 'No links yet'}
                  </div>
                </div>
              </div>

              {/* CTA */}
              <div
                className="mt-8 animate-hero-element"
                style={{ animation: 'fadeInSlide 0.8s ease-out 1.2s forwards' }}
              >
                {user ? (
                  <div className="space-y-6">
                    <CreateLinkForm />
                    <div className="text-left">
                      <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                      >
                        View Analytics
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14"></path>
                          <path d="m12 5 7 7-7 7"></path>
                        </svg>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Link
                      href="/auth/login"
                      className="group relative inline-flex items-center justify-center overflow-hidden rounded-full p-[1px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(249,115,22,0.3)]"
                    >
                      <span className="absolute inset-[-100%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,transparent_75%,#ffffff_100%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"></span>
                      <span className="absolute inset-0 rounded-full bg-white/10 transition-opacity duration-300 group-hover:opacity-0"></span>
                      <span className="relative flex h-full w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-neutral-900 to-black px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
                        Get Started
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        >
                          <path d="M5 12h14"></path>
                          <path d="m12 5 7 7-7 7"></path>
                        </svg>
                      </span>
                    </Link>
                    <p className="text-xs text-neutral-500">
                      Free forever. No credit card required.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Globe Visual */}
            <div className="relative h-[600px] lg:h-[700px] hidden lg:block">
              <div className="absolute inset-0 flex items-center justify-center">
                <Globe className="opacity-80" />
              </div>
              {/* Floating stats cards */}
              <div className="absolute top-10 right-0 glass-panel rounded-xl p-4 w-48 animate-float-slow">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-orange-500/20 text-orange-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 2v20"></path>
                      <path d="m17 5-5-3-5 3"></path>
                      <path d="m17 19-5 3-5 3"></path>
                    </svg>
                  </div>
                  <span className="text-xs text-white font-semibold">
                    Uptime {uptimeInfo.value}
                  </span>
                </div>
                <p className="text-xs text-neutral-400">{uptimeInfo.note}</p>
              </div>

              <div className="absolute bottom-20 left-0 glass-panel rounded-xl p-4 w-48 animate-float-medium delay-500">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-amber-500/20 text-amber-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                  </div>
                  <span className="text-xs text-white font-semibold">Redirect Speed</span>
                </div>
                <p className="text-xs text-neutral-400">{speedInfo.value} typical</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 border-t border-white/5 bg-neutral-900/30 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 animate-on-scroll">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] ring-1 uppercase tracking-tight font-medium bg-orange-400/10 text-orange-300 ring-orange-300/20">
              Features
            </span>
            <h2 className="mt-6 text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">
              Built for <span className="text-orange-400">scale</span>
            </h2>
            <p className="text-neutral-400 max-w-2xl mx-auto">
              Everything you need to shorten links, track performance, and scale your
              infrastructure.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 animate-on-scroll">
            {/* Feature 1 */}
            <div className="glass-panel rounded-2xl p-6 hover:bg-neutral-900/80 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-orange-400"
                >
                  <path d="M12 2v20"></path>
                  <path d="m17 5-5-3-5 3"></path>
                  <path d="m17 19-5 3-5 3"></path>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Lightning Fast</h3>
              <p className="text-sm text-neutral-400">
                Sub-50ms redirects powered by Upstash Redis and Vercel Edge Network.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel rounded-2xl p-6 hover:bg-neutral-900/80 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-amber-400"
                >
                  <path d="M3 3v18h18"></path>
                  <path d="m19 9-7 7-4-4"></path>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Real-time Analytics</h3>
              <p className="text-sm text-neutral-400">
                Track clicks, geolocation, and user behavior with detailed insights.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel rounded-2xl p-6 hover:bg-neutral-900/80 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-purple-400"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Enterprise Security</h3>
              <p className="text-sm text-neutral-400">
                Row-level security, rate limiting, and abuse protection built-in.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Global Reach Section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-on-scroll">
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] ring-1 uppercase tracking-tight font-medium bg-orange-400/10 text-orange-300 ring-orange-300/20">
                Global Reach
              </span>
              <h2 className="mt-6 text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-4">
                Serving users <span className="text-orange-400">worldwide</span>
              </h2>
              <p className="text-neutral-400 mb-8">
                Our edge network ensures your links are accessible from anywhere in the world with
                minimal latency. Track clicks from every corner of the globe.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                  <div>
                    <div className="text-white font-semibold">200+ Countries</div>
                    <div className="text-sm text-neutral-400">Global coverage</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                  <div>
                    <div className="text-white font-semibold">Edge Network</div>
                    <div className="text-sm text-neutral-400">Lowest latency possible</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                  <div>
                    <div className="text-white font-semibold">Real-time Tracking</div>
                    <div className="text-sm text-neutral-400">Geolocation analytics</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative h-[400px] glass-panel rounded-2xl p-8 flex items-center justify-center animate-on-scroll">
              <DottedMap
                width={800}
                height={400}
                mapSamples={8000}
                dotRadius={0.3}
                markerColor="#f97316"
                markers={[
                  { lat: 40.7128, lng: -74.006, size: 0.8 },
                  { lat: 51.5074, lng: -0.1278, size: 0.8 },
                  { lat: 35.6762, lng: 139.6503, size: 0.8 },
                  { lat: -33.8688, lng: 151.2093, size: 0.8 },
                  { lat: 55.7558, lng: 37.6173, size: 0.8 },
                ]}
                className="text-orange-400/30"
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
