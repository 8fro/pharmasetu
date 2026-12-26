import React from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarClock,
  FileBadge2,
  MapPin,
  Printer,
  ShieldCheck,
  Smartphone,
  Store,
} from 'lucide-react';
import { PharmacyStore } from '../types';
import { formatDateShort } from '../data/translations';
import { QrCodeBox } from './QrCodeBox';

interface QrPosterViewProps {
  store: PharmacyStore;
  shareUrl: string;
  lang?: 'en' | 'hi';
  onBack: () => void;
}

export const QrPosterView: React.FC<QrPosterViewProps> = ({ store, shareUrl, lang = 'en', onBack }) => {
  const isHi = lang === 'hi';
  const isHospital = store.storeType === 'hospital' || store.planTier === 'hospital_pro';

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Printable A4 Counter QR Standee — {store.storeName}
            </h2>
            <p className="text-xs text-slate-500">
              Laminate and display prominently at the billing counter per UP FSDA order.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
        >
          <Printer className="h-4 w-4" /> Print / Save PDF Poster
        </button>
      </div>

      <div className="print-only-poster mx-auto max-w-[740px] overflow-hidden rounded-3xl border-[3px] border-teal-700 bg-white shadow-lg">
        <div className="bg-gradient-to-r from-teal-950 via-teal-800 to-emerald-700 px-8 py-7 text-center text-white">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-bold uppercase tracking-wider ring-1 ring-white/30">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            PharmaSetu • UP FSDA Public Notice ({store.circularRef})
          </div>
          <div className="flex items-center justify-center gap-3">
            {isHospital ? <Building2 className="h-8 w-8 text-emerald-200" /> : <Store className="h-8 w-8 text-emerald-200" />}
            <h1 className="text-3xl font-extrabold">{store.storeName}</h1>
          </div>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-teal-50">
            <MapPin className="h-4 w-4 text-emerald-300" />
            {store.address}, {store.district}, {store.state} – {store.pinCode}
          </p>
        </div>

        <div className="space-y-6 p-8">
          <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/50 p-6 text-center">
            <div className="mb-3 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-teal-900">
              <Smartphone className="h-4 w-4 text-teal-700" />
              {isHi
                ? 'ड्रग लाइसेंस, फार्मासिस्ट और दवाओं का साप्ताहिक स्टॉक देखने के लिए QR स्कैन करें'
                : 'Scan QR Code for Drug Licence, Pharmacist & Live Stock'}
            </div>
            <QrCodeBox value={shareUrl} size={210} fileName={`${store.slug}-standee-qr.png`} />
            <div className="mt-3 max-w-full truncate rounded-xl border border-teal-200 bg-white px-4 py-2 font-mono text-xs font-bold text-teal-900">
              {shareUrl}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase text-teal-800">
                <FileBadge2 className="h-4 w-4" /> Drug Licence Details
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Holder:</span>
                  <span className="font-bold">{store.licenceHolderName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Form 20:</span>
                  <span className="font-mono text-xs font-bold">{store.form20Number}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Form 21:</span>
                  <span className="font-mono text-xs font-bold">{store.form21Number}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Valid Till:</span>
                  <span className="font-semibold">{store.licenceValidTill}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <img
                src={store.pharmacist.photoDataUrl || ''}
                alt={store.pharmacist.fullName}
                className="h-24 w-20 shrink-0 rounded-xl border-2 border-teal-200 bg-white object-cover"
              />
              <div className="min-w-0 space-y-1">
                <div className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase text-teal-800">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" /> Registered Pharmacist
                </div>
                <div className="text-base font-extrabold text-slate-900">{store.pharmacist.fullName}</div>
                <div className="text-xs text-slate-600">{store.pharmacist.qualification}</div>
                <div className="rounded bg-white px-2 py-0.5 font-mono text-xs font-bold text-teal-900 ring-1 ring-slate-200">
                  {store.pharmacist.registrationNumber}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs text-slate-100">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CalendarClock className="h-4 w-4 text-emerald-400" />
              Last Updated: {formatDateShort(store.lastStockUpdated)} ({store.medicines.length} medicines)
            </span>
            <span>{isHospital ? 'PTR & PTC Disclosed Online' : 'Public Access • No Login Required'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
