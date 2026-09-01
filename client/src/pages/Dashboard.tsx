import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api, type UrlItem, type DashboardData } from '@/lib/api';
import ShortenForm from '@/components/ShortenForm';
import ClicksChart from '@/components/ClicksChart';
import AnalyticsBreakdown from '@/components/AnalyticsBreakdown';
import QrModal from '@/components/QrModal';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Link2,
  MousePointerClick,
  TrendingUp,
  Activity,
  Copy,
  Check,
  Trash2,
  QrCode,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
}) {
  return (
    <Card className="bg-zinc-900/40 border-zinc-800">
      <CardContent className="p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs text-zinc-400">{label}</p>
          <p className="text-2xl font-bold tracking-tight text-zinc-100">{value}</p>
        </div>
        <div className="h-9 w-9 rounded-md bg-zinc-800/80 border border-zinc-750 flex items-center justify-center">
          <Icon className="h-4 w-4 text-zinc-300" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [urls, setUrls] = useState<UrlItem[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedQr, setSelectedQr] = useState<{ url: string; code: string } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [urlsData, dashData] = await Promise.all([
        api.getUrls(),
        api.getDashboard(),
      ]);
      setUrls(urlsData);
      setDashboard(dashData);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleCopy = async (shortUrl: string, id: string) => {
    await navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this short link?')) return;
    try {
      await api.deleteUrl(id);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <div className="h-6 w-6 border-2 border-zinc-400 border-t-zinc-100 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Welcome back, {user?.name || 'Explorer'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Overview of your shortened links and traffic performance
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={refreshing}
          className="self-start sm:self-auto gap-1.5 border-zinc-800 text-zinc-300 hover:bg-zinc-900"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Quick Shorten Bar */}
      <Card className="bg-zinc-900/30 border-zinc-850 p-4">
        <ShortenForm onSuccess={loadData} />
      </Card>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard icon={Link2} label="Total Links" value={dashboard?.totalLinks ?? urls.length} />
        <MetricCard icon={MousePointerClick} label="Total Clicks" value={dashboard?.totalClicks ?? 0} />
        <MetricCard icon={TrendingUp} label="Avg Clicks / Link" value={dashboard?.avgClicks ?? 0} />
        <MetricCard icon={Activity} label="Active Links" value={dashboard?.activeLinks ?? urls.length} />
      </div>

      {/* Clicks Chart */}
      {dashboard?.chartData && <ClicksChart data={dashboard.chartData} />}

      {/* Analytics Breakdown */}
      {dashboard && (
        <AnalyticsBreakdown
          browsers={dashboard.browsers || []}
          devices={dashboard.devices || []}
          referrers={dashboard.referrers || []}
        />
      )}

      {/* Links Management Table */}
      <Card className="bg-zinc-900/40 border-zinc-800 overflow-hidden">
        <div className="p-4 sm:p-5 flex items-center justify-between border-b border-zinc-850">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">Your Short Links</h2>
            <p className="text-xs text-zinc-400 mt-0.5">Manage, share, and track all your destinations</p>
          </div>
          <Badge variant="secondary" className="font-mono text-xs">
            {urls.length} link{urls.length === 1 ? '' : 's'}
          </Badge>
        </div>

        {urls.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="h-10 w-10 mx-auto rounded-full bg-zinc-800/80 flex items-center justify-center">
              <Link2 className="h-5 w-5 text-zinc-400" />
            </div>
            <p className="text-sm text-zinc-300 font-medium">No links created yet</p>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Paste a URL in the box above to generate your first tracked short link.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/60 text-zinc-400 border-b border-zinc-850">
                <tr>
                  <th className="px-4 py-3 font-medium">Short Link</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Original URL</th>
                  <th className="px-4 py-3 font-medium">Clicks</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Created</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850/60">
                {urls.map((link) => (
                  <tr key={link.id} className="hover:bg-zinc-900/50 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 font-mono">
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-zinc-200 hover:text-zinc-50 hover:underline flex items-center gap-1"
                        >
                          /{link.shortCode}
                          <ExternalLink className="h-3 w-3 text-zinc-500" />
                        </a>
                      </div>
                      <p className="text-[11px] text-zinc-500 truncate max-w-[200px] md:hidden mt-0.5">
                        {link.originalUrl}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <p className="text-zinc-400 truncate max-w-[280px]" title={link.originalUrl}>
                        {link.originalUrl}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge variant="outline" className="font-mono text-zinc-300 bg-zinc-900/60">
                        {link.clicks}
                      </Badge>
                    </td>

                    <td className="px-4 py-3.5 hidden sm:table-cell text-zinc-400 font-mono text-[11px]">
                      {new Date(link.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(link.shortUrl, link.id)}
                          className="h-7 w-7 p-0 text-zinc-400 hover:text-zinc-100"
                          title="Copy link"
                        >
                          {copiedId === link.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedQr({ url: link.shortUrl, code: link.shortCode })}
                          className="h-7 w-7 p-0 text-zinc-400 hover:text-zinc-100"
                          title="View QR Code"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(link.id)}
                          className="h-7 w-7 p-0 text-zinc-500 hover:text-red-400"
                          title="Delete link"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* QR Code Modal */}
      {selectedQr && (
        <QrModal
          open={Boolean(selectedQr)}
          onOpenChange={(open) => !open && setSelectedQr(null)}
          url={selectedQr.url}
          shortCode={selectedQr.code}
        />
      )}
    </div>
  );
}

