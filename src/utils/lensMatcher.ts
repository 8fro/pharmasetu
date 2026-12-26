import { MedicineItem } from '../types';

export interface LensMatchResult {
  item: MedicineItem;
  score: number;
  reason: string;
}

// Compute average RGB color from an uploaded image data URL
export function extractDominantRgb(dataUrl: string): Promise<[number, number, number] | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 24;
      canvas.height = 24;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(null);
      ctx.drawImage(img, 0, 0, 24, 24);
      const pixels = ctx.getImageData(0, 0, 24, 24).data;
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const lum = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
        // Skip pure white / very light background pixels
        if (lum < 238 && lum > 18) {
          r += pixels[i];
          g += pixels[i + 1];
          b += pixels[i + 2];
          count += 1;
        }
      }
      if (!count) return resolve([15, 118, 110]);
      resolve([Math.round(r / count), Math.round(g / count), Math.round(b / count)]);
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function hexToRgb(hex?: string): [number, number, number] {
  const clean = (hex || '#0f766e').replace('#', '');
  if (clean.length !== 6) return [15, 118, 110];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function colorSimilarity(a: [number, number, number], b: [number, number, number]): number {
  const dist = Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  return Math.max(0, Math.round((1 - dist / 441.67) * 100));
}

// Match an uploaded strip/box photo against the store's live medicines using filename tokens + dominant packaging color + optional text hint
export function matchMedicineByLens(
  medicines: MedicineItem[],
  opts: {
    fileName?: string;
    queryHint?: string;
    dominantRgb?: [number, number, number] | null;
  }
): LensMatchResult[] {
  const rawTokens = `${opts.fileName || ''} ${opts.queryHint || ''}`
    .toLowerCase()
    .replace(/\.(png|jpe?g|webp|gif|bmp)$/i, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !['img', 'photo', 'pic', 'whatsapp', 'image', 'screenshot', 'strip', 'med'].includes(t));

  const scored: LensMatchResult[] = medicines.map((item) => {
    const hay = `${item.medicineName} ${item.brandGroup} ${item.brandName} ${item.genericName} ${item.manufacturer} ${item.dosageForm}`.toLowerCase();
    let tokenScore = 0;
    const matchedTokens = new Set<string>();
    rawTokens.forEach((tok) => {
      if (item.brandGroup.toLowerCase() === tok) {
        tokenScore += 45;
        matchedTokens.add(tok);
      } else if (hay.includes(tok)) {
        tokenScore += 28;
        matchedTokens.add(tok);
      }
    });

    const colorScore = opts.dominantRgb
      ? colorSimilarity(opts.dominantRgb, hexToRgb(item.accentColor))
      : 0;

    let finalScore = 0;
    let reason = 'Packaging color match';
    if (tokenScore > 0) {
      finalScore = Math.min(99, Math.round(tokenScore + colorScore * 0.25));
      reason = `Matched "${Array.from(matchedTokens).slice(0, 2).join(', ')}" + packaging tone`;
    } else if (opts.dominantRgb) {
      finalScore = Math.min(82, Math.round(colorScore * 0.85));
      reason = `Visual packaging color similarity (${colorScore}%)`;
    }

    return { item, score: finalScore, reason };
  });

  return scored
    .filter((s) => s.score >= 30)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
}
