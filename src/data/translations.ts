import { Language } from '../types';

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return '₹0.00';
  return `₹${value.toFixed(2)}`;
}

export function getDaysSince(iso: string): number {
  const diff = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export function formatDateShort(iso: string, lang: Language = 'en'): string {
  return new Date(iso).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeDays(iso: string, lang: Language = 'en'): string {
  const d = getDaysSince(iso);
  if (d === 0) return lang === 'hi' ? 'आज' : 'Today';
  if (d === 1) return lang === 'hi' ? 'कल' : 'Yesterday';
  return lang === 'hi' ? `${d} दिन पहले` : `${d}d ago`;
}

export const PLAN_META = {
  basic: {
    name: 'Basic',
    label: 'Basic Compliance',
    priceSetup: '₹1,999',
    priceAnnual: '₹999/yr hosting',
    badge: 'bg-slate-100 text-slate-700 ring-slate-200',
    features: [
      'Form 20/21, Address & Pharmacist Photo',
      'Public URL + Printable Counter QR Standee',
      'Text-Only Medicine Stock List (Excel Upload)',
    ],
  },
  pro: {
    name: 'Pro Visual',
    label: 'Pro Visual + Lens',
    priceSetup: '₹3,999',
    priceAnnual: '₹1,499/yr',
    badge: 'bg-teal-50 text-teal-800 ring-teal-200',
    features: [
      'Everything in Basic Plan',
      'Brand Vault Grouping (5–6 Variants Together)',
      'Medicine Photo Upload & E-Commerce Detail View',
      'Visual Lens Photo Search (Check Stock by Photo)',
    ],
  },
  hospital_pro: {
    name: 'Hospital Pro',
    label: 'Hospital Pro (PTR/PTC)',
    priceSetup: '₹5,999',
    priceAnnual: '₹2,499/yr',
    badge: 'bg-amber-50 text-amber-900 ring-amber-300',
    features: [
      'All Pro Visual, Brand Vault & Lens Features',
      'Mandatory PTR, PTC & Margin Transparency',
      'Manufacturer, Brand & Generic Salt Highlight',
      'Priority Compliance Audit Logs',
    ],
  },
} as const;
