import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ChartProps {
  data: { date: string; clicks: number }[];
}

export default function ClicksChart({ data }: ChartProps) {
  const [range, setRange] = useState<'7d' | '30d'>('30d');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const filteredData = range === '7d' ? data.slice(-7) : data.slice(-30);

  const maxClicks = Math.max(...filteredData.map((d) => d.clicks), 5);
  const chartHeight = 160;
  const chartWidth = 600;
  const paddingX = 20;
  const paddingY = 20;

  const points = filteredData.map((d, i) => {
    const x = paddingX + (i / Math.max(filteredData.length - 1, 1)) * (chartWidth - paddingX * 2);
    const y = chartHeight - paddingY - (d.clicks / maxClicks) * (chartHeight - paddingY * 2);
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${chartHeight - paddingY} Z`
    : '';

  return (
    <Card className="bg-zinc-900/40 border-zinc-800">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="text-sm font-medium text-zinc-100">Clicks Over Time</CardTitle>
          <p className="text-xs text-zinc-400 mt-0.5">Real-time aggregate engagement</p>
        </div>
        <div className="flex gap-1 bg-zinc-900 p-0.5 rounded-md border border-zinc-800">
          <Button
            variant={range === '7d' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setRange('7d')}
            className="h-6 px-2 text-[11px]"
          >
            7d
          </Button>
          <Button
            variant={range === '30d' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setRange('30d')}
            className="h-6 px-2 text-[11px]"
          >
            30d
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="relative w-full h-[180px]">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="zincGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fafafa" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#fafafa" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal guide lines */}
            {[0, 0.5, 1].map((ratio, i) => {
              const y = paddingY + ratio * (chartHeight - paddingY * 2);
              return (
                <line
                  key={i}
                  x1={paddingX}
                  y1={y}
                  x2={chartWidth - paddingX}
                  y2={y}
                  stroke="#27272a"
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Area fill */}
            {areaD && <path d={areaD} fill="url(#zincGradient)" />}

            {/* Line */}
            {pathD && <path d={pathD} fill="none" stroke="#fafafa" strokeWidth="2" strokeLinecap="round" />}

            {/* Data points */}
            {points.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={hoveredIndex === i ? 4 : 2.5}
                fill="#fafafa"
                className="transition-all cursor-pointer"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            ))}
          </svg>

          {/* Hover tooltip */}
          {hoveredIndex !== null && points[hoveredIndex] && (
            <div
              className="absolute pointer-events-none p-2 rounded-md bg-zinc-950 border border-zinc-800 text-[11px] shadow-xl z-10 -translate-x-1/2 -translate-y-full"
              style={{
                left: `${(points[hoveredIndex].x / chartWidth) * 100}%`,
                top: `${(points[hoveredIndex].y / chartHeight) * 100 - 8}%`,
              }}
            >
              <p className="text-zinc-400 font-mono">{points[hoveredIndex].date}</p>
              <p className="font-semibold text-zinc-100">
                {points[hoveredIndex].clicks} click{points[hoveredIndex].clicks === 1 ? '' : 's'}
              </p>
            </div>
          )}
        </div>

        {/* Date labels */}
        <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1 px-2">
          <span>{filteredData[0]?.date}</span>
          <span>{filteredData[Math.floor(filteredData.length / 2)]?.date}</span>
          <span>{filteredData[filteredData.length - 1]?.date}</span>
        </div>
      </CardContent>
    </Card>
  );
}

