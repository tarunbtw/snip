import React, { useState } from 'react';
import { api, type UrlItem } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import QrModal from '@/components/QrModal';
import { Link2, ArrowRight, Copy, Check, QrCode, SlidersHorizontal } from 'lucide-react';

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
    <div className="w-full max-w-2xl mx-auto space-y-3">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 shadow-2xl backdrop-blur-md">
          <div className="flex-1 flex items-center gap-2.5 px-3 min-h-[44px]">
            <Link2 className="h-4 w-4 text-zinc-400 shrink-0" />
            <Input
              type="text"
              placeholder="Paste any link to shorten..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="border-0 bg-transparent shadow-none px-0 text-sm focus-visible:ring-0 text-zinc-100 placeholder:text-zinc-500"
              required
            />
          </div>

          <div className="flex items-center gap-1.5 justify-end px-1 sm:px-0">
            {showCustomAlias && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowAliasInput(!showAliasInput)}
                className={`h-9 px-2 text-xs gap-1 border border-transparent ${
                  showAliasInput ? 'bg-zinc-800 text-zinc-100 border-zinc-700' : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Custom short alias"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Custom</span>
              </Button>
            )}

            <Button
              type="submit"
              disabled={loading || !url.trim()}
              className="h-9 px-5 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 font-medium text-xs sm:text-sm shrink-0 gap-1.5 shadow"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />
              ) : (
                <>
                  Shorten
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Custom Alias Input dropdown */}
        {showAliasInput && (
          <div className="mt-2 p-2.5 rounded-md bg-zinc-900/70 border border-zinc-800 flex items-center gap-2 text-xs">
            <span className="text-zinc-400 font-mono">/</span>
            <Input
              type="text"
              placeholder="custom-alias (e.g. launch-2026)"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
              className="h-8 text-xs border-zinc-800 bg-zinc-950"
              maxLength={30}
            />
            <span className="text-[10px] text-zinc-500 shrink-0">letters, numbers, hyphens</span>
          </div>
        )}
      </form>

      {/* Error alert */}
      {error && (
        <div className="p-3 rounded-md bg-red-950/40 border border-red-900/50 text-xs text-red-400">
          {error}
        </div>
      )}

      {/* Success Result Card */}
      {result && (
        <div className="p-3.5 rounded-lg bg-zinc-900/90 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200 shadow-xl">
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
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                active
              </span>
            </div>
            <p className="text-xs text-zinc-400 truncate mt-0.5">{result.originalUrl}</p>
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="h-8 px-2.5 text-xs gap-1.5 border-zinc-800 hover:bg-zinc-800 text-zinc-200"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setQrOpen(true)}
              className="h-8 px-2.5 text-xs gap-1.5 border-zinc-800 hover:bg-zinc-800 text-zinc-200"
              title="View QR Code"
            >
              <QrCode className="h-3.5 w-3.5" />
              QR
            </Button>
          </div>
        </div>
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

