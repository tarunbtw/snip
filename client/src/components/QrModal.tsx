import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode, QrCodeFrame, QrCodeDownload } from '@/components/ui/qr-code';
import { Copy, Check, ExternalLink } from 'lucide-react';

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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-zinc-100">QR Code</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Scan to instantly access the shortened URL.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center p-4 space-y-4">
          <QrCode value={url} size={200} level="M" className="w-full items-center">
            <QrCodeFrame label={`QR code for ${url}`} />

            <div className="w-full flex items-center justify-between p-2.5 rounded-md bg-zinc-900 border border-zinc-800 text-xs">
              <span className="font-mono text-zinc-300 truncate max-w-[260px]">{url}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-7 px-2 gap-1 text-zinc-400 hover:text-zinc-100"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>

            <div className="w-full flex gap-2">
              <QrCodeDownload
                fileName={`oxlinks-${shortCode}-qr`}
                className="flex-1"
              />
              <Button
                variant="secondary"
                size="sm"
                asChild
                className="flex-1 gap-1.5"
              >
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Visit URL
                </a>
              </Button>
            </div>
          </QrCode>
        </div>
      </DialogContent>
    </Dialog>
  );
}
