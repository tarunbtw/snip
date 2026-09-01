export function getQrCodeUrl(url: string, size = 280): string {
  const encoded = encodeURIComponent(url);
  // ponytail: use reliable public QR image service with zinc dark mode colors instead of pulling 100kb QR libraries
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&color=fafafa&bgcolor=09090b&margin=10&data=${encoded}`;
}

export async function downloadQrCode(url: string, shortCode: string) {
  const qrUrl = getQrCodeUrl(url, 500);
  const res = await fetch(qrUrl);
  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `oxlinks-${shortCode}-qr.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(blobUrl);
}

