import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  FileBadge2,
  FileSpreadsheet,
  History,
  ImagePlus,
  Layers,
  Lock,
  Plus,
  QrCode,
  Save,
  Sparkles,
  Store,
  Trash2,
  Upload,
  UserCheck,
  UserCog,
  XCircle,
} from 'lucide-react';
import { MedicineItem, PharmacistProfile, PharmacyStore, PlanTier, UpdateMode } from '../types';
import { formatCurrency, formatDateShort, formatRelativeDays, PLAN_META } from '../data/translations';
import { downloadExcelTemplate, ParsedExcelResult, parseMedicineExcelFile } from '../utils/excel';
import { compressImageToDataUrl, getMedicineDisplayImage, inferBrandGroup } from '../utils/medicineVisuals';
import { generateBulkMedicines } from '../data/seedData';

interface OwnerDashboardProps {
  store: PharmacyStore;
  isAdminMode?: boolean;
  onBackAdmin?: () => void;
  onUpdateStore: (storeId: string, patch: Partial<PharmacyStore>, logNote?: string) => void;
  onUpdatePharmacist: (storeId: string, patch: Partial<PharmacistProfile>) => void;
  onReplaceStock: (storeId: string, items: MedicineItem[], mode: 'replace' | 'merge', note: string) => void;
  onAddMedicine: (storeId: string, item: MedicineItem) => void;
  onUpdateMedicine: (storeId: string, medId: string, patch: Partial<MedicineItem>) => void;
  onDeleteMedicine: (storeId: string, medId: string) => void;
  onOpenPublic: () => void;
  onOpenPoster: () => void;
}

