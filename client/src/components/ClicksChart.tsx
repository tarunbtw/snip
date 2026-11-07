import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3 } from 'lucide-react';

interface ChartProps {
  data: { date: string; clicks: number }[];
  title?: string;
  subtitle?: string;
}

export default function ClicksChart({
  data,
  title = 'Clicks Over Time',
  subtitle,
}: ChartProps) {
  const [range, setRange] = useState<'7d' | '30d'>('30d');
  const [hoveredDay, setHoveredDay] = useState<{ date: string; clicks: number; x: number } | null>(null);

  const filteredData = range === '7d' ? data.slice(-7) : data.slice(-30);
  const totalClicks = filteredData.reduce((sum, d) => sum + d.clicks, 0);
  const maxClicks = Math.max(...filteredData.map((d) => d.clicks), 1);

  const formatDate = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        return `${monthNames[m]} ${d}`;
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <Card className="border border-zinc-800/60 bg-zinc-900/30">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-zinc-400" />
            <CardTitle className="text-sm font-medium text-zinc-100">{title}</CardTitle>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-zinc-100">{totalClicks}</span>
            <span className="text-xs text-zinc-400">
              {subtitle || `click${totalClicks === 1 ? '' : 's'} in the last ${range === '7d' ? '7 days' : '30 days'}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-zinc-900/80 p-1 rounded-xl border border-zinc-800/70 self-start sm:self-auto">
          <Button
            variant={range === '7d' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setRange('7d')}
            className={`h-7 px-3 text-xs rounded-lg transition-colors ${
              range === '7d' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            7d
          </Button>
          <Button
            variant={range === '30d' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setRange('30d')}
            className={`h-7 px-3 text-xs rounded-lg transition-colors ${
              range === '30d' ? 'bg-zinc-800 text-zinc-100 font-medium' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            30d
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {/* Bar chart area with gridlines */}
        <div className="relative h-44 w-full flex items-end gap-1 sm:gap-1.5 pt-6 pb-2 px-1">
          {/* Subtle background horizontal grid lines */}
          <div className="absolute inset-x-1 inset-y-6 flex flex-col justify-between pointer-events-none opacity-30">
            <div className="border-b border-dashed border-zinc-700 w-full" />
            <div className="border-b border-dashed border-zinc-700 w-full" />
            <div className="border-b border-zinc-700 w-full" />
          </div>

          {/* Tooltip */}
          {hoveredDay && (
            <div
              className="absolute pointer-events-none -top-1 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] shadow-xl z-20 -translate-x-1/2 flex items-center gap-2 whitespace-nowrap animate-in fade-in duration-150"
              style={{ left: `${hoveredDay.x}%` }}
            >
              <span className="text-zinc-400 font-mono">{formatDate(hoveredDay.date)}</span>
              <span className="font-semibold text-zinc-100">
                {hoveredDay.clicks} click{hoveredDay.clicks === 1 ? '' : 's'}
              </span>
            </div>
          )}

          {filteredData.map((item, index) => {
            const hasClicks = item.clicks > 0;
            const heightPercent = hasClicks
              ? Math.max(Math.round((item.clicks / maxClicks) * 100), 12)
              : 4; // subtle bottom tick when 0

            const xPosition = ((index + 0.5) / filteredData.length) * 100;

            return (
              <div
                key={item.date}
                className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer relative z-10"
                onMouseEnter={() => setHoveredDay({ date: item.date, clicks: item.clicks, x: xPosition })}
                onMouseLeave={() => setHoveredDay(null)}
              >
                <div
                  className={`w-full max-w-[22px] transition-all duration-200 ${
                    hasClicks
                      ? 'bg-zinc-100 group-hover:bg-white rounded-t-sm shadow-sm'
                      : 'bg-zinc-800/60 group-hover:bg-zinc-700/80 rounded-sm'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Date scale */}
        <div className="flex justify-between text-[11px] text-zinc-500 font-mono pt-2 border-t border-zinc-800/40 px-1">
          <span>{formatDate(filteredData[0]?.date || '')}</span>
          {filteredData.length > 10 && (
            <span>{formatDate(filteredData[Math.floor(filteredData.length / 2)]?.date || '')}</span>
          )}
          <span>{formatDate(filteredData[filteredData.length - 1]?.date || '')}</span>
        </div>
      </CardContent>
    </Card>
  );
}
