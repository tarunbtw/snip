import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, type UrlStatsData } from '@/lib/api';
import ClicksChart from '@/components/ClicksChart';
import AnalyticsBreakdown from '@/components/AnalyticsBreakdown';
import QrModal from '@/components/QrModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowLeft,
  ExternalLink,
  Copy,
  Check,
  QrCode,
  Trash2,
  MousePointerClick,
  Compass,
  Monitor,
  Globe,
  Clock,
  Calendar,
  RefreshCw,
} from 'lucide-react';

export default function LinkDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [data, setData] = useState<UrlStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const loadStats = useCallback(async (isRefresh = false) => {
    if (!id) return;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const stats = await api.getUrlStats(id);
      setData(stats);
    } catch (err: any) {
      console.error('Failed to load link statistics:', err);
      setError(err.message || 'Link not found or failed to load');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleCopy = async () => {
    if (!data?.url) return;
    await navigator.clipboard.writeText(data.url.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!data?.url) return;
    if (!window.confirm('Are you sure you want to delete this short link? All click data will be lost.')) {
      return;
    }

    try {
      await api.deleteUrl(data.url.id);
      navigate('/dashboard');
    } catch (err: any) {
      alert(err.message || 'Failed to delete short link');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="h-6 w-6 border-2 border-zinc-500 border-t-zinc-100 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <Card className="p-8 text-center space-y-4">
          <p className="text-sm text-zinc-300 font-medium">{error || 'Link not found'}</p>
          <p className="text-xs text-zinc-500">The link may have been deleted or the ID is invalid.</p>
          <div className="pt-2">
            <Link to="/dashboard">
              <Button variant="outline" size="sm" className="gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const { url, chartData, browsers, devices, referrers, recentClicks } = data;
  const isExpired = url.expiresAt && new Date(url.expiresAt) < new Date();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Navigation Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100 font-mono">
              /{url.shortCode}
            </h1>
            <Badge variant="secondary" className="font-mono text-xs">
              {isExpired ? 'Expired' : 'Active'}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span className="truncate max-w-md sm:max-w-xl" title={url.originalUrl}>
              {url.originalUrl}
            </span>
            <a
              href={url.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-500 hover:text-zinc-200"
              title="Open destination URL"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadStats(true)}
            disabled={refreshing}
            className="gap-1.5"
            title="Refresh analytics"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="gap-1.5"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setQrOpen(true)}
            className="gap-1.5"
          >
            <QrCode className="h-3.5 w-3.5" />
            QR Code
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            className="text-zinc-500 hover:text-red-400"
            title="Delete short link"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-zinc-400">Total Clicks</p>
              <p className="text-2xl font-bold tracking-tight text-zinc-100">{url.clicks}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-zinc-850/80 border border-zinc-750 flex items-center justify-center shadow-sm">
              <MousePointerClick className="h-4 w-4 text-zinc-300" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-zinc-400">Referrers</p>
              <p className="text-2xl font-bold tracking-tight text-zinc-100">{referrers.length}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-zinc-850/80 border border-zinc-750 flex items-center justify-center shadow-sm">
              <Compass className="h-4 w-4 text-zinc-300" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-zinc-400">Top Device</p>
              <p className="text-lg font-bold tracking-tight text-zinc-100 truncate max-w-[120px]">
                {devices[0]?.name || 'Direct'}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-zinc-850/80 border border-zinc-750 flex items-center justify-center shadow-sm">
              <Monitor className="h-4 w-4 text-zinc-300" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-zinc-400">Top Browser</p>
              <p className="text-lg font-bold tracking-tight text-zinc-100 truncate max-w-[120px]">
                {browsers[0]?.name || 'Direct'}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-zinc-850/80 border border-zinc-750 flex items-center justify-center shadow-sm">
              <Globe className="h-4 w-4 text-zinc-300" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clicks Over Time Chart */}
      {chartData && (
        <ClicksChart
          data={chartData}
          title={`Traffic for /${url.shortCode}`}
          subtitle="Real-time aggregate engagement for this destination"
        />
      )}

      {/* Analytics Breakdown */}
      <AnalyticsBreakdown
        browsers={browsers}
        devices={devices}
        referrers={referrers}
      />

      {/* Recent Clicks Stream */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-zinc-800/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-zinc-400" />
            <h2 className="text-base font-semibold text-zinc-100">Click Activity Stream</h2>
          </div>
          <Badge variant="secondary" className="font-mono text-xs">
            {recentClicks.length} recorded
          </Badge>
        </div>

        <CardContent className="p-0">
          {recentClicks.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm text-zinc-400">No clicks recorded yet</p>
              <p className="text-xs text-zinc-500">
                Share <span className="font-mono text-zinc-300">{url.shortUrl}</span> to begin collecting click data.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-850/40 text-xs">
              {recentClicks.map((click) => (
                <div key={click.id} className="p-4 flex items-center justify-between gap-4 hover:bg-zinc-900/40 transition-colors">
                  <div className="space-y-1 min-w-0">
                    <p className="font-medium text-zinc-200">
                      {click.browser} on {click.os} ({click.device})
                    </p>
                    <p className="text-[11px] text-zinc-400 truncate">
                      Referrer: <span className="text-zinc-300">{click.referrer}</span> · Location: <span className="text-zinc-300">{click.country}</span>
                    </p>
                  </div>
                  <span className="text-[11px] text-zinc-500 font-mono shrink-0">
                    {new Date(click.timestamp).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* QR Modal */}
      {qrOpen && (
        <QrModal
          open={qrOpen}
          onOpenChange={setQrOpen}
          url={url.shortUrl}
          shortCode={url.shortCode}
        />
      )}
    </div>
  );
}

