import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, Monitor, Compass } from 'lucide-react';

interface BreakdownItem {
  name: string;
  value: number;
}

interface AnalyticsBreakdownProps {
  browsers: BreakdownItem[];
  devices: BreakdownItem[];
  referrers: BreakdownItem[];
}

function BreakdownList({
  items,
  title,
  icon: Icon,
}: {
  items: BreakdownItem[];
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  const total = items.reduce((acc, curr) => acc + curr.value, 0) || 1;

  return (
    <Card className="bg-zinc-900/40 border-zinc-800">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-medium text-zinc-100 flex items-center gap-2">
          <Icon className="h-4 w-4 text-zinc-400" />
          {title}
        </CardTitle>
        <span className="text-xs text-zinc-500 font-mono">{total} total</span>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {items.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4 text-center">No click data yet</p>
        ) : (
          items.slice(0, 5).map((item) => {
            const pct = Math.round((item.value / total) * 100);
            return (
              <div key={item.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300 truncate max-w-[150px]">{item.name}</span>
                  <span className="text-zinc-400 font-mono text-[11px]">
                    {item.value} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full bg-zinc-800/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-zinc-300 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

export default function AnalyticsBreakdown({ browsers, devices, referrers }: AnalyticsBreakdownProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <BreakdownList items={referrers} title="Referrers" icon={Compass} />
      <BreakdownList items={browsers} title="Browsers" icon={Globe} />
      <BreakdownList items={devices} title="Devices" icon={Monitor} />
    </div>
  );
}

