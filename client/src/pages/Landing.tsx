import { Link } from 'react-router-dom';
import ShortenForm from '@/components/ShortenForm';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Zap, ShieldCheck, BarChart3, QrCode, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] flex flex-col justify-between">
      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage: `linear-gradient(#fafafa 1px, transparent 1px), linear-gradient(90deg, #fafafa 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        }}
      />

      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-24 pb-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-100 animate-pulse" />
            <span>Fastify & Upstash Redis Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-zinc-100 leading-[1.15]">
            Shorten links. <br className="hidden sm:inline" />
            <span className="text-zinc-400">Measure impact.</span> Zero noise.
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
            High-performance URL shortening with sub-millisecond redirection,
            real-time click analytics, and custom branded aliases.
          </p>

          <div className="pt-4">
            <ShortenForm />
          </div>

          <p className="text-xs text-zinc-500">
            Free and instant. No credit card or account required.{' '}
            <Link to="/login" className="text-zinc-300 underline underline-offset-4 hover:text-zinc-100">
              Sign in with Google
            </Link>{' '}
            for permanent links & full dashboard.
          </p>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="relative py-16 px-4 sm:px-6 border-t border-zinc-900 bg-zinc-950/60">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
              Built for speed and reliability
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
              Engineered with clean TypeScript, Fastify, Upstash Redis, and Neon Postgres.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-colors">
              <CardContent className="p-5 space-y-2.5">
                <div className="h-8 w-8 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                  <Zap className="h-4 w-4 text-zinc-100" />
                </div>
                <h3 className="font-semibold text-sm text-zinc-200">Sub-2ms Redirects</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Cached in Redis with 24-hour TTL for instantaneous edge redirection.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-colors">
              <CardContent className="p-5 space-y-2.5">
                <div className="h-8 w-8 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                  <BarChart3 className="h-4 w-4 text-zinc-100" />
                </div>
                <h3 className="font-semibold text-sm text-zinc-200">Click Analytics</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Non-blocking background ingestion tracks referrers, devices, browsers, and geographic regions.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-colors">
              <CardContent className="p-5 space-y-2.5">
                <div className="h-8 w-8 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                  <QrCode className="h-4 w-4 text-zinc-100" />
                </div>
                <h3 className="font-semibold text-sm text-zinc-200">Instant QR Codes</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Generate scan-ready high-contrast monochrome QR codes for every link instantly.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-colors">
              <CardContent className="p-5 space-y-2.5">
                <div className="h-8 w-8 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                  <ShieldCheck className="h-4 w-4 text-zinc-100" />
                </div>
                <h3 className="font-semibold text-sm text-zinc-200">SSRF & Rate Limiting</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Strict URL normalization, loopback address blocking, and sliding window rate limiting.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-14 px-4 sm:px-6 border-t border-zinc-900">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">
            Ready to organize and track your links?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Sign in with your Google account to access your full analytics dashboard.
          </p>
          <div className="pt-2">
            <Link to="/login">
              <Button size="lg" className="bg-zinc-100 text-zinc-900 hover:bg-zinc-200 gap-2 font-medium">
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 px-4 sm:px-6 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>oxlinks. — High performance URL Shortener</p>
          <p className="font-mono text-[11px] text-zinc-600">TypeScript · Fastify · Upstash · Neon</p>
        </div>
      </footer>
    </div>
  );
}

