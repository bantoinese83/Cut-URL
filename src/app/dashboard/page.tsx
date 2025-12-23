import { createClient } from '@/utils/supabase/server';
import { Title, BarList } from '@tremor/react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import DeleteButton from './DeleteButton';
import CopyButton from './CopyButton';
import Footer from '../components/Footer';
import AnalyticsMap from '@/components/AnalyticsMap';
import ClickChart from '@/components/ClickChart';
import Logo from '@/components/Logo';
import { DashboardContent } from './DashboardContent';

// Cache date calculations to avoid repeated Date object creation
const NOW = new Date();
const THIRTY_DAYS_AGO = new Date(NOW.getTime() - 30 * 24 * 60 * 60 * 1000);
const LAST_24_HOURS = new Date(NOW.getTime() - 24 * 60 * 60 * 1000);

export default async function Dashboard() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/login');
  }

  // OPTIMIZATION 1: Fetch only required fields and use DB-level filtering
  const { data: links, error } = await supabase
    .from('links')
    .select('id, short_key, long_url, title, clicks_count, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error fetching links:', error);
    }
  }

  // OPTIMIZATION 2: Filter clicks at DB level instead of fetching all
  const linkIds = links?.map((link) => link.id) || [];

  // Fetch only clicks from last 30 days for chart data
  const { data: recentClicks } = await supabase
    .from('clicks')
    .select('clicked_at, country, city, user_agent')
    .in('link_id', linkIds)
    .gte('clicked_at', THIRTY_DAYS_AGO.toISOString())
    .order('clicked_at', { ascending: false });

  // Fetch all clicks only for country/device stats (could be further optimized)
  const { data: allClicks } =
    linkIds.length > 0
      ? await supabase
          .from('clicks')
          .select('country, user_agent, clicked_at')
          .in('link_id', linkIds)
      : { data: null };

  // OPTIMIZATION 3: Single-pass data processing using Map for O(1) lookups
  const totalClicks = links?.reduce((acc, curr) => acc + (curr.clicks_count || 0), 0) || 0;
  const totalLinks = links?.length || 0;

  // Process chart data in single pass
  const clicksByDateMap = new Map<string, number>();
  const thirtyDaysAgoTime = THIRTY_DAYS_AGO.getTime();

  (recentClicks || []).forEach((click) => {
    const clickTime = new Date(click.clicked_at).getTime();
    if (clickTime >= thirtyDaysAgoTime) {
      const date = new Date(click.clicked_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      clicksByDateMap.set(date, (clicksByDateMap.get(date) || 0) + 1);
    }
  });

  // Convert map to sorted array
  const chartData = Array.from(clicksByDateMap.entries())
    .map(([date, clicks]) => ({ date, clicks }))
    .sort((a, b) => {
      // Parse dates for proper sorting
      const dateA = new Date(a.date + ', ' + NOW.getFullYear());
      const dateB = new Date(b.date + ', ' + NOW.getFullYear());
      return dateA.getTime() - dateB.getTime();
    });

  // OPTIMIZATION 4: Single-pass aggregation for country and device stats
  const countryMap = new Map<string, number>();
  const deviceStats = {
    mobile: 0,
    tablet: 0,
    desktop: 0,
    chrome: 0,
    firefox: 0,
    safari: 0,
    edge: 0,
  };

  const last24HoursTime = LAST_24_HOURS.getTime();
  let clicksLast24h = 0;

  (allClicks || []).forEach((click) => {
    // Country aggregation
    const country = click.country || 'Unknown';
    countryMap.set(country, (countryMap.get(country) || 0) + 1);

    // Device/Browser detection (single pass)
    const ua = (click.user_agent || '').toLowerCase();

    // Device type (mutually exclusive)
    if (ua.includes('mobile')) {
      deviceStats.mobile++;
    } else if (ua.includes('tablet')) {
      deviceStats.tablet++;
    } else {
      deviceStats.desktop++;
    }

    // Browser detection (can be multiple, but we count primary)
    if (ua.includes('chrome') && !ua.includes('edg')) {
      deviceStats.chrome++;
    } else if (ua.includes('firefox')) {
      deviceStats.firefox++;
    } else if (ua.includes('safari') && !ua.includes('chrome')) {
      deviceStats.safari++;
    } else if (ua.includes('edg')) {
      deviceStats.edge++;
    }

    // Count last 24h clicks (only if clicked_at exists)
    if (click.clicked_at) {
      const clickTime = new Date(click.clicked_at).getTime();
      if (clickTime >= last24HoursTime) {
        clicksLast24h++;
      }
    }
  });

  const countryData = Array.from(countryMap.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // OPTIMIZATION 5: Efficient top links calculation (single pass with heap-like approach)
  const topLinks =
    links
      ?.filter((link) => (link.clicks_count || 0) > 0)
      .sort((a, b) => (b.clicks_count || 0) - (a.clicks_count || 0))
      .slice(0, 10)
      .map((link) => ({
        name: link.title || link.short_key,
        value: link.clicks_count || 0,
        href: `/r/${link.short_key}`,
      })) || [];

  // Calculate average clicks per day efficiently
  const daysSinceFirstLink =
    links && links.length > 0 && links[links.length - 1]
      ? Math.max(
          1,
          Math.floor(
            (NOW.getTime() - new Date(links[links.length - 1]!.created_at).getTime()) /
              (24 * 60 * 60 * 1000)
          )
        )
      : 1;
  const avgClicksPerDay = Math.round(totalClicks / daysSinceFirstLink);

  return (
    <DashboardContent>
      <div className="min-h-screen text-white antialiased relative">
        {/* Background Gradients */}
        <div className="fixed inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 blur-[100px] w-[1000px] h-[400px] bg-orange-900/20 rounded-full"></div>
          <div className="absolute bottom-0 right-1/4 blur-[120px] w-[800px] h-[300px] bg-amber-900/15 rounded-full"></div>
        </div>

        {/* Navigation */}
        <nav className="fixed z-50 bg-[#050505]/80 w-full border-white/5 border-b top-0 backdrop-blur-md">
          <div className="flex h-16 max-w-7xl mx-auto px-6 items-center justify-between">
            <Logo />

            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="text-xs font-medium text-neutral-400 hover:text-white transition-colors hidden sm:block"
              >
                Create Link
              </Link>
              <Link
                href="/auth/logout"
                className="text-xs font-medium text-neutral-400 hover:text-white transition-colors"
              >
                Sign Out
              </Link>
              <Link
                href="/dashboard"
                className="relative border-gradient bg-transparent hover:bg-white/10 transition-colors text-xs font-semibold text-white rounded-full px-4 py-1.5"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </nav>

        <div className="container mx-auto px-4 py-8 max-w-7xl pt-24">
          {/* Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-sm border-orange-500/20 bg-orange-500/10 text-orange-300 mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-orange-400"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              Analytics Dashboard
            </div>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-6 font-display">
              Your <span className="text-orange-400">Link Analytics</span>
            </h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <div className="text-3xl font-bold text-orange-400 mb-1">
                  {totalClicks.toLocaleString()}
                </div>
                <p className="text-neutral-400 text-sm">Total Clicks</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-amber-400 mb-1">{totalLinks}</div>
                <p className="text-neutral-400 text-sm">Total Links</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-400 mb-1">{clicksLast24h}</div>
                <p className="text-neutral-400 text-sm">Last 24h</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-400 mb-1">{avgClicksPerDay}</div>
                <p className="text-neutral-400 text-sm">Avg/Day</p>
              </div>
            </div>
          </div>

          {/* Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Click Timeline */}
            <div className="glass-panel rounded-2xl p-6">
              <Title className="text-white mb-4 font-display">Clicks Over Time (30 days)</Title>
              <ClickChart data={chartData} type="line" />
            </div>

            {/* Top Countries */}
            <div className="glass-panel rounded-2xl p-6">
              <Title className="text-white mb-4 font-display">Top Countries</Title>
              {countryData.length > 0 ? (
                <BarList
                  data={countryData.map((c) => ({ name: c.country, value: c.count }))}
                  className="mt-4"
                  color="orange"
                />
              ) : (
                <p className="text-neutral-400 mt-4">
                  No location data yet. Share your links to see where your visitors are from!
                </p>
              )}
            </div>
          </div>

          {/* Map Visualization */}
          {countryData.length > 0 && (
            <div className="mb-8">
              <AnalyticsMap
                clicks={countryData.map((c) => ({
                  country: c.country,
                  city: '',
                  count: c.count,
                }))}
              />
            </div>
          )}

          {/* Device & Browser Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Device Stats */}
            <div className="glass-panel rounded-2xl p-6">
              <Title className="text-white mb-4 font-display">Device Types</Title>
              <div className="space-y-4 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-300">Desktop</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orange-400 rounded-full"
                        style={{
                          width: `${
                            totalClicks > 0 ? ((deviceStats.desktop || 0) / totalClicks) * 100 : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-orange-400 w-12 text-right">
                      {deviceStats.desktop || 0}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-300">Mobile</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full"
                        style={{
                          width: `${
                            totalClicks > 0 ? ((deviceStats.mobile || 0) / totalClicks) * 100 : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-amber-400 w-12 text-right">
                      {deviceStats.mobile || 0}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-300">Tablet</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-400 rounded-full"
                        style={{
                          width: `${
                            totalClicks > 0 ? ((deviceStats.tablet || 0) / totalClicks) * 100 : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-purple-400 w-12 text-right">
                      {deviceStats.tablet || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Browser Stats */}
            <div className="glass-panel rounded-2xl p-6">
              <Title className="text-white mb-4 font-display">Browsers</Title>
              <div className="space-y-4 mt-4">
                {deviceStats.chrome > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-300">Chrome</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-400 rounded-full"
                          style={{
                            width: `${
                              totalClicks > 0 ? ((deviceStats.chrome || 0) / totalClicks) * 100 : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-blue-400 w-12 text-right">
                        {deviceStats.chrome || 0}
                      </span>
                    </div>
                  </div>
                )}
                {deviceStats.safari > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-300">Safari</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 rounded-full"
                          style={{
                            width: `${
                              totalClicks > 0 ? ((deviceStats.safari || 0) / totalClicks) * 100 : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-cyan-400 w-12 text-right">
                        {deviceStats.safari || 0}
                      </span>
                    </div>
                  </div>
                )}
                {deviceStats.firefox > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-300">Firefox</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full"
                          style={{
                            width: `${
                              totalClicks > 0 ? ((deviceStats.firefox || 0) / totalClicks) * 100 : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-orange-500 w-12 text-right">
                        {deviceStats.firefox || 0}
                      </span>
                    </div>
                  </div>
                )}
                {deviceStats.edge > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-300">Edge</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{
                            width: `${
                              totalClicks > 0 ? ((deviceStats.edge || 0) / totalClicks) * 100 : 0
                            }%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-blue-500 w-12 text-right">
                        {deviceStats.edge || 0}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="glass-panel rounded-2xl p-6">
              <Title className="text-white mb-4 font-display">Top Performing Links</Title>
              {topLinks.length > 0 ? (
                <BarList data={topLinks} className="mt-4" color="orange" />
              ) : (
                <div className="mt-4 text-center py-8">
                  <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center mx-auto mb-3">
                    <svg
                      className="w-6 h-6 text-orange-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </div>
                  <p className="text-neutral-400 text-sm">
                    No clicks yet. Share your links to see analytics here!
                  </p>
                </div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <Title className="text-white mb-4 font-display">Recent Activity</Title>
              <div className="mt-4 space-y-3">
                {links && links.length > 0 ? (
                  links.slice(0, 5).map((link) => (
                    <div
                      key={link.id}
                      className="flex items-center justify-between p-3 bg-[#0A0A0A]/50 rounded-xl border border-white/5 hover:border-orange-500/20 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {link.title || 'Untitled Link'}
                        </p>
                        <p className="text-xs text-neutral-400 truncate mt-1">{link.long_url}</p>
                        <p className="text-xs text-orange-400 font-mono mt-1">
                          /r/{link.short_key}
                        </p>
                      </div>
                      <div className="ml-4 text-right">
                        <p className="text-lg font-bold text-orange-400">
                          {link.clicks_count || 0}
                        </p>
                        <p className="text-xs text-neutral-400">clicks</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-3">
                      <svg
                        className="w-6 h-6 text-amber-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-neutral-400 text-sm">
                      No recent activity. Create and share links to see them here!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* All Links Table */}
          <div className="glass-panel rounded-2xl p-6">
            <Title className="text-white mb-6 font-display">All Links</Title>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-neutral-300">
                      Title
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-neutral-300">
                      Short URL
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-neutral-300">
                      Original URL
                    </th>
                    <th className="text-center py-4 px-4 text-sm font-semibold text-neutral-300">
                      Clicks
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-neutral-300">
                      Created
                    </th>
                    <th className="text-center py-4 px-4 text-sm font-semibold text-neutral-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {links && links.length > 0 ? (
                    links.map((link) => (
                      <tr
                        key={link.id}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <td className="py-4 px-4 text-sm text-white">
                          {link.title || 'Untitled Link'}
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <CopyButton shortKey={link.short_key} />
                        </td>
                        <td className="py-4 px-4 text-sm text-neutral-400 truncate max-w-xs">
                          {link.long_url}
                        </td>
                        <td className="py-4 px-4 text-sm text-center text-white font-bold text-orange-400">
                          {link.clicks_count || 0}
                        </td>
                        <td className="py-4 px-4 text-sm text-neutral-400">
                          {new Date(link.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <DeleteButton linkId={link.id} linkKey={link.short_key} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center">
                            <svg
                              className="w-8 h-8 text-orange-400"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                              />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-white mb-2">
                              No links yet
                            </h3>
                            <p className="text-neutral-400 mb-4 max-w-md">
                              Create your first short link to start tracking clicks and analytics.
                              Share it anywhere and watch the insights roll in!
                            </p>
                            <Link
                              href="/"
                              className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white font-semibold rounded-full transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(249,115,22,0.3)]"
                            >
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 4v16m8-8H4"
                                />
                              </svg>
                              Create Your First Link
                            </Link>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </DashboardContent>
  );
}
