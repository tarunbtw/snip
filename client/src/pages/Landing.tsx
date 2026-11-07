import { Link } from 'react-router-dom';
import ShortenForm from '@/components/ShortenForm';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, ShieldCheck, BarChart3, QrCode, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden">
      {/* Subtle ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[640px] h-[340px] bg-zinc-800/10 blur-[130px] rounded-full" />
      </div>

      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-28 pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zinc-900/60 border border-zinc-800/60 text-xs text-zinc-300 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-300" />
            <span>Simple, fast link shortening</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-zinc-100 leading-[1.12]">
            Shorten links.
            <br />
            <span className="bg-gradient-to-r from-zinc-200 via-zinc-400 to-zinc-500 bg-clip-text text-transparent">
              Track every click.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Create clean, memorable links in seconds. Get real-time click insights,
            instant QR codes, and custom aliases without the clutter.
          </p>

          <div className="pt-4">
            <ShortenForm />
          </div>

          <p className="text-xs text-zinc-500">
            Free to use. No credit card required.{' '}
            <Link to="/login" className="text-zinc-300 underline underline-offset-4 hover:text-zinc-100">
              Sign in with Google
            </Link>{' '}
            for permanent links and full analytics.
          </p>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="relative py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Everything you need, nothing you do not
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
              Designed for speed, clarity, and precision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="hover:border-zinc-700/60 transition-all duration-300 hover:translate-y-[-2px]">
              <CardContent className="p-6 space-y-3">
                <div className="h-9 w-9 rounded-xl bg-zinc-850/80 border border-zinc-750 flex items-center justify-center shadow-sm">
                  <Zap className="h-4 w-4 text-zinc-100" />
                </div>
                <h3 className="font-semibold text-sm text-zinc-100">Instant Redirection</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Sub-millisecond routing with edge caching so your audience never waits.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:border-zinc-700/60 transition-all duration-300 hover:translate-y-[-2px]">
              <CardContent className="p-6 space-y-3">
                <div className="h-9 w-9 rounded-xl bg-zinc-850/80 border border-zinc-750 flex items-center justify-center shadow-sm">
                  <BarChart3 className="h-4 w-4 text-zinc-100" />
                </div>
                <h3 className="font-semibold text-sm text-zinc-100">Click Analytics</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Clean breakdown of clicks by device, browser, referrer, and geographic location.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:border-zinc-700/60 transition-all duration-300 hover:translate-y-[-2px]">
              <CardContent className="p-6 space-y-3">
                <div className="h-9 w-9 rounded-xl bg-zinc-850/80 border border-zinc-750 flex items-center justify-center shadow-sm">
                  <QrCode className="h-4 w-4 text-zinc-100" />
                </div>
                <h3 className="font-semibold text-sm text-zinc-100">Scan-Ready QR Codes</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  High-contrast QR codes ready for physical print, slides, or digital screens.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:border-zinc-700/60 transition-all duration-300 hover:translate-y-[-2px]">
              <CardContent className="p-6 space-y-3">
                <div className="h-9 w-9 rounded-xl bg-zinc-850/80 border border-zinc-750 flex items-center justify-center shadow-sm">
                  <ShieldCheck className="h-4 w-4 text-zinc-100" />
                </div>
                <h3 className="font-semibold text-sm text-zinc-100">Safe & Protected</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Strict URL normalization, loopback address blocking, and rate limiting.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Clean Metric Strip */}
          <div className="max-w-3xl mx-auto rounded-2xl bg-zinc-900/30 border border-zinc-800/40 p-6 backdrop-blur-xl">
            <div className="grid grid-cols-3 gap-4 text-center divide-x divide-zinc-800/50">
              <div className="space-y-1">
                <p className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">&lt; 2ms</p>
                <p className="text-[11px] sm:text-xs text-zinc-500">Redirect latency</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">99.9%</p>
                <p className="text-[11px] sm:text-xs text-zinc-500">Uptime reliability</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">0</p>
                <p className="text-[11px] sm:text-xs text-zinc-500">Third-party trackers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean CTA Box */}
      <section className="relative py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto rounded-3xl bg-zinc-900/30 border border-zinc-800/50 p-8 sm:p-12 text-center space-y-5 backdrop-blur-xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
            Ready to streamline your links?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
            Create an account to track clicks, build custom short links, and manage your URLs with a clean dashboard.
          </p>
          <div className="pt-2">
            <Link to="/login">
              <Button size="lg" className="rounded-xl bg-zinc-100 text-zinc-950 hover:bg-white gap-2 font-medium shadow-md">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Footer without horizontal lines */}
      <footer className="py-8 px-4 sm:px-6 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-zinc-400">oxlinks. Simple, fast link shortening.</p>
          <p className="text-zinc-600">All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
