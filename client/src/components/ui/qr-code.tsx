import * as React from 'react';
import { create, toDataURL } from 'qrcode';
import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Download } from 'lucide-react';

interface QrCodeContextValue {
  value: string;
  level: 'L' | 'M' | 'Q' | 'H';
  size: number;
  qrData: { paths: string; qrSize: number };
}

const QrCodeContext = React.createContext<QrCodeContextValue | null>(null);

function useQrCode() {
  const context = React.useContext(QrCodeContext);
  if (!context) {
    throw new Error('QrCode components must be used within a <QrCode /> root.');
  }
  return context;
}

export interface QrCodeProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  size?: number;
  level?: 'L' | 'M' | 'Q' | 'H';
  children?: React.ReactNode;
}

const QrCode = React.forwardRef<HTMLDivElement, QrCodeProps>(
  ({ value, size = 200, level = 'M', className, children, ...props }, ref) => {
    const qrData = React.useMemo(() => {
      if (!value) return { paths: '', qrSize: 0 };
      try {
        const qr = create(value, { errorCorrectionLevel: level });
        const modules = qr.modules;
        const qrSize = modules.size;
        const data = modules.data;

        let paths = '';
        for (let row = 0; row < qrSize; row++) {
          for (let col = 0; col < qrSize; col++) {
            if (data[row * qrSize + col]) {
              paths += `M${col},${row}h1v1h-1z `;
            }
          }
        }
        return { paths, qrSize };
      } catch (err) {
        console.error('Failed to generate QR code:', err);
        return { paths: '', qrSize: 0 };
      }
    }, [value, level]);

    return (
      <QrCodeContext.Provider value={{ value, level, size, qrData }}>
        <div
          ref={ref}
          className={cn('inline-flex flex-col items-center gap-3', className)}
          {...props}
        >
          {children}
        </div>
      </QrCodeContext.Provider>
    );
  }
);
QrCode.displayName = 'QrCode';

export interface QrCodeFrameProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  children?: React.ReactNode;
}

const QrCodeFrame = React.forwardRef<HTMLDivElement, QrCodeFrameProps>(
  ({ label, className, children, ...props }, ref) => {
    const { value, size, qrData } = useQrCode();

    if (!qrData.qrSize) {
      return (
        <div
          ref={ref}
          style={{ width: size, height: size }}
          className={cn(
            'flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-500',
            className
          )}
          {...props}
        >
          Invalid QR
        </div>
      );
    }

    return (
      <div
        ref={ref}
        role="img"
        aria-label={label || `QR code for ${value}`}
        style={{ width: size, height: size }}
        className={cn(
          'relative flex items-center justify-center rounded-xl bg-white p-3 shadow-sm select-none',
          className
        )}
        {...props}
      >
        <svg
          viewBox={`0 0 ${qrData.qrSize} ${qrData.qrSize}`}
          shapeRendering="crispEdges"
          className="h-full w-full"
        >
          <path d={qrData.paths} fill="black" />
        </svg>
        {children}
      </div>
    );
  }
);
QrCodeFrame.displayName = 'QrCodeFrame';

export interface QrCodeOverlayProps extends React.HTMLAttributes<HTMLDivElement> {}

const QrCodeOverlay = React.forwardRef<HTMLDivElement, QrCodeOverlayProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'absolute inset-0 m-auto flex size-10 items-center justify-center rounded-lg bg-white p-1 shadow-md border border-zinc-200/80',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
QrCodeOverlay.displayName = 'QrCodeOverlay';

export interface QrCodeDownloadProps extends ButtonProps {
  fileName?: string;
  scale?: number;
}

const QrCodeDownload = React.forwardRef<HTMLButtonElement, QrCodeDownloadProps>(
  ({ fileName = 'qr-code.png', scale = 10, className, children, ...props }, ref) => {
    const { value, level } = useQrCode();
    const [downloading, setDownloading] = React.useState(false);

    const handleDownload = async () => {
      if (!value) return;
      try {
        setDownloading(true);
        const dataUrl = await toDataURL(value, {
          errorCorrectionLevel: level,
          margin: 2,
          scale,
          color: {
            dark: '#000000',
            light: '#ffffff',
          },
        });
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (err) {
        console.error('Failed to download QR code image:', err);
      } finally {
        setDownloading(false);
      }
    };

    return (
      <Button
        ref={ref}
        variant="outline"
        size="sm"
        onClick={handleDownload}
        disabled={downloading || !value}
        className={cn('gap-1.5', className)}
        {...props}
      >
        {children || (
          <>
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </>
        )}
      </Button>
    );
  }
);
QrCodeDownload.displayName = 'QrCodeDownload';

export { QrCode, QrCodeFrame, QrCodeOverlay, QrCodeDownload };

