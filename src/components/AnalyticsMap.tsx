'use client';

import { memo, useMemo } from 'react';
import { DottedMap } from './DottedMap';

interface ClickLocation {
  country: string;
  city: string;
  count: number;
  lat?: number;
  lng?: number;
}

interface AnalyticsMapProps {
  clicks: ClickLocation[];
}

// Country to coordinates mapping (simplified)
// Vercel provides country codes, but we'll handle both codes and names
const COUNTRY_COORDS: Record<string, { lat: number; lng: number }> = {
  // Country codes (from Vercel headers)
  US: { lat: 39.8283, lng: -98.5795 },
  GB: { lat: 55.3781, lng: -3.436 },
  CA: { lat: 56.1304, lng: -106.3468 },
  AU: { lat: -25.2744, lng: 133.7751 },
  DE: { lat: 51.1657, lng: 10.4515 },
  FR: { lat: 46.2276, lng: 2.2137 },
  JP: { lat: 36.2048, lng: 138.2529 },
  CN: { lat: 35.8617, lng: 104.1954 },
  IN: { lat: 20.5937, lng: 78.9629 },
  BR: { lat: -14.235, lng: -51.9253 },
  MX: { lat: 23.6345, lng: -102.5528 },
  RU: { lat: 61.524, lng: 105.3188 },
  ES: { lat: 40.4637, lng: -3.7492 },
  IT: { lat: 41.8719, lng: 12.5674 },
  NL: { lat: 52.1326, lng: 5.2913 },
  SE: { lat: 60.1282, lng: 18.6435 },
  PL: { lat: 51.9194, lng: 19.1451 },
  Unknown: { lat: 0, lng: 0 },
} as const;

function AnalyticsMap({ clicks }: AnalyticsMapProps) {
  // Memoize marker calculation to avoid recalculation on every render
  const markers = useMemo(() => {
    return clicks
      .filter((click) => click.country && click.country !== 'Unknown')
      .map((click) => {
        // Try country code first, then try full country name
        const countryKey = click.country.toUpperCase();
        const coords = COUNTRY_COORDS[countryKey] ||
          COUNTRY_COORDS[click.country] ||
          COUNTRY_COORDS['Unknown'] || { lat: 0, lng: 0 };
        return {
          lat: coords.lat,
          lng: coords.lng,
          size: Math.min(1.5, 0.5 + click.count / 10), // Scale marker size by clicks
          country: click.country,
          count: click.count,
        };
      })
      .filter((m) => m.lat !== 0 && m.lng !== 0);
  }, [clicks]);

  // Memoize top countries for legend
  const topCountries = useMemo(() => {
    return clicks
      .filter((c) => c.country && c.country !== 'Unknown')
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [clicks]);

  return (
    <div className="relative h-[500px] w-full glass-panel rounded-2xl p-8 overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center">
        <DottedMap
          width={1200}
          height={600}
          mapSamples={10000}
          dotRadius={0.25}
          markerColor="#f97316"
          markers={markers}
          className="text-orange-400/20"
        />
      </div>
      {/* Legend */}
      <div className="absolute bottom-4 left-4 glass-panel rounded-lg p-4 z-10">
        <h4 className="text-sm font-semibold text-white mb-3">Top Countries</h4>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {topCountries.map((click) => (
            <div key={click.country} className="flex items-center justify-between gap-4 text-xs">
              <span className="text-neutral-300">{click.country}</span>
              <span className="text-orange-400 font-semibold">{click.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Memoize component to prevent unnecessary re-renders
export default memo(AnalyticsMap);
