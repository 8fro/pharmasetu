import React from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FlaskConical,
  Layers,
  MessageCircle,
  Package,
  XCircle,
} from 'lucide-react';
import { MedicineItem, PharmacyStore } from '../types';
import { formatCurrency } from '../data/translations';
import { getMedicineDisplayImage } from '../utils/medicineVisuals';

interface MedicineDetailModalProps {
  medicine: MedicineItem;
  store: PharmacyStore;
  onClose: () => void;
  onSelectVariant: (m: MedicineItem) => void;
}

export const MedicineDetailModal: React.FC<MedicineDetailModalProps> = ({
  medicine,
  store,
  onClose,
  onSelectVariant,
}) => {
  const isHospital = store.storeType === 'hospital' || store.planTier === 'hospital_pro';
  const sameBrandVariants = store.medicines.filter(
    (m) => m.brandGroup.toLowerCase() === medicine.brandGroup.toLowerCase()
  );

  const diff = medicine.ptc - medicine.ptr;
  const pct = medicine.ptr > 0 ? Math.round((diff / medicine.ptr) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        {/* Top Close */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-3.5 backdrop-blur">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800 ring-1 ring-teal-200">
              <Layers className="h-3 w-3" />
              Brand Family: {medicine.brandGroup}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {medicine.dosageForm}
            </span>
            {medicine.schedule && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                Schedule {medicine.schedule}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <XCircle className="h-6 w-6" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-12">
          {/* Image */}
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src={getMedicineDisplayImage(medicine)}
                alt={medicine.medicineName}
                className="aspect-[4/3] w-full object-contain p-2"
              />
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-slate-500">Live Availability</span>
              {medicine.status === 'available' && (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> In Stock ({medicine.quantity} units)
                </span>
              )}
              {medicine.status === 'low' && (
                <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5" /> Low Stock ({medicine.quantity} left)
                </span>
              )}
              {medicine.status === 'out' && (
                <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                  <XCircle className="h-3.5 w-3.5" /> Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4 md:col-span-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                {medicine.manufacturer}
              </p>
              <h2 className="mt-0.5 text-2xl font-extrabold text-slate-900">
                {medicine.medicineName}
              </h2>
              <p className="mt-1 text-xs text-slate-500">{medicine.packSize} • {medicine.category}</p>
            </div>

            {/* Salt / Formula highlight box */}
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                <FlaskConical className="h-3.5 w-3.5" />
                Exact Formula / Generic Salt Composition
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">{medicine.genericName}</div>
              {medicine.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {medicine.description}
                </p>
              )}
            </div>

            {/* Pricing Grid */}
            <div className={`grid gap-3 ${isHospital ? 'grid-cols-3' : 'grid-cols-2'}`}>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-semibold text-slate-500">MRP</div>
                <div className="mt-0.5 font-mono text-lg font-extrabold text-slate-900">
                  {formatCurrency(medicine.mrp)}
                </div>
              </div>
              {isHospital ? (
                <>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                    <div className="text-[11px] font-semibold text-amber-800">PTR (Buy)</div>
                    <div className="mt-0.5 font-mono text-lg font-extrabold text-amber-900">
                      {formatCurrency(medicine.ptr)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3">
                    <div className="text-[11px] font-semibold text-teal-800">PTC (Sell)</div>
                    <div className="mt-0.5 font-mono text-lg font-extrabold text-teal-900">
                      {formatCurrency(medicine.ptc)}
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] font-semibold text-slate-500">Batch & Expiry</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-slate-800">
                    {medicine.batchNumber}
                  </div>
                  <div className="text-[11px] text-slate-500">Exp: {medicine.expiryDate}</div>
                </div>
              )}
            </div>

            {isHospital && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-3.5 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <Building2 className="h-3.5 w-3.5" />
                  Hospital Transparency Diff: +{formatCurrency(diff)} ({pct}%)
                </span>
                <span className="font-mono">
                  Batch: {medicine.batchNumber} | Exp: {medicine.expiryDate}
                </span>
              </div>
            )}

            <a
              href={`https://wa.me/${store.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                `Hello ${store.storeName}, I checked "${medicine.medicineName}" (${medicine.genericName}) on PharmaSetu. Is it currently available at the counter?`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4" />
              Confirm Availability at Counter on WhatsApp
            </a>
          </div>
        </div>

        {/* Same Brand Family Variants Switcher! */}
        {sameBrandVariants.length > 1 && (
          <div className="border-t border-slate-200 bg-slate-50 p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Package className="h-4 w-4 text-teal-700" />
                Other "{medicine.brandGroup}" Brand Variants (Compare Formula Carefully!)
              </div>
              <span className="text-xs font-semibold text-teal-700">
                {sameBrandVariants.length} variants in store
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sameBrandVariants.map((v) => {
                const isCurrent = v.id === medicine.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onSelectVariant(v)}
                    className={`flex items-start gap-3 rounded-xl border p-2.5 text-left transition ${
                      isCurrent
                        ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-500'
                        : 'border-slate-200 bg-white hover:border-teal-300'
                    }`}
                  >
                    <img
                      src={getMedicineDisplayImage(v)}
                      alt={v.medicineName}
                      className="h-14 w-16 shrink-0 rounded-lg border border-slate-100 bg-white object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-extrabold text-slate-900">
                        {v.medicineName}
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-[10px] text-slate-600">
                        {v.genericName}
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] font-bold">
                        <span className="font-mono text-slate-800">{formatCurrency(v.mrp)}</span>
                        <span
                          className={
                            v.status === 'available'
                              ? 'text-emerald-700'
                              : v.status === 'low'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }
                        >
                          {v.status === 'available'
                            ? `Qty ${v.quantity}`
                            : v.status === 'low'
                            ? `Low (${v.quantity})`
                            : 'Out'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
