import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { urlsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Link2,
  ArrowRight,
  Copy,
  Check,
  BarChart3,
  Zap,
  Shield,
  Globe,
  MousePointerClick,
  TrendingUp,
  ExternalLink,
} from 'lucide-react';

function AnimatedSection({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ShortenWidget() {
  const [url, setUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleShorten = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    setShortUrl('');

    try {
      const res = await urlsAPI.shorten({ url: url.trim() });
      setShortUrl(res.data.shortUrl);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleShorten} className="relative">
        <div className="flex gap-2 p-2 rounded-2xl bg-card border border-border glow-amber">
          <div className="flex-1 flex items-center gap-3 pl-4">
            <Link2 className="w-5 h-5 text-muted-foreground shrink-0" />
            <Input
              type="text"
              placeholder="Paste your long URL here..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="border-0 bg-transparent focus-visible:ring-0 text-base h-12 px-0"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={loading || !url.trim()}
            className="rounded-xl px-6 shrink-0"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Shortening
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Shorten
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </Button>
        </div>
      </form>

      {/* Result */}
      {shortUrl && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mt-4 p-4 rounded-xl bg-card border border-primary/20 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0">
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-medium hover:underline truncate block"
              >
                {shortUrl}
              </a>
              <p className="text-xs text-muted-foreground truncate">{url}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="shrink-0 gap-1.5"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </Button>
        </motion.div>
      )}

      {/* Error */}
      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-3 text-sm text-destructive text-center"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, delay }) {
  return (
    <AnimatedSection delay={delay}>
      <Card className="group hover:border-primary/30 transition-all duration-300 bg-card/50 hover:bg-card">
        <CardContent className="p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1.5">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
          </div>
        </CardContent>
      </Card>
    </AnimatedSection>
  );
}

function StatCounter({ value, label, delay }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);
  const numVal = parseInt(value.replace(/[^0-9]/g, ''));

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = numVal;
    const duration = 2000;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, numVal]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay, duration: 0.5 }}
      className="text-center"
    >
      <div className="text-4xl md:text-5xl font-bold gradient-text">
        {count.toLocaleString()}{value.replace(/[0-9]/g, '')}
      </div>
      <p className="text-sm text-muted-foreground mt-2">{label}</p>
    </motion.div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen relative">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/[0.03] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-primary/[0.02] rounded-full blur-[100px]" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(226,163,54,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(226,163,54,0.3) 1px, transparent 1px)`,
            backgroundSize: '64px 64px',
          }}
        />
      </div>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <AnimatedSection>
            <Badge className="mb-6 px-4 py-1.5">
              <Zap className="w-3 h-3 mr-1.5" />
              Fast, free, and open
            </Badge>
          </AnimatedSection>

          <AnimatedSection delay={0.1}>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
              Shorten your links,
              <br />
              <span className="gradient-text">amplify your reach</span>
            </h1>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
              Create short, memorable links in seconds. Track every click with
              detailed analytics. No clutter, no noise — just clean links that work.
            </p>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <ShortenWidget />
          </AnimatedSection>

          <AnimatedSection delay={0.4}>
            <p className="text-xs text-muted-foreground mt-4">
              No account needed to shorten links.{' '}
              <Link to="/signup" className="text-primary hover:underline">
                Sign up
              </Link>{' '}
              for full analytics.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative py-20 px-6 border-y border-border/50">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <StatCounter value="10000+" label="Links created" delay={0} />
          <StatCounter value="50000+" label="Total clicks" delay={0.1} />
          <StatCounter value="99+" label="Uptime percentage" delay={0.2} />
          <StatCounter value="150+" label="Countries reached" delay={0.3} />
        </div>
      </section>

      {/* Features */}
      <section className="relative py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <AnimatedSection>
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Everything you need,{' '}
                <span className="gradient-text">nothing you don't</span>
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Built for simplicity without sacrificing power. Every feature
                serves a purpose.
              </p>
            </div>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-5">
            <FeatureCard
              icon={BarChart3}
              title="Detailed Analytics"
              description="Track clicks, browsers, devices, and referrers in real-time. Understand your audience at a glance."
              delay={0.1}
            />
            <FeatureCard
              icon={Zap}
              title="Lightning Fast"
              description="Sub-millisecond redirects with zero downtime. Your links are always ready when your audience clicks."
              delay={0.2}
            />
            <FeatureCard
              icon={Shield}
              title="Secure & Private"
              description="Your data stays local. No third-party tracking, no data selling. Complete control over your links."
              delay={0.3}
            />
            <FeatureCard
              icon={Globe}
              title="Custom Short Codes"
              description="Create branded, memorable short codes instead of random strings. Make every link yours."
              delay={0.4}
            />
            <FeatureCard
              icon={MousePointerClick}
              title="Click Insights"
              description="See exactly when and where your links get clicked. Geographic data, device breakdown, and more."
              delay={0.5}
            />
            <FeatureCard
              icon={TrendingUp}
              title="Dashboard Metrics"
              description="A beautiful dashboard with charts and summaries. Monitor all your links from one place."
              delay={0.6}
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative py-24 px-6 border-t border-border/50">
        <div className="max-w-4xl mx-auto">
          <AnimatedSection>
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Three steps.{' '}
                <span className="gradient-text">That's it.</span>
              </h2>
            </div>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Paste your URL',
                desc: 'Drop any long URL into the shortener. We handle the rest.',
              },
              {
                step: '02',
                title: 'Get your link',
                desc: 'Instantly receive a clean, short link ready to share.',
              },
              {
                step: '03',
                title: 'Track clicks',
                desc: 'Watch your analytics grow in real-time from the dashboard.',
              },
            ].map((item, i) => (
              <AnimatedSection key={i} delay={i * 0.15}>
                <div className="text-center space-y-4">
                  <div className="text-5xl font-bold text-primary/20">{item.step}</div>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 px-6">
        <AnimatedSection>
          <div className="max-w-3xl mx-auto text-center">
            <Card className="p-12 bg-card/50 border-border/50 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent" />
              <div className="relative">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Ready to take control of your links?
                </h2>
                <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                  Create a free account to unlock full analytics, custom short
                  codes, and permanent links.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <Link to="/signup">
                    <Button size="lg" className="gap-2">
                      Get started free
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="outline" size="lg">
                      Log in
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>
        </AnimatedSection>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">snip<span className="text-primary">.</span></span>
            <span>— Shorten smarter.</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Built with care. Runs entirely on your machine.
          </p>
        </div>
      </footer>
    </div>
  );
}
