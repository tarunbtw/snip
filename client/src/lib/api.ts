const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export interface ShortenPayload {
  url: string;
  customCode?: string;
}

export interface UrlItem {
  id: string;
  shortCode: string;
  originalUrl: string;
  shortUrl: string;
  clicks: number;
  createdAt: string;
  expiresAt?: string | null;
}

export interface DashboardData {
  totalLinks: number;
  totalClicks: number;
  avgClicks: number;
  activeLinks: number;
  chartData: { date: string; clicks: number }[];
  topLinks: { id: string; shortCode: string; originalUrl: string; clicks: number }[];
  recentClicks: Array<{
    id: string;
    shortCode: string;
    timestamp: string;
    browser: string;
    os: string;
    device: string;
    country: string;
    referrer: string;
  }>;
  browsers: { name: string; value: number }[];
  devices: { name: string; value: number }[];
  referrers: { name: string; value: number }[];
}

export interface UrlStatsData {
  url: UrlItem;
  chartData: { date: string; clicks: number }[];
  browsers: { name: string; value: number }[];
  devices: { name: string; value: number }[];
  referrers: { name: string; value: number }[];
  recentClicks: Array<{
    id: string;
    timestamp: string;
    browser: string;
    os: string;
    device: string;
    country: string;
    referrer: string;
  }>;
}

export const api = {
  async shorten(data: ShortenPayload): Promise<UrlItem> {
    const res = await fetch(`${API_BASE}/urls/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to shorten URL');
    return json;
  },

  async getUrls(): Promise<UrlItem[]> {
    const res = await fetch(`${API_BASE}/urls`, {
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch URLs');
    return res.json();
  },

  async getUrlStats(id: string): Promise<UrlStatsData> {
    const res = await fetch(`${API_BASE}/urls/${id}/stats`, {
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch URL stats');
    return res.json();
  },

  async deleteUrl(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/urls/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to delete URL');
  },

  async getDashboard(): Promise<DashboardData> {
    const res = await fetch(`${API_BASE}/analytics/dashboard`, {
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  },

  async getMe(): Promise<{ user: { id: string; name: string; email: string } | null }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      credentials: 'include',
    });
    if (!res.ok) return { user: null };
    return res.json();
  },
};

