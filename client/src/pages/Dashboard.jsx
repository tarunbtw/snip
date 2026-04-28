import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { urlsAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Link2,
  BarChart3,
  MousePointerClick,
  TrendingUp,
  Activity,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  ArrowRight,
  RefreshCw,
  Globe,
  Monitor,
  Smartphone,
  Clock,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const PIE_COLORS = ['#E2A336', '#D4943A', '#A8A29E', '#78716C', '#57534E', '#44403C'];

function MetricCard({ icon: Icon, label, value, trend, color = 'primary' }) {
  return (
    <Card className="bg-card/50 border-border/50 hover:border-border transition-colors">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className="text-2xl sm:text-3xl font-bold tracking-tight">{value}</p>
            {trend && (
              <p className="text-xs text-primary mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {trend}
              </p>
            )}
          </div>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
            <Icon className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-xl">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-sm font-semibold">
        {payload[0].value} click{payload[0].value !== 1 ? 's' : ''}
      </p>
    </div>
  );
}

function ClicksChart({ data, timeRange, onTimeRangeChange }) {
  const filteredData = React.useMemo(() => {
    if (!data) return [];
    const now = new Date();
    const ranges = { '7d': 7, '30d': 30, all: 9999 };
    const days = ranges[timeRange] || 30;
    return data.slice(-days);
  }, [data, timeRange]);

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-medium">Clicks Over Time</CardTitle>
        <div className="flex gap-1">
          {['7d', '30d', 'all'].map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onTimeRangeChange(range)}
              className="h-7 px-2.5 text-xs"
            >
              {range === 'all' ? 'All' : range}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="clicksGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E2A336" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#E2A336" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#A8A29E"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => {
                  const d = new Date(v);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }}
              />
              <YAxis stroke="#A8A29E" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="clicks"
                stroke="#E2A336"
                strokeWidth={2}
                fill="url(#clicksGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function BrowserPieChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">Browsers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">
            No click data yet
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">Browsers</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#141414',
                  border: '1px solid #27272A',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-3 mt-2 justify-center">
          {data.map((item, i) => (
            <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
              />
              {item.name}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function LinksTable({ links, onDelete, onCopy, copiedId }) {
  if (!links || links.length === 0) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardContent className="p-12 text-center">
          <Link2 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No links yet. Create your first one above!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 border-border/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50">
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Short URL</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Original URL</th>
              <th className="text-left text-xs font-medium text-muted-foreground p-4">Clicks</th>
              <th className="hidden sm:table-cell text-left text-xs font-medium text-muted-foreground p-4">Created</th>
              <th className="text-right text-xs font-medium text-muted-foreground p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {links.map((link) => (
              <tr key={link.id} className="border-b border-border/30 hover:bg-secondary/30 transition-colors">
                <td className="p-4">
                  <a
                    href={link.shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline text-sm font-medium flex items-center gap-1"
                  >
                    /{link.shortCode}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
                <td className="p-4">
                  <p className="text-sm text-muted-foreground truncate max-w-[140px] sm:max-w-[180px] md:max-w-[240px]" title={link.originalUrl}>
                    {link.originalUrl}
                  </p>
                </td>
                <td className="p-4">
                  <Badge variant="secondary" className="font-mono">
                    {link.clicks}
                  </Badge>
                </td>
                <td className="hidden sm:table-cell p-4 text-sm text-muted-foreground">
                  {new Date(link.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onCopy(link.shortUrl, link.id)}
                    >
                      {copiedId === link.id ? (
                        <Check className="w-3.5 h-3.5 text-primary" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => onDelete(link.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function RecentActivity({ clicks }) {
  if (!clicks || clicks.length === 0) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">No activity yet</p>
        </CardContent>
      </Card>
    );
  }

  const icons = {
    Desktop: Monitor,
    Mobile: Smartphone,
    Tablet: Smartphone,
  };

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {clicks.map((click, i) => {
          const DeviceIcon = icons[click.device] || Globe;
          return (
            <div key={i} className="flex items-center gap-3 text-sm">
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <DeviceIcon className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-foreground font-medium truncate">/{click.shortCode}</p>
                <p className="text-xs text-muted-foreground">
                  {click.browser} · {click.os}
                </p>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                <Clock className="w-3 h-3" />
                {new Date(click.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const [copiedId, setCopiedId] = useState(null);

  // Quick shortener
  const [url, setUrl] = useState('');
  const [shortening, setShortening] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [dashRes, linksRes] = await Promise.all([
        urlsAPI.getDashboard(),
        urlsAPI.getAll(),
      ]);
      setDashboard(dashRes.data);
      setLinks(linksRes.data);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleShorten = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setShortening(true);
    try {
      await urlsAPI.shorten({ url: url.trim() });
      setUrl('');
      fetchData();
    } catch (err) {
      console.error('Shorten error:', err);
    } finally {
      setShortening(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await urlsAPI.delete(id);
      fetchData();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleCopy = async (shortUrl, id) => {
    await navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome back, <span className="gradient-text">{user?.name}</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Here's how your links are performing
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={fetchData} className="gap-2 self-start md:self-auto">
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </Button>
        </div>

        {/* Quick Shortener */}
        <form onSubmit={handleShorten} className="mb-8">
          <div className="flex gap-2 p-1.5 rounded-xl bg-card border border-border">
            <div className="flex-1 flex items-center gap-3 pl-3">
              <Link2 className="w-4 h-4 text-muted-foreground shrink-0" />
              <Input
                type="text"
                placeholder="Paste a URL to shorten..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="border-0 bg-transparent focus-visible:ring-0 h-10 px-0"
              />
            </div>
            <Button type="submit" size="sm" disabled={shortening || !url.trim()} className="gap-1.5 shrink-0">
              {shortening ? (
                <span className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
              Shorten
            </Button>
          </div>
        </form>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 md:mb-8">
          <MetricCard
            icon={Link2}
            label="Total Links"
            value={dashboard?.totalLinks || 0}
          />
          <MetricCard
            icon={MousePointerClick}
            label="Total Clicks"
            value={dashboard?.totalClicks || 0}
          />
          <MetricCard
            icon={BarChart3}
            label="Avg Clicks/Link"
            value={dashboard?.avgClicks || 0}
          />
          <MetricCard
            icon={Activity}
            label="Active Links"
            value={dashboard?.activeLinks || 0}
          />
        </div>

        {/* Charts Row */}
        <div className="grid md:grid-cols-3 gap-4 mb-6 md:mb-8">
          <div className="md:col-span-2">
            <ClicksChart
              data={dashboard?.chartData}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
            />
          </div>
          <BrowserPieChart data={dashboard?.browsers} />
        </div>

        {/* Links Table + Activity */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Your Links</h2>
              <Badge variant="secondary">{links.length} total</Badge>
            </div>
            <LinksTable
              links={links}
              onDelete={handleDelete}
              onCopy={handleCopy}
              copiedId={copiedId}
            />
          </div>
          <div>
            <h2 className="text-lg font-semibold mb-4">Recent Clicks</h2>
            <RecentActivity clicks={dashboard?.recentClicks} />
          </div>
        </div>
      </div>
    </div>
  );
}
