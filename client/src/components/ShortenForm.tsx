import React, { useState } from 'react';
import { api, type UrlItem } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import QrModal from '@/components/QrModal';
import { Copy, Check, QrCode } from 'lucide-react';

interface ShortenFormProps {
  onSuccess?: (item: UrlItem) => void;
  showCustomAlias?: boolean;
}

export default function ShortenForm({ onSuccess, showCustomAlias = true }: ShortenFormProps) {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [showAliasInput, setShowAliasInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<UrlItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const item = await api.shorten({
        url: url.trim(),
        customCode: customCode.trim() || undefined,
      });
      setResult(item);
      setUrl('');
      setCustomCode('');
      setShowAliasInput(false);
      onSuccess?.(item);
    } catch (err: any) {
      setError(err.message || 'Failed to shorten URL');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-2">
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="flex w-full items-center space-x-2">
          <Input
            type="url"
            required
            placeholder="https://example.com/very-long-url-to-shorten"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />

          {showCustomAlias && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAliasInput(!showAliasInput)}
            >
              Alias
            </Button>
          )}

          <Button type="submit" disabled={loading || !url.trim()}>
            {loading ? 'Shortening...' : 'Shorten'}
          </Button>
        </div>

        {/* Custom Alias Input */}
        {showAliasInput && (
          <div className="flex items-center space-x-2 pt-1 text-xs">
            <span className="text-zinc-500 font-mono">oxlinks.to/</span>
            <Input
              type="text"
              placeholder="custom-slug"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
              className="max-w-xs font-mono text-xs"
              maxLength={30}
            />
            <span className="text-zinc-500 hidden sm:inline">letters, numbers, hyphens</span>
          </div>
        )}
      </form>

      {/* Error alert */}
      {error && (
        <div className="p-3 rounded-md bg-red-950/30 border border-red-900/40 text-xs text-red-400">
          {error}
        </div>
      )}

      {/* Success Result Card */}
      {result && (
        <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <a
                href={result.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-sm font-semibold text-zinc-100 hover:underline truncate"
              >
                {result.shortUrl}
              </a>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
                active
              </span>
            </div>
            <p className="text-xs text-zinc-400 truncate mt-1">{result.originalUrl}</p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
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
              title="View QR Code"
            >
              <QrCode className="h-3.5 w-3.5" />
              QR
            </Button>
          </div>
        </Card>
      )}

      {result && (
        <QrModal
          open={qrOpen}
          onOpenChange={setQrOpen}
          url={result.shortUrl}
          shortCode={result.shortCode}
        />
      )}
    </div>
  );
}
