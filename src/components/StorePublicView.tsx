import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarClock,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileBadge2,
  FlaskConical,
  Layers,
  LayoutGrid,
  List,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Language, MedicineItem, PharmacyStore, StockStatus } from '../types';
import {
  formatCurrency,
  formatDateShort,
  formatRelativeDays,
  getDaysSince,
  PLAN_META,
} from '../data/translations';
import { getMedicineDisplayImage } from '../utils/medicineVisuals';
import { exportStockToCsv } from '../utils/excel';
import { QrCodeBox } from './QrCodeBox';
import { MedicineDetailModal } from './MedicineDetailModal';
import { LensSearchModal } from './LensSearchModal';

interface StorePublicViewProps {
  store: PharmacyStore;
  lang: Language;
  shareUrl: string;
  onBackHome: () => void;
  onOpenPoster: () => void;
  onOpenPlans: () => void;
  onPreviewUpgrade?: () => void;
}

export const StorePublicView: React.FC<StorePublicViewProps> = ({
  store,
  lang,
  shareUrl,
  onBackHome,
  onOpenPoster,
  onOpenPlans,
}) => {
  const isPro = store.planTier === 'pro' || store.planTier === 'hospital_pro';
  const isHospital = store.storeType === 'hospital' || store.planTier === 'hospital_pro';
  const planMeta = PLAN_META[store.planTier];

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | StockStatus>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [displayMode, setDisplayMode] = useState<'brands' | 'grid' | 'table'>(
    isPro ? 'brands' : 'table'
  );
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedMed, setSelectedMed] = useState<MedicineItem | null>(null);
  const [showLens, setShowLens] = useState(false);

  const days = getDaysSince(store.lastStockUpdated);
  const brandGroups = useMemo(() => {
    const map = new Map<string, MedicineItem[]>();
    store.medicines.forEach((m) => {
      const k = m.brandGroup || 'General';
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(m);
    });
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [store.medicines]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.medicines.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (brandFilter !== 'all' && m.brandGroup !== brandFilter) return false;
      if (!q) return true;
      return (
        m.medicineName.toLowerCase().includes(q) ||
        m.brandGroup.toLowerCase().includes(q) ||
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.batchNumber.toLowerCase().includes(q)
      );
    });
  }, [store.medicines, query, statusFilter, brandFilter]);

  const groupedFiltered = useMemo(() => {
    const map = new Map<string, MedicineItem[]>();
    filtered.forEach((m) => {
      const k = m.brandGroup || 'General';
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(m);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const counts = {
    all: store.medicines.length,
    available: store.medicines.filter((m) => m.status === 'available').length,
    low: store.medicines.filter((m) => m.status === 'low').length,
    out: store.medicines.filter((m) => m.status === 'out').length,
  };

  const copyText = (val: string, key: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Plan pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 font-bold text-slate-600 hover:text-teal-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to PharmaSetu Directory
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ring-1 ${planMeta.badge}`}>
            {isPro && <Sparkles className="h-3 w-3" />}
            Active Tier: {planMeta.label}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
            #/store/{store.slug}
          </span>
        </div>
      </div>

      {/* HERO */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-teal-900 via-teal-700 to-emerald-700 px-6 py-7 text-white sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
                {store.logoDataUrl ? (
                  <img src={store.logoDataUrl} alt={store.storeName} className="h-full w-full object-cover" />
                ) : isHospital ? (
                  <Building2 className="h-8 w-8 text-white" />
                ) : (
                  <Store className="h-8 w-8 text-white" />
                )}
              </div>
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100 ring-1 ring-white/25">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                    UP FSDA Compliant • {store.circularRef}
                  </span>
                  <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-100 ring-1 ring-amber-300/30">
                    {isHospital ? 'Hospital Pharmacy (PTR/PTC)' : 'Retail Medical Store'}
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold sm:text-3xl">{store.storeName}</h1>
                <p className="mt-1 text-sm text-teal-100">{store.tagline}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-teal-50 sm:text-sm">
                  <MapPin className="h-4 w-4 shrink-0 text-emerald-300" />
                  {store.address}, {store.district}, {store.state} – {store.pinCode}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2.5 lg:items-end">
              <div
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold ring-1 ${
                  days <= 6
                    ? 'bg-emerald-500/20 text-emerald-50 ring-emerald-300/40'
                    : 'bg-rose-500/25 text-rose-50 ring-rose-300/40'
                }`}
              >
                <CalendarClock className="h-4 w-4" />
                <div>
                  <div className="text-[10px] uppercase opacity-85">Last Stock Updated</div>
                  <div className="text-sm font-bold">
                    {formatDateShort(store.lastStockUpdated, lang)} ({formatRelativeDays(store.lastStockUpdated, lang)})
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${store.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25 hover:bg-white/25"
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
                <a
                  href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-400"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
                <button
                  type="button"
                  onClick={onOpenPoster}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-teal-900 hover:bg-teal-50"
                >
                  <Printer className="h-3.5 w-3.5" /> QR Poster
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-6 py-2.5 text-xs text-slate-600 sm:px-8">
          <span className="inline-flex items-center gap-1.5 font-semibold text-teal-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Login-Free Public Disclosure — Verified by PharmaSetu
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {store.openingHours}
          </span>
        </div>
      </section>

      {/* IDENTITY CARDS */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900">
            <FileBadge2 className="h-5 w-5 text-teal-700" />
            Drug Licence & Premises
          </div>
          <dl className="divide-y divide-slate-100 text-xs sm:text-sm">
            <div className="flex justify-between gap-2 py-2">
              <dt className="text-slate-500">Licence Holder</dt>
              <dd className="font-bold text-slate-900">{store.licenceHolderName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="text-slate-500">Form 20 No.</dt>
              <dd className="flex items-center gap-1 font-mono font-bold text-slate-900">
                {store.form20Number}
                <button type="button" onClick={() => copyText(store.form20Number, 'f20')} className="p-1 text-slate-400 hover:text-teal-700">
                  {copiedKey === 'f20' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="text-slate-500">Form 21 No.</dt>
              <dd className="flex items-center gap-1 font-mono font-bold text-slate-900">
                {store.form21Number}
                <button type="button" onClick={() => copyText(store.form21Number, 'f21')} className="p-1 text-slate-400 hover:text-teal-700">
                  {copiedKey === 'f21' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-2">
              <dt className="text-slate-500">Valid Till</dt>
              <dd className="font-semibold text-slate-800">{store.licenceValidTill}</dd>
            </div>
            <div className="py-2 text-xs text-slate-600">{store.issuingAuthority}</div>
          </dl>
        </div>

        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
          <div className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900">
            <UserCheck className="h-5 w-5 text-teal-700" />
            Registered Pharmacist
          </div>
          <div className="flex flex-1 items-start gap-4">
            <img
              src={store.pharmacist.photoDataUrl || ''}
              alt={store.pharmacist.fullName}
              className="h-28 w-24 shrink-0 rounded-xl border-2 border-teal-100 bg-teal-50 object-cover"
            />
            <div className="min-w-0 space-y-1.5">
              <h3 className="text-base font-extrabold text-slate-900">{store.pharmacist.fullName}</h3>
              <p className="text-xs text-slate-600">{store.pharmacist.qualification}</p>
              <div className="rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-xs font-bold text-teal-800 ring-1 ring-slate-200">
                {store.pharmacist.registrationNumber}
              </div>
              <div className="text-[11px] text-slate-500">Duty: {store.pharmacist.dutyHours}</div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
            <BadgeCheck className="h-4 w-4 text-emerald-600" />
            {store.pharmacist.consentVerified ? 'Publication Consent Verified' : 'Consent Pending'}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs lg:col-span-3">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
            <QrCode className="h-4 w-4 text-teal-700" />
            Unique Store QR Code
          </div>
          <div className="my-2">
            <QrCodeBox value={shareUrl} size={126} showDownload fileName={`${store.slug}-qr.png`} />
          </div>
          <button
            type="button"
            onClick={onOpenPoster}
            className="w-full rounded-xl bg-teal-700 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            Print A4 Counter Standee
          </button>
        </div>
      </section>

      {isHospital && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs text-amber-950 sm:text-sm">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <strong>Hospital / In-Patient Pharmacy Disclosure Active:</strong> Manufacturer, Brand, Generic Salt, <strong>PTR (Buy Price)</strong> & <strong>PTC (Sell Price)</strong> are transparently shown for every item.
          </div>
        </div>
      )}

      {/* CATALOG / STOCK SECTION */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 border-b border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
                {isPro ? <Layers className="h-5 w-5 text-teal-700" /> : <List className="h-5 w-5 text-teal-700" />}
                {isPro
                  ? 'Visual Medicine Catalog & Brand Vault'
                  : 'Medicine Stock List (Basic Text Plan)'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                {isPro
                  ? 'Search any brand to see ALL formula variants grouped together with photos & live stock.'
                  : 'Standard name-only UP FSDA stock disclosure. Upgrade to Pro for Photos, Brand Grouping & Visual Lens.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isPro ? (
                <button
                  type="button"
                  onClick={() => setShowLens(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-700 to-teal-700 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95"
                >
                  <Camera className="h-4 w-4" />
                  Visual Lens (Search by Photo)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPlans}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Lens & Photos (Pro Feature)
                </button>
              )}
              <button
                type="button"
                onClick={() => exportStockToCsv(filtered, store.storeName, isHospital)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-teal-700" />
                Export CSV
              </button>
            </div>
          </div>

          {/* Search & View Switcher */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={
                  isPro
                    ? 'Search Brand (Pan, Dolo, Montair), Salt, or Batch...'
                    : 'Search medicine name or batch...'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isPro && (
                <select
                  value={brandFilter}
                  onChange={(e) => {
                    setBrandFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs font-bold text-teal-900"
                >
                  <option value="all">All Brands ({brandGroups.length})</option>
                  {brandGroups.map(([name, list]) => (
                    <option key={name} value={name}>
                      {name} ({list.length} {list.length === 1 ? 'variant' : 'variants'})
                    </option>
                  ))}
                </select>
              )}

              <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                {(
                  [
                    ['all', `All (${counts.all})`],
                    ['available', `In (${counts.available})`],
                    ['low', `Low (${counts.low})`],
                    ['out', `Out (${counts.out})`],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setStatusFilter(k);
                      setPage(1);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 transition ${
                      statusFilter === k ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {isPro && (
                <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-bold">
                  {(
                    [
                      ['brands', Layers, 'Brands'],
                      ['grid', LayoutGrid, 'Cards'],
                      ['table', List, 'Table'],
                    ] as const
                  ).map(([id, Icon, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDisplayMode(id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 ${
                        displayMode === id ? 'bg-teal-700 text-white' : 'text-slate-600'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Brand Chips (Pro) */}
          {isPro && displayMode === 'brands' && brandFilter === 'all' && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 text-[11px] font-bold uppercase text-slate-400">
                Top Brand Families:
              </span>
              {brandGroups.slice(0, 7).map(([name, list]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setBrandFilter(name)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
                >
                  {name}
                  <span className="rounded-full bg-white px-1.5 text-[10px] text-teal-700 ring-1 ring-slate-200">
                    {list.length}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* BASIC PLAN UPGRADE TEASER */}
        {!isPro && (
          <div className="flex flex-col items-start justify-between gap-3 border-b border-indigo-100 bg-indigo-50/70 px-5 py-3 text-xs text-indigo-950 sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>
                This store is on the <strong>Basic Name-Only Plan</strong>. Upgrade to{' '}
                <strong>PharmaSetu Pro Visual</strong> to unlock Brand Vault grouping (5–6 variants together), Medicine Photos & Visual Lens Search.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenPlans}
              className="shrink-0 rounded-lg bg-indigo-700 px-3 py-1.5 font-bold text-white hover:bg-indigo-800"
            >
              Compare Plans
            </button>
          </div>
        )}

        {/* VIEW 1: BRAND VAULT GROUPED (Pro / Hospital Pro) */}
        {isPro && displayMode === 'brands' && (
          <div className="space-y-6 p-5 sm:p-6">
            {groupedFiltered.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No medicines matched your search.
              </div>
            ) : (
              groupedFiltered.slice(0, 20).map(([brand, items]) => (
                <div
                  key={brand}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-xs font-extrabold text-white">
                        {brand.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">
                          {brand} Brand Family
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          {items.length} variant{items.length > 1 ? 's' : ''} — compare exact formula/salt & photo below
                        </p>
                      </div>
                    </div>
                    {brandFilter === brand && (
                      <button
                        type="button"
                        onClick={() => setBrandFilter('all')}
                        className="text-xs font-bold text-teal-700 hover:underline"
                      >
                        Show all brands
                      </button>
                    )}
                  </div>
                  <div className="grid gap-3.5 p-4 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedMed(item)}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:border-teal-500 hover:shadow-md"
                      >
                        <div className="relative overflow-hidden border-b border-slate-100 bg-slate-50">
                          <img
                            src={getMedicineDisplayImage(item)}
                            alt={item.medicineName}
                            className="aspect-[4/3] w-full object-contain p-1.5 transition group-hover:scale-[1.03]"
                          />
                          <span
                            className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs ${
                              item.status === 'available'
                                ? 'bg-emerald-600 text-white'
                                : item.status === 'low'
                                ? 'bg-amber-500 text-white'
                                : 'bg-rose-600 text-white'
                            }`}
                          >
                            {item.status === 'available'
                              ? `In Stock (${item.quantity})`
                              : item.status === 'low'
                              ? `Low (${item.quantity})`
                              : 'Out'}
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col p-3">
                          <div className="text-sm font-extrabold text-slate-900 group-hover:text-teal-800">
                            {item.medicineName}
                          </div>
                          <div className="mt-1 flex items-start gap-1 text-[11px] font-semibold text-teal-700">
                            <FlaskConical className="mt-0.5 h-3 w-3 shrink-0" />
                            <span className="line-clamp-2">{item.genericName}</span>
                          </div>
                          <div className="mt-auto flex items-end justify-between pt-2.5 text-xs">
                            <div>
                              <div className="text-[10px] text-slate-400">MRP</div>
                              <div className="font-mono font-extrabold text-slate-900">
                                {formatCurrency(item.mrp)}
                              </div>
                            </div>
                            {isHospital && (
                              <div className="text-right">
                                <div className="text-[10px] text-amber-700">PTR → PTC</div>
                                <div className="font-mono text-[11px] font-bold text-teal-800">
                                  {formatCurrency(item.ptr)} → {formatCurrency(item.ptc)}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* VIEW 2: FLAT VISUAL CARDS (Pro) */}
        {isPro && displayMode === 'grid' && (
          <div className="grid gap-4 p-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:p-6">
            {paginated.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedMed(item)}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:border-teal-500 hover:shadow-md"
              >
                <img
                  src={getMedicineDisplayImage(item)}
                  alt={item.medicineName}
                  className="aspect-[4/3] w-full border-b border-slate-100 bg-slate-50 object-contain p-1.5"
                />
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="text-[10px] font-bold uppercase text-teal-700">
                    {item.brandGroup} • {item.dosageForm}
                  </div>
                  <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                    {item.medicineName}
                  </div>
                  <div className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                    {item.genericName}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-2.5 text-xs">
                    <span className="font-mono font-extrabold text-slate-900">
                      {formatCurrency(item.mrp)}
                    </span>
                    <span
                      className={`font-bold ${
                        item.status === 'available'
                          ? 'text-emerald-700'
                          : item.status === 'low'
                          ? 'text-amber-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {item.status === 'out' ? 'Out of stock' : `Qty ${item.quantity}`}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* VIEW 3: TABLE (Always for Basic Plan, optional for Pro) */}
        {(!isPro || displayMode === 'table') && (
          <div className="overflow-x-auto">
            <table className={`w-full divide-y divide-slate-200 text-left text-sm ${isHospital ? 'min-w-[1000px]' : 'min-w-[740px]'}`}>
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5 sm:px-6">Medicine Name</th>
                  <th className="px-4 py-3.5">Generic / Salt</th>
                  <th className="px-4 py-3.5">Manufacturer</th>
                  <th className="px-4 py-3.5">Batch / Exp</th>
                  <th className="px-4 py-3.5 text-right">MRP</th>
                  {isHospital && (
                    <>
                      <th className="bg-amber-50/70 px-4 py-3.5 text-right text-amber-800">PTR</th>
                      <th className="bg-teal-50/70 px-4 py-3.5 text-right text-teal-800">PTC</th>
                    </>
                  )}
                  <th className="px-4 py-3.5 text-right">Qty</th>
                  <th className="px-4 py-3.5 text-center sm:px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginated.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => isPro && setSelectedMed(item)}
                    className={isPro ? 'cursor-pointer hover:bg-teal-50/40' : 'hover:bg-slate-50'}
                  >
                    <td className="px-4 py-3 sm:px-6">
                      <div className="font-bold text-slate-900">{item.medicineName}</div>
                      <div className="text-[11px] text-slate-500">{item.packSize}</div>
                    </td>
                    <td className="max-w-[220px] px-4 py-3 text-xs text-slate-700">{item.genericName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{item.manufacturer}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {item.batchNumber} <span className="text-slate-400">({item.expiryDate})</span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold">{formatCurrency(item.mrp)}</td>
                    {isHospital && (
                      <>
                        <td className="bg-amber-50/40 px-4 py-3 text-right font-mono text-xs font-bold text-amber-900">
                          {formatCurrency(item.ptr)}
                        </td>
                        <td className="bg-teal-50/40 px-4 py-3 text-right font-mono text-xs font-bold text-teal-900">
                          {formatCurrency(item.ptc)}
                        </td>
                      </>
                    )}
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold">{item.quantity}</td>
                    <td className="px-4 py-3 text-center sm:px-6">
                      {item.status === 'available' && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Available
                        </span>
                      )}
                      {item.status === 'low' && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                          <AlertTriangle className="h-3 w-3" /> Low
                        </span>
                      )}
                      {item.status === 'out' && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          <XCircle className="h-3 w-3" /> Out
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination for table & grid */}
        {(!isPro || displayMode !== 'brands') && filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-bold"
              >
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
                <option value={100}>100 / page</option>
              </select>
              <span>
                Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-bold disabled:opacity-40"
              >
                Prev
              </button>
              <span className="font-bold">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-bold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Modals */}
      {selectedMed && (
        <MedicineDetailModal
          medicine={selectedMed}
          store={store}
          onClose={() => setSelectedMed(null)}
          onSelectVariant={(m) => setSelectedMed(m)}
        />
      )}
      {showLens && (
        <LensSearchModal
          store={store}
          onClose={() => setShowLens(false)}
          onOpenMedicine={(m) => setSelectedMed(m)}
        />
      )}
    </div>
  );
};
