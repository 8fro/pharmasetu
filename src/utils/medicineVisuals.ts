import { MedicineItem } from '../types';

const FORM_COLORS: Record<MedicineItem['dosageForm'], [string, string]> = {
  Tablet: ['#0f766e', '#14b8a6'],
  Capsule: ['#1d4ed8', '#3b82f6'],
  Syrup: ['#b45309', '#f59e0b'],
  Injection: ['#be123c', '#f43f5e'],
  Drops: ['#0369a1', '#38bdf8'],
  'Gel/Ointment': ['#6d28d9', '#8b5cf6'],
  Powder: ['#047857', '#10b981'],
  Inhaler: ['#334155', '#64748b'],
  Device: ['#4338ca', '#6366f1'],
};

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getMedicineDisplayImage(item: MedicineItem): string {
  if (item.imageUrl) return item.imageUrl;
  const pair = FORM_COLORS[item.dosageForm] || ['#0f766e', '#14b8a6'];
  const c1 = item.accentColor || pair[0];
  const c2 = pair[1];
  const brand = escapeXml((item.brandGroup || item.brandName || 'Rx').slice(0, 14).toUpperCase());
  const rawTitle = (item.medicineName || 'Medicine').trim();
  const rawSalt = (item.genericName || '').trim();
  const title = escapeXml(rawTitle.length > 26 ? `${rawTitle.slice(0, 25)}…` : rawTitle);
  const salt = escapeXml(rawSalt.length > 36 ? `${rawSalt.slice(0, 35)}…` : rawSalt);
  const form = escapeXml(item.dosageForm || 'Tablet');
  const pack = escapeXml(item.packSize || '');

  const iconShape =
    item.dosageForm === 'Syrup' || item.dosageForm === 'Drops'
      ? `<rect x="148" y="34" width="24" height="12" rx="3" fill="${c1}"/><rect x="136" y="48" width="48" height="68" rx="10" fill="${c1}" opacity="0.9"/><rect x="142" y="64" width="36" height="32" rx="4" fill="#ffffff"/><text x="160" y="84" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="${c1}" text-anchor="middle">Rx</text>`
      : item.dosageForm === 'Injection'
      ? `<rect x="144" y="44" width="32" height="68" rx="5" fill="#ffffff" stroke="${c1}" stroke-width="3"/><rect x="148" y="34" width="24" height="12" rx="2" fill="${c1}"/><rect x="146" y="72" width="28" height="24" fill="${c1}" opacity="0.22"/><text x="160" y="88" font-family="Arial,sans-serif" font-size="10" font-weight="bold" fill="${c1}" text-anchor="middle">IV</text>`
      : item.dosageForm === 'Capsule'
      ? `<rect x="114" y="54" width="92" height="44" rx="22" fill="${c1}"/><path d="M160 54h24a22 22 0 0 1 0 44h-24z" fill="${c2}" opacity="0.85"/><line x1="160" y1="54" x2="160" y2="98" stroke="#ffffff" stroke-width="3"/>`
      : item.dosageForm === 'Gel/Ointment'
      ? `<path d="M116 64h78v28h-78z" fill="${c1}" opacity="0.92"/><rect x="194" y="70" width="12" height="16" rx="2" fill="#475569"/><rect x="128" y="70" width="54" height="16" rx="2" fill="#ffffff" opacity="0.9"/>`
      : `<rect x="108" y="46" width="104" height="62" rx="8" fill="#ffffff" stroke="${c1}" stroke-width="3"/><circle cx="132" cy="66" r="8" fill="${c1}" opacity="0.25" stroke="${c1}" stroke-width="1.5"/><circle cx="160" cy="66" r="8" fill="${c1}" opacity="0.25" stroke="${c1}" stroke-width="1.5"/><circle cx="188" cy="66" r="8" fill="${c1}" opacity="0.25" stroke="${c1}" stroke-width="1.5"/><circle cx="132" cy="90" r="8" fill="${c1}" opacity="0.25" stroke="${c1}" stroke-width="1.5"/><circle cx="160" cy="90" r="8" fill="${c1}" opacity="0.25" stroke="${c1}" stroke-width="1.5"/><circle cx="188" cy="90" r="8" fill="${c1}" opacity="0.25" stroke="${c1}" stroke-width="1.5"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#e2e8f0" stop-opacity="0.55"/>
      </linearGradient>
    </defs>
    <rect width="320" height="220" fill="url(#g)"/>
    <rect x="0" y="0" width="320" height="8" fill="${c1}"/>
    <rect x="16" y="18" width="96" height="20" rx="10" fill="${c1}"/>
    <text x="64" y="32" font-family="Arial,sans-serif" font-size="9.5" font-weight="bold" fill="#ffffff" text-anchor="middle">${brand}</text>
    <rect x="234" y="18" width="70" height="20" rx="10" fill="#ffffff" stroke="#cbd5e1"/>
    <text x="269" y="31.5" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#334155" text-anchor="middle">${form}</text>
    ${iconShape}
    <rect x="0" y="132" width="320" height="88" fill="#ffffff"/>
    <line x1="0" y1="132" x2="320" y2="132" stroke="#e2e8f0"/>
    <text x="16" y="156" font-family="Arial,sans-serif" font-size="13.5" font-weight="800" fill="#0f172a">${title}</text>
    <text x="16" y="176" font-family="Arial,sans-serif" font-size="10.5" fill="#475569">${salt}</text>
    <text x="16" y="198" font-family="Arial,sans-serif" font-size="9.5" font-weight="600" fill="${c1}">${pack}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createPharmacistAvatar(name: string, accent = '#0f766e'): string {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="380" viewBox="0 0 320 380">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f0fdfa"/>
        <stop offset="100%" stop-color="#ccfbf1"/>
      </linearGradient>
    </defs>
    <rect width="320" height="380" fill="url(#bg)"/>
    <circle cx="160" cy="128" r="62" fill="#e2c3a4"/>
    <path d="M98 118c0-42 28-68 62-68s62 26 62 68c-8-22-28-36-62-36s-54 14-62 36z" fill="#1e293b"/>
    <circle cx="138" cy="130" r="5" fill="#1e293b"/>
    <circle cx="182" cy="130" r="5" fill="#1e293b"/>
    <path d="M144 156c8 8 24 8 32 0" stroke="#854d3e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <rect x="134" y="180" width="52" height="32" fill="#e2c3a4"/>
    <path d="M52 380c0-78 44-166 108-166s108 88 108 166z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M132 214l28 62 28-62" fill="${accent}"/>
    <path d="M146 214l14 48 14-48" fill="#ffffff"/>
    <rect x="192" y="274" width="44" height="58" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
    <circle cx="214" cy="296" r="10" fill="${accent}"/>
    <text x="214" y="300" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#ffffff" text-anchor="middle">${escapeXml(initials)}</text>
    <rect x="16" y="16" width="84" height="24" rx="12" fill="${accent}"/>
    <text x="58" y="32" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">VERIFIED RP</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Compress uploaded medicine / pharmacist / logo photos cleanly for fast storage & display
export function compressImageToDataUrl(file: File, maxDim = 640, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function inferBrandGroup(medicineName: string, brandName?: string): string {
  const src = (brandName || medicineName || '').trim();
  if (!src) return 'General';
  // Take first meaningful token (split on hyphen/space/digit boundary for grouping like Pan-D / Pan 40 / Pan-L -> "Pan")
  const match = src.match(/^([A-Za-z]+)/);
  if (match && match[1].length >= 2) {
    return match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
  }
  return src.split(/\s+/)[0];
}
