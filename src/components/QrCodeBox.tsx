import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

interface QrCodeBoxProps {
  value: string;
  size?: number;
  showDownload?: boolean;
  fileName?: string;
}

export const QrCodeBox: React.FC<QrCodeBoxProps> = ({
  value,
  size = 160,
  showDownload = false,
  fileName = 'pharmasetu-qr.png',
}) => {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || 'https://pharmasetu.in', {
      width: Math.max(size * 2, 480),
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size]);

  const download = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div
        className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
        style={{ width: size + 16, height: size + 16 }}
      >
        {dataUrl ? (
          <img src={dataUrl} alt="QR Code" className="h-full w-full rounded-lg object-contain" />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
            QR...
          </div>
        )}
      </div>
      {showDownload && dataUrl && (
        <button
          type="button"
          onClick={download}
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-100"
        >
          <Download className="h-3.5 w-3.5" />
          Download QR PNG
        </button>
      )}
    </div>
  );
};