type DashTab = 'stock' | 'profile' | 'pharmacist' | 'service' | 'logs';

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  store,
  isAdminMode = false,
  onBackAdmin,
  onUpdateStore,
  onUpdatePharmacist,
  onReplaceStock,
  onAddMedicine,
  onUpdateMedicine,
  onDeleteMedicine,
  onOpenPublic,
  onOpenPoster,
}) => {
  const isPro = store.planTier === 'pro' || store.planTier === 'hospital_pro';
  const [tab, setTab] = useState<DashTab>('stock');
  const [toast, setToast] = useState<string | null>(null);

  const [storeDraft, setStoreDraft] = useState<Partial<PharmacyStore>>({ ...store });
  const [pharmDraft, setPharmDraft] = useState<PharmacistProfile>({ ...store.pharmacist });

  // Excel upload
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [parsed, setParsed] = useState<ParsedExcelResult | null>(null);
  const [uploadMode, setUploadMode] = useState<'replace' | 'merge'>('replace');
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  // Inventory search & pagination
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('all');
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  // Add Medicine Modal
  const [showAdd, setShowAdd] = useState(false);
  const [newMed, setNewMed] = useState({
    medicineName: '',
    brandGroup: '',
    genericName: '',
    manufacturer: '',
    dosageForm: 'Tablet' as MedicineItem['dosageForm'],
    batchNumber: '',
    expiryDate: '12/2028',
    packSize: '10 Tabs Strip',
    quantity: 50,
    mrp: 120,
    ptr: 84,
    ptc: 108,
    imageUrl: null as string | null,
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const switchTab = (next: DashTab) => {
    if (next === 'profile') setStoreDraft({ ...store });
    if (next === 'pharmacist') setPharmDraft({ ...store.pharmacist });
    setTab(next);
  };

  const handleExcel = async (file?: File) => {
    if (!file) return;
    setUploadErr(null);
    setParsed(null);
    try {
      const res = await parseMedicineExcelFile(file);
      setParsed(res);
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : 'Excel upload failed.');
    }
  };

  const confirmImport = () => {
    if (!parsed) return;
    onReplaceStock(
      store.id,
      parsed.items,
      uploadMode,
      `${isAdminMode ? 'Super Admin (Managed Update)' : 'Owner'} uploaded "${parsed.fileName}" (${parsed.items.length} medicines).`
    );
    notify(`Published ${parsed.items.length} medicines live!`);
    setParsed(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleMedPhoto = async (medId: string, file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 480, 0.78);
      onUpdateMedicine(store.id, medId, { imageUrl: dataUrl });
      notify('Medicine photo uploaded & saved!');
    } catch {
      notify('Could not process image file.');
    }
  };

  const handleLogoUpload = async (file?: File) => {
    if (!file) return;
    try {
      const url = await compressImageToDataUrl(file, 360, 0.8);
      setStoreDraft((p) => ({ ...p, logoDataUrl: url }));
    } catch {
      notify('Invalid logo image.');
    }
  };

  const handlePharmPhoto = async (file?: File) => {
    if (!file) return;
    try {
      const url = await compressImageToDataUrl(file, 420, 0.8);
      setPharmDraft((p) => ({ ...p, photoDataUrl: url }));
    } catch {
      notify('Invalid photo image.');
    }
  };

  const brands = Array.from(new Set(store.medicines.map((m) => m.brandGroup))).sort();
  const filtered = store.medicines.filter((m) => {
    if (brandFilter !== 'all' && m.brandGroup !== brandFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.medicineName.toLowerCase().includes(q) ||
      m.brandGroup.toLowerCase().includes(q) ||
      m.genericName.toLowerCase().includes(q) ||
      m.batchNumber.toLowerCase().includes(q)
    );
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {isAdminMode && onBackAdmin && (
              <button
                type="button"
                onClick={onBackAdmin}
                className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white"
              >
                <ArrowLeft className="h-3 w-3" /> Super Admin
              </button>
            )}
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${PLAN_META[store.planTier].badge}`}>
              {PLAN_META[store.planTier].label}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                store.accountStatus === 'active'
                  ? 'bg-emerald-100 text-emerald-800'
                  : store.accountStatus === 'pending'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {store.accountStatus.toUpperCase()}
            </span>
          </div>
          <h2 className="mt-1.5 text-xl font-extrabold text-slate-900">{store.storeName}</h2>
          <p className="text-xs text-slate-500">
            Unique URL: <span className="font-mono font-semibold text-teal-800">#/store/{store.slug}</span> • Last stock update: {formatDateShort(store.lastStockUpdated)} ({formatRelativeDays(store.lastStockUpdated)})
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenPublic}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View Live Store
          </button>
          <button
            type="button"
            onClick={onOpenPoster}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <QrCode className="h-3.5 w-3.5" /> Counter QR Poster
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
        {(
          [
            ['stock', FileSpreadsheet, 'Stock, Excel & Photos'],
            ['profile', Store, 'Update Store Profile'],
            ['pharmacist', UserCheck, 'Pharmacist & Photo'],
            ['service', UserCog, 'Plan & Update Mode'],
            ['logs', History, 'Audit Logs'],
          ] as const
        ).map(([id, Icon, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => switchTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              tab === id ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {/* TAB: STOCK, EXCEL & MEDICINE PHOTOS */}
      {tab === 'stock' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Bulk Excel / CSV Stock Upload (200 to 5,000+ Medicines)
                </h3>
                <p className="text-xs text-slate-600">
                  Auto-groups medicines into <strong>Brand Families</strong> (e.g. Pan, Dolo, Montair) with rates (MRP, PTR, PTC).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadExcelTemplate(store.storeType === 'hospital')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
                >
                  <Download className="h-3.5 w-3.5" /> Excel Template
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReplaceStock(
                      store.id,
                      generateBulkMedicines(250),
                      'replace',
                      'Loaded 250 medicines with Brand Grouping for large-store test.'
                    );
                    notify('Loaded 250 medicines! Search, Brand Filter & Pagination active.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  <Layers className="h-3.5 w-3.5 text-teal-700" /> Test 250 Medicines
                </button>
              </div>
            </div>

            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleExcel(e.dataTransfer.files?.[0]);
              }}
              className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/40 px-5 py-8 text-center transition hover:border-teal-600 hover:bg-teal-50"
            >
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => handleExcel(e.target.files?.[0])}
              />
              <Upload className="h-7 w-7 text-teal-700" />
              <div className="mt-2 text-sm font-extrabold text-slate-900">
                Click or Drop Excel (.xlsx / .xls / .csv) from Marg, Vyapar, MediFlux
              </div>
              <div className="text-[11px] text-slate-500">All rows import at once — no 10-item limit</div>
            </div>

            {uploadErr && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">
                {uploadErr}
              </div>
            )}

            {parsed && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
                <div>
                  <strong className="text-emerald-900">
                    Parsed {parsed.items.length} medicines from "{parsed.fileName}"
                  </strong>
                  <div className="text-emerald-800">Columns: {parsed.matchedColumns.join(', ')}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={uploadMode}
                    onChange={(e) => setUploadMode(e.target.value as 'replace' | 'merge')}
                    className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 font-bold"
                  >
                    <option value="replace">Replace All Stock</option>
                    <option value="merge">Merge with Existing</option>
                  </select>
                  <button
                    type="button"
                    onClick={confirmImport}
                    className="rounded-lg bg-emerald-700 px-4 py-1.5 font-bold text-white hover:bg-emerald-800"
                  >
                    Publish All {parsed.items.length} Live →
                  </button>
                  <button
                    type="button"
                    onClick={() => setParsed(null)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Inventory Table with Real Medicine Photo Upload */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="space-y-3 border-b border-slate-200 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Manage Live Inventory ({store.medicines.length} Medicines • {brands.length} Brands)
                  </h3>
                  {!isPro && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700">
                      <Lock className="h-3 w-3" /> Medicine photo uploads & Brand Vault are unlocked on Pro Visual / Hospital Pro plans.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowAdd(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Plus className="h-4 w-4" /> Add Medicine
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search medicine, brand, salt, batch..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:w-72"
                />
                <select
                  value={brandFilter}
                  onChange={(e) => {
                    setBrandFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                >
                  <option value="all">All Brands ({brands.length})</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                >
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                  <option value={100}>100 / page</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              {store.medicines.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-200">
                    <FileSpreadsheet className="h-7 w-7" />
                  </div>
                  <h4 className="mt-3 text-lg font-extrabold text-slate-900">
                    Your Brand-New Store Inventory Is Clean &amp; Ready
                  </h4>
                  <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-slate-600 sm:text-sm">
                    No pre-loaded or recycled medicines are attached to your account. Complete the 4 quick steps below to launch your own UP FSDA-compliant store:
                  </p>
                  <div className="mx-auto mt-5 grid max-w-3xl gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      ['Step 1', 'Update Store Profile', 'Verify firm name, Form 20/21, address & logo.', () => switchTab('profile')],
                      ['Step 2', 'Pharmacist Details', 'Add UPPC reg. number, photo & consent.', () => switchTab('pharmacist')],
                      ['Step 3', 'Upload Excel Stock', 'Use the dropzone above to import 200–5,000+ items.', () => fileRef.current?.click()],
                      ['Step 4', 'Print Counter QR', 'Download & laminate your A4 counter standee.', () => onOpenPoster()],
                    ].map(([step, title, desc, action]) => (
                      <button
                        key={String(step)}
                        type="button"
                        onClick={action as () => void}
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left transition hover:border-teal-400 hover:bg-teal-50/60"
                      >
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
                          {String(step)}
                        </div>
                        <div className="mt-0.5 text-xs font-extrabold text-slate-900">
                          {String(title)}
                        </div>
                        <div className="mt-1 text-[11px] leading-snug text-slate-600">
                          {String(desc)}
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadExcelTemplate(store.storeType === 'hospital')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                    >
                      <Download className="h-3.5 w-3.5" /> Download Excel Template
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAdd(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add First Medicine Manually
                    </button>
                  </div>
                </div>
              ) : (
                <table className="w-full min-w-[820px] text-left text-xs">
                <thead className="bg-slate-50 font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Photo (Pro)</th>
                    <th className="px-4 py-3">Medicine & Brand Group</th>
                    <th className="px-4 py-3">Exact Formula / Salt</th>
                    <th className="px-4 py-3 text-right">MRP / PTR / PTC</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <img
                            src={getMedicineDisplayImage(m)}
                            alt={m.medicineName}
                            className="h-11 w-12 rounded-lg border border-slate-200 bg-white object-contain"
                          />
                          {isPro ? (
                            <label className="cursor-pointer rounded-lg border border-teal-200 bg-teal-50 px-2 py-1 text-[10px] font-bold text-teal-800 hover:bg-teal-100">
                              {m.imageUrl ? 'Change' : 'Upload'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleMedPhoto(m.id, e.target.files?.[0])}
                              />
                            </label>
                          ) : (
                            <span className="text-[10px] text-slate-400">Pro</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="font-bold text-slate-900">{m.medicineName}</div>
                        <span className="mt-0.5 inline-block rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                          Brand: {m.brandGroup}
                        </span>
                      </td>
                      <td className="max-w-[210px] px-4 py-2.5 text-slate-600">{m.genericName}</td>
                      <td className="px-4 py-2.5 text-right font-mono">
                        <div className="font-bold text-slate-900">{formatCurrency(m.mrp)}</div>
                        <div className="text-[10px] text-slate-500">
                          {formatCurrency(m.ptr)} / {formatCurrency(m.ptc)}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <input
                          type="number"
                          min={0}
                          value={m.quantity}
                          onChange={(e) => {
                            const qty = Math.max(0, Number(e.target.value) || 0);
                            onUpdateMedicine(store.id, m.id, {
                              quantity: qty,
                              status: qty === 0 ? 'out' : qty <= 10 ? 'low' : 'available',
                            });
                          }}
                          className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-right font-mono font-bold"
                        />
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <select
                          value={m.status}
                          onChange={(e) =>
                            onUpdateMedicine(store.id, m.id, { status: e.target.value as MedicineItem['status'] })
                          }
                          className="min-w-[104px] whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold"
                        >
                          <option value="available">Available</option>
                          <option value="low">Low Stock</option>
                          <option value="out">Out of Stock</option>
                        </select>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteMedicine(store.id, m.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>

            {filtered.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-600">
                <span>
                  Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-bold disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <span>Page {safePage} / {totalPages}</span>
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
          </div>
        </div>
      )}

      {/* TAB: FULL STORE PROFILE UPDATE */}
      {tab === 'profile' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateStore(store.id, storeDraft, 'Updated store profile & drug licence details.');
            notify('Store profile updated & published live!');
          }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="mb-5 flex items-center gap-2">
            <FileBadge2 className="h-5 w-5 text-teal-700" />
            <h3 className="text-lg font-extrabold text-slate-900">
              Update Store Profile, Logo & Drug Licence Details
            </h3>
          </div>
          <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {storeDraft.logoDataUrl ? (
                <img src={storeDraft.logoDataUrl} alt="Logo" className="h-full w-full object-cover" />
              ) : (
                <Store className="h-7 w-7 text-teal-700" />
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100">
              <ImagePlus className="h-4 w-4" /> Upload Store Logo / Photo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e.target.files?.[0])} />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Firm / Store Name</label>
              <input
                value={storeDraft.storeName || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, storeName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Licence Holder Name</label>
              <input
                value={storeDraft.licenceHolderName || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, licenceHolderName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Form 20 Licence No.</label>
              <input
                value={storeDraft.form20Number || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, form20Number: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Form 21 Licence No.</label>
              <input
                value={storeDraft.form21Number || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, form21Number: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Phone</label>
              <input
                value={storeDraft.phone || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">WhatsApp (91XXXXXXXXXX)</label>
              <input
                value={storeDraft.whatsapp || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, whatsapp: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">Full Licensed Address</label>
              <input
                value={storeDraft.address || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, address: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">District</label>
              <input
                value={storeDraft.district || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, district: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Opening Hours</label>
              <input
                value={storeDraft.openingHours || ''}
                onChange={(e) => setStoreDraft({ ...storeDraft, openingHours: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="mt-5 flex justify-end">
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
              <Save className="h-4 w-4" /> Save Profile Changes
            </button>
          </div>
        </form>
      )}

      {/* TAB: PHARMACIST */}
      {tab === 'pharmacist' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdatePharmacist(store.id, pharmDraft);
            notify('Pharmacist profile & photo updated live!');
          }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h3 className="mb-5 text-lg font-extrabold text-slate-900">
            Update Registered Pharmacist Profile & Photo
          </h3>
          <div className="grid gap-6 md:grid-cols-12">
            <div className="flex flex-col items-center gap-3 md:col-span-4">
              <img
                src={pharmDraft.photoDataUrl || ''}
                alt={pharmDraft.fullName}
                className="h-44 w-36 rounded-2xl border-2 border-teal-200 bg-teal-50 object-cover"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-800">
                <ImagePlus className="h-4 w-4" /> Upload Real Photo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePharmPhoto(e.target.files?.[0])} />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:col-span-8">
              <input
                value={pharmDraft.fullName}
                onChange={(e) => setPharmDraft({ ...pharmDraft, fullName: e.target.value })}
                placeholder="Full Name"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={pharmDraft.registrationNumber}
                onChange={(e) => setPharmDraft({ ...pharmDraft, registrationNumber: e.target.value })}
                placeholder="UPPC Registration No."
                className="rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
              />
              <input
                value={pharmDraft.qualification}
                onChange={(e) => setPharmDraft({ ...pharmDraft, qualification: e.target.value })}
                placeholder="Qualification (B.Pharm / D.Pharm)"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={pharmDraft.dutyHours}
                onChange={(e) => setPharmDraft({ ...pharmDraft, dutyHours: e.target.value })}
                placeholder="Duty Hours"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <label className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={pharmDraft.consentVerified}
                  onChange={(e) => setPharmDraft({ ...pharmDraft, consentVerified: e.target.checked })}
                  className="mt-0.5 h-4 w-4"
                />
                <span>Written consent confirmed to publish Pharmacist Name, UPPC Reg No. & Photo publicly.</span>
              </label>
            </div>
          </div>
          <div className="mt-5 flex justify-end">
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
              <Save className="h-4 w-4" /> Save Pharmacist
            </button>
          </div>
        </form>
      )}

      {/* TAB: PLAN & UPDATE MODE */}
      {tab === 'service' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            {(['basic', 'pro', 'hospital_pro'] as PlanTier[]).map((tier) => {
              const meta = PLAN_META[tier];
              const active = store.planTier === tier;
              return (
                <div
                  key={tier}
                  className={`flex flex-col rounded-2xl border-2 p-5 ${
                    active ? 'border-teal-600 bg-teal-50/40' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-slate-500">{meta.name}</span>
                    {tier !== 'basic' && <Sparkles className="h-4 w-4 text-teal-600" />}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-900">{meta.priceSetup}</div>
                  <div className="text-[11px] text-slate-500">{meta.priceAnnual}</div>
                  <ul className="mt-3 flex-1 space-y-1.5 text-xs text-slate-700">
                    {meta.features.map((f) => (
                      <li key={f} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStore(
                        store.id,
                        {
                          planTier: tier,
                          storeType: tier === 'hospital_pro' ? 'hospital' : store.storeType,
                        },
                        `Changed plan tier to ${meta.label}.`
                      );
                      notify(`Switched store to ${meta.label} (Demo preview)!`);
                    }}
                    className={`mt-4 rounded-xl py-2 text-xs font-bold ${
                      active ? 'bg-teal-700 text-white' : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {active ? 'Active Tier' : `Switch to ${meta.name}`}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {(
              [
                ['self', 'Self-Managed Weekly Stock', '₹0 extra per upload — Owner uploads Excel directly.'],
                ['managed', 'Managed Weekly Updates by PharmaSetu', '₹499/mo (or ₹149/update) — Send Excel on WhatsApp & our team updates it.'],
              ] as Array<[UpdateMode, string, string]>
            ).map(([m, title, desc]) => (
              <div
                key={m}
                className={`rounded-2xl border-2 p-5 ${
                  store.updateMode === m ? 'border-amber-500 bg-amber-50/40' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="text-base font-extrabold text-slate-900">{title}</div>
                <p className="mt-1 text-xs text-slate-600">{desc}</p>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStore(store.id, { updateMode: m }, `Switched update mode to ${m}.`);
                    notify(`Update mode set to: ${title}`);
                  }}
                  className="mt-3 rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-bold text-white"
                >
                  {store.updateMode === m ? 'Currently Active' : 'Select Mode'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: LOGS */}
      {tab === 'logs' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-4 text-base font-extrabold text-slate-900">Store Activity & Update History</h3>
          <div className="space-y-2.5">
            {store.updateLogs.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{l.note}</div>
                  <div className="text-slate-500">By {l.updatedBy}</div>
                </div>
                <span className="font-semibold text-teal-800">
                  {formatDateShort(l.timestamp)} ({formatRelativeDays(l.timestamp)})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Single Medicine Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newMed.medicineName.trim()) return;
              const qty = Math.max(0, Number(newMed.quantity) || 0);
              onAddMedicine(store.id, {
                id: `med-${Date.now()}`,
                medicineName: newMed.medicineName.trim(),
                brandGroup: newMed.brandGroup.trim() || inferBrandGroup(newMed.medicineName),
                brandName: newMed.medicineName.trim(),
                genericName: newMed.genericName.trim() || '—',
                manufacturer: newMed.manufacturer.trim() || '—',
                dosageForm: newMed.dosageForm,
                category: 'General',
                batchNumber: newMed.batchNumber.trim() || 'BATCH-01',
                expiryDate: newMed.expiryDate || '12/2028',
                packSize: newMed.packSize || '1 Unit',
                quantity: qty,
                mrp: Number(newMed.mrp) || 0,
                ptr: Number(newMed.ptr) || 0,
                ptc: Number(newMed.ptc) || 0,
                status: qty === 0 ? 'out' : qty <= 10 ? 'low' : 'available',
                imageUrl: newMed.imageUrl,
              });
              setShowAdd(false);
              setNewMed({ ...newMed, medicineName: '', brandGroup: '', genericName: '', imageUrl: null });
              notify('Medicine added live!');
            }}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Add Medicine (with Brand Group & Photo)</h3>
              <button type="button" onClick={() => setShowAdd(false)}>
                <XCircle className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Medicine Name (e.g. Pan-D Capsule) *"
                value={newMed.medicineName}
                onChange={(e) => setNewMed({ ...newMed, medicineName: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
              />
              <input
                placeholder="Brand Group (e.g. Pan)"
                value={newMed.brandGroup}
                onChange={(e) => setNewMed({ ...newMed, brandGroup: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={newMed.dosageForm}
                onChange={(e) => setNewMed({ ...newMed, dosageForm: e.target.value as MedicineItem['dosageForm'] })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                {['Tablet', 'Capsule', 'Syrup', 'Injection', 'Drops', 'Gel/Ointment', 'Powder', 'Inhaler'].map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
              <input
                placeholder="Exact Formula / Salt"
                value={newMed.genericName}
                onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                placeholder="Manufacturer"
                value={newMed.manufacturer}
                onChange={(e) => setNewMed({ ...newMed, manufacturer: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                placeholder="Qty"
                value={newMed.quantity}
                onChange={(e) => setNewMed({ ...newMed, quantity: Number(e.target.value) })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
              />
              <input
                type="number"
                step="0.01"
                placeholder="MRP"
                value={newMed.mrp}
                onChange={(e) => setNewMed({ ...newMed, mrp: Number(e.target.value) })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  placeholder="PTR"
                  value={newMed.ptr}
                  onChange={(e) => setNewMed({ ...newMed, ptr: Number(e.target.value) })}
                  className="w-1/2 rounded-xl border border-slate-300 px-2 py-2 text-xs font-mono"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="PTC"
                  value={newMed.ptc}
                  onChange={(e) => setNewMed({ ...newMed, ptc: Number(e.target.value) })}
                  className="w-1/2 rounded-xl border border-slate-300 px-2 py-2 text-xs font-mono"
                />
              </div>
              {isPro && (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/60 px-3 py-2.5 text-xs font-bold text-teal-800 sm:col-span-2">
                  <ImagePlus className="h-4 w-4" />
                  {newMed.imageUrl ? 'Photo Attached (Click to change)' : 'Upload Medicine Strip Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await compressImageToDataUrl(f, 480, 0.78);
                      setNewMed({ ...newMed, imageUrl: url });
                    }}
                  />
                </label>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800">
                Add to Store Stock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
