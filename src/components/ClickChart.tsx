'use client';

import { memo, useMemo } from 'react';
import { ResponsiveLine } from '@nivo/line';
import { ResponsiveBar } from '@nivo/bar';

interface ClickChartProps {
  data: Array<{ date: string; clicks: number }>;
  type?: 'line' | 'bar';
}

// Memoize theme object to avoid recreation on every render
const CHART_THEME = {
  background: 'transparent',
  text: {
    fontSize: 12,
    fill: '#888',
    fontFamily: 'var(--font-sans)',
  },
  axis: {
    domain: {
      line: {
        stroke: 'rgba(255,255,255,0.1)',
        strokeWidth: 1,
      },
    },
    ticks: {
      line: {
        stroke: 'rgba(255,255,255,0.1)',
        strokeWidth: 1,
      },
      text: {
        fill: '#888',
        fontSize: 12,
      },
    },
  },
  grid: {
    line: {
      stroke: 'rgba(255,255,255,0.1)',
      strokeWidth: 1,
      strokeDasharray: '3 3',
    },
  },
  tooltip: {
    container: {
      background: 'rgba(10, 10, 10, 0.95)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '8px',
      color: '#fff',
      padding: '8px 12px',
      fontSize: '12px',
    },
  },
} as const;

function ClickChart({ data, type = 'line' }: ClickChartProps) {
  // Memoize data transformation to avoid recalculation on every render
  const nivoData = useMemo(
    () => [
      {
        id: 'clicks',
        data: data.map((d) => ({
          x: d.date,
          y: d.clicks,
        })),
      },
    ],
    [data]
  );

  // Memoize bar chart data
  const barData = useMemo(() => data.map((d) => ({ date: d.date, clicks: d.clicks })), [data]);

  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-neutral-400">
        No clicks yet. Share your links to see analytics here!
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full">
      {type === 'line' ? (
        <ResponsiveLine
          data={nivoData}
          theme={CHART_THEME}
          margin={{ top: 20, right: 20, bottom: 50, left: 60 }}
          xScale={{ type: 'point' }}
          yScale={{
            type: 'linear',
            min: 'auto',
            max: 'auto',
            stacked: false,
            reverse: false,
          }}
          curve="monotoneX"
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: -45,
            legend: '',
            legendOffset: 36,
            legendPosition: 'middle',
          }}
          axisLeft={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            legend: 'Clicks',
            legendOffset: -50,
            legendPosition: 'middle',
          }}
          pointSize={6}
          pointColor="#f97316"
          pointBorderWidth={2}
          pointBorderColor="#fff"
          pointLabelYOffset={-12}
          enableArea={true}
          areaOpacity={0.1}
          areaBaselineValue={0}
          useMesh={true}
          colors={['#f97316']}
          lineWidth={2}
          enableGridX={true}
          enableGridY={true}
          enablePoints={true}
          enablePointLabel={false}
          isInteractive={true}
          enableSlices="x"
        />
      ) : (
        <ResponsiveBar
          data={barData}
          theme={CHART_THEME}
          keys={['clicks']}
          indexBy="date"
          margin={{ top: 20, right: 20, bottom: 50, left: 60 }}
          padding={0.3}
          valueScale={{ type: 'linear' }}
          indexScale={{ type: 'band', round: true }}
          colors={['#f97316']}
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: -45,
            legend: '',
            legendOffset: 36,
            legendPosition: 'middle',
          }}
          axisLeft={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            legend: 'Clicks',
            legendOffset: -50,
            legendPosition: 'middle',
          }}
          enableLabel={false}
          enableGridX={true}
          enableGridY={true}
          isInteractive={true}
          borderRadius={4}
        />
      )}
    </div>
  );
}

// Memoize component to prevent unnecessary re-renders
export default memo(ClickChart);
