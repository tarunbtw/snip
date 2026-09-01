import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getQrCodeUrl, downloadQrCode } from '@/lib/qr';
import { Copy, Check, Download, ExternalLink } from 'lucide-react';

interface QrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  shortCode: string;
}

export default function QrModal({ open, onOpenChange, url, shortCode }: QrModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-zinc-950 border-zinc-800 text-zinc-100">
        <DialogHeader>
          <DialogTitle className="text-zinc-100">QR Code</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Scan to instantly access the shortened URL.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center p-4 space-y-4">
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl shadow-inner">
            <img
              src={getQrCodeUrl(url, 220)}
              alt={`QR code for ${url}`}
              className="w-48 h-48 rounded-lg"
              loading="lazy"
            />
          </div>

          <div className="w-full flex items-center justify-between p-2.5 rounded-md bg-zinc-900/60 border border-zinc-800 text-xs">
            <span className="font-mono text-zinc-300 truncate max-w-[260px]">{url}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 px-2 text-zinc-400 hover:text-zinc-100 gap-1"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>

          <div className="w-full flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadQrCode(url, shortCode)}
              className="flex-1 gap-1.5 border-zinc-800 hover:bg-zinc-900 text-zinc-200"
            >
              <Download className="h-3.5 w-3.5" />
              Download PNG
            </Button>
            <Button
              variant="secondary"
              size="sm"
              asChild
              className="flex-1 gap-1.5 bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-zinc-200"
            >
              <a href={url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" />
                Visit URL
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

