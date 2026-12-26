import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Layers,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  UserCog,
} from 'lucide-react';
import { PharmacyStore, PlatformState } from '../types';
import { PLAN_META } from '../data/translations';

interface MarketplaceLandingProps {
  platform: PlatformState;
  onOpenStore: (slug: string) => void;
  onOpenAuth: (mode: 'owner' | 'register' | 'superadmin') => void;
  onOpenGuide: () => void;
  onOpenPlans: () => void;
}

export const MarketplaceLanding: React.FC<MarketplaceLandingProps> = ({
  platform,
  onOpenStore,
  onOpenAuth,
  onOpenGuide,
  onOpenPlans,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'retail' | 'hospital'>('all');

  const activeStores = platform.stores.filter((s) => s.accountStatus === 'active');
  const filtered = activeStores.filter((s) => {
    if (typeFilter !== 'all' && s.storeType !== typeFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.storeName.toLowerCase().includes(q) ||
      s.district.toLowerCase().includes(q) ||
      s.form20Number.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      {/* HERO */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-teal-950 via-teal-900 to-emerald-800 px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-200 ring-1 ring-white/25">
                <ShieldCheck className="h-3.5 w-3.5" />
                UP FSDA Circular FSDA/OC/2026-27/3208 Ready
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-100 ring-1 ring-amber-300/30">
                100+ Stores Scalable Architecture
              </span>
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              PharmaSetu — Digital Trust Bridge for UP Medical Stores
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-teal-100 sm:text-base">
              Give every retail medical store & hospital pharmacy its own verified public URL, Counter QR Standee, OTP-secured dashboard, <strong>Excel Stock Upload</strong>, <strong>Brand Vault Grouping (5–6 variants together)</strong>, <strong>Medicine Photo Upload</strong>, and <strong>Visual Lens Search</strong>.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-teal-900 shadow-md transition hover:bg-teal-50"
              >
                <Store className="h-4 w-4" />
                Register Your Medical Store (OTP)
              </button>
              <button
                type="button"
                onClick={() => onOpenStore('shree-ganesh-medical')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                Explore Pro Visual Store
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/40 px-4 py-3 text-sm font-bold text-emerald-100 hover:bg-white/10"
              >
                UP FSDA Requirements Guide
              </button>
            </div>
          </div>

          {/* Feature Highlights Panel */}
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
            {[
              {
                icon: Layers,
                title: 'Brand Vault Grouping',
                desc: 'Keep all 5–6 formula variants of Pan, Dolo, Montair etc. grouped cleanly under one brand.',
              },
              {
                icon: Camera,
                title: 'Visual Lens Search',
                desc: 'Pro plan customers upload a strip photo to match packaging, formula & live stock.',
              },
              {
                icon: Lock,
                title: 'OTP Privacy Security',
                desc: 'Email / Mobile 6-digit OTP access for owners & super admin. Zero patient data exposed.',
              },
              {
                icon: UserCog,
                title: 'Super-Admin Control',
                desc: 'Approve 100+ stores, switch Basic/Pro/Hospital plans, monitor storage & managed updates.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur"
                >
                  <Icon className="h-5 w-5 text-emerald-300" />
                  <div className="mt-2 text-sm font-extrabold text-white">{feat.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-teal-100/90">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DIRECTORY HEADER */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Example Showcase Pharmacies (Compare All 3 Plans)
            </h2>
            <p className="text-sm text-slate-600">
              These are sample showcase stores to compare <strong>Basic (Text-only)</strong> vs{' '}
              <strong>Pro Visual (Photos + Brand Vault + Lens)</strong> vs{' '}
              <strong>Hospital Pro (PTR/PTC)</strong>. Newly registered stores start completely fresh and empty for your own stock.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search store, district, licence..."
                className="w-60 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="flex rounded-xl bg-slate-200/70 p-1 text-xs font-bold">
              {(['all', 'retail', 'hospital'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-lg px-3 py-1.5 capitalize transition ${
                    typeFilter === t ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Store Cards */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s: PharmacyStore) => {
            const meta = PLAN_META[s.planTier];
            const brandCount = new Set(s.medicines.map((m) => m.brandGroup)).size;
            return (
              <div
                key={s.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-teal-400 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-100">
                    {s.storeType === 'hospital' ? (
                      <Building2 className="h-5 w-5" />
                    ) : (
                      <Store className="h-5 w-5" />
                    )}
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${meta.badge}`}>
                    {s.planTier !== 'basic' && <Sparkles className="h-3 w-3" />}
                    {meta.label}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-slate-900">{s.storeName}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                  {s.district}, {s.state} • {s.pinCode}
                </p>
                <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Form 20:</span>
                    <span className="font-mono font-bold text-slate-900">{s.form20Number}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Pharmacist:</span>
                    <span className="font-semibold text-slate-800">{s.pharmacist.fullName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Catalog:</span>
                    <span className="font-bold text-teal-800">
                      {s.medicines.length} items • {brandCount} brands
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 pt-1 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Active
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenStore(s.slug)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                  >
                    Open Live Site
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Strip */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50/70 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-extrabold text-teal-950">
              Want to test Super-Admin Control or Upgrade Pricing?
            </h3>
            <p className="text-xs text-teal-800">
              Sign in with OTP as <strong>Super Admin</strong> to approve pending stores (<strong>Kisan Medical Center</strong>), switch stores between Basic & Pro, and manage storage capacity.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenPlans}
              className="rounded-xl border border-teal-300 bg-white px-4 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
            >
              View Plans & Pricing
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('superadmin')}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              Super Admin Login (OTP)
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
