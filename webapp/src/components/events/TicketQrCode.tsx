"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function TicketQrCode({ token, size = 160 }: { token: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(token, { width: size, margin: 1, color: { dark: "#102b82", light: "#ffffff" } }).then(
      (url) => {
        if (!cancelled) setDataUrl(url);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [token, size]);

  if (!dataUrl) {
    return <div className="bg-line animate-pulse rounded-xl" style={{ width: size, height: size }} />;
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dataUrl} alt="Check-in QR code" width={size} height={size} className="rounded-xl" />;
}
