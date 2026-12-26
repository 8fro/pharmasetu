import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FlaskConical,
  ScanLine,
  Sparkles,
  Upload,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { MedicineItem, PharmacyStore } from '../types';
import { formatCurrency } from '../data/translations';
import { extractDominantRgb, LensMatchResult, matchMedicineByLens } from '../utils/lensMatcher';
import { getMedicineDisplayImage } from '../utils/medicineVisuals';

interface LensSearchModalProps {
  store: PharmacyStore;
  onClose: () => void;
  onOpenMedicine: (m: MedicineItem) => void;
}

const QUICK_SAMPLE_LENS = [
  { label: 'Pan-D Strip Sample', hint: 'Pan-D', color: '#1d4ed8' },
  { label: 'Dolo 650 Strip Sample', hint: 'Dolo', color: '#0284c7' },
  { label: 'Montair LC Sample', hint: 'Montair', color: '#6d28d9' },
  { label: 'Shelcal 500 Sample', hint: 'Shelcal', color: '#059669' },
];

export const LensSearchModal: React.FC<LensSearchModalProps> = ({
  store,
  onClose,
  onOpenMedicine,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [hint, setHint] = useState('');
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<LensMatchResult[] | null>(null);
  const [dominantRgb, setDominantRgb] = useState<[number, number, number] | null>(null);

  const runScan = async (imgUrl: string | null, fName: string, qHint: string) => {
    setScanning(true);
    const rgb = imgUrl ? await extractDominantRgb(imgUrl) : null;
    setDominantRgb(rgb);
    // Small natural scanning feedback
    setTimeout(() => {
      const matched = matchMedicineByLens(store.medicines, {
        fileName: fName,
        queryHint: qHint,
        dominantRgb: rgb,
      });
      setResults(matched);
      setScanning(false);
    }, 450);
  };

  const handleFile = (file?: File) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setPreviewUrl(url);
      runScan(url, file.name, hint);
    };
    reader.readAsDataURL(file);
  };

  const handleQuickSample = (sample: (typeof QUICK_SAMPLE_LENS)[number]) => {
    const refMed =
      store.medicines.find((m) =>
        m.medicineName.toLowerCase().includes(sample.hint.toLowerCase())
      ) ||
      store.medicines.find((m) =>
        m.brandGroup.toLowerCase().includes(sample.hint.toLowerCase().split('-')[0])
      ) ||
      store.medicines[0];
    if (!refMed) return;
    const url = getMedicineDisplayImage(refMed);
    setPreviewUrl(url);
    setFileName(`${sample.hint}.jpg`);
    setHint(sample.hint);
    runScan(url, `${sample.hint}.jpg`, sample.hint);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between bg-gradient-to-r from-indigo-900 via-teal-900 to-teal-800 px-6 py-5 text-white">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold text-emerald-200">
              <Sparkles className="h-3 w-3" />
              PharmaSetu Pro Visual Lens
            </div>
            <h2 className="mt-2 text-xl font-extrabold">Scan Medicine Photo → Check Formula & Live Stock</h2>
            <p className="text-xs text-teal-100">
              Upload any strip/box photo to find matching medicines, all brand variants & counter availability.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <XCircle className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Upload Area + Hint */}
          <div className="grid gap-4 md:grid-cols-12">
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/40 p-5 text-center transition hover:border-teal-600 hover:bg-teal-50 md:col-span-6"
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              {previewUrl ? (
                <div className="relative w-full overflow-hidden rounded-xl border border-teal-200 bg-white">
                  <img
                    src={previewUrl}
                    alt="Uploaded medicine"
                    className="mx-auto h-36 object-contain p-2"
                  />
                  {scanning && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/55 text-xs font-bold text-white">
                      <ScanLine className="mb-1 h-7 w-7 animate-pulse text-emerald-300" />
                      Scanning Packaging & Brand...
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-sm ring-1 ring-teal-200">
                    <Camera className="h-6 w-6" />
                  </div>
                  <div className="mt-2.5 text-sm font-extrabold text-slate-900">
                    Take Photo or Upload Medicine Strip
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    JPG / PNG / WebP • Works on mobile camera too
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-col justify-between space-y-3 md:col-span-6">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Optional: Type Brand / Salt Seen on Strip (For 100% Accuracy)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={hint}
                    onChange={(e) => setHint(e.target.value)}
                    placeholder="e.g. Pan, Dolo, Montair, Augmentin..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => runScan(previewUrl, fileName, hint)}
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                  >
                    <Upload className="h-3.5 w-3.5" /> Match
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Quick Demo Samples (1-Click Test):
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK_SAMPLE_LENS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => handleQuickSample(s)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11px] font-bold text-slate-700 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[10px] leading-relaxed text-indigo-900">
                <strong>Cloud AI Ready:</strong> Currently runs instant browser color + text matching. When deployed with cloud backend, connect Google Vision / Gemini OCR API for automatic strip text reading.
              </div>
            </div>
          </div>

          {/* Results */}
          {results !== null && !scanning && (
            <div className="space-y-3 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Visual Lens Matches in {store.storeName} ({results.length})
                </h3>
                {dominantRgb && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    <span
                      className="h-3 w-3 rounded-full ring-1 ring-slate-300"
                      style={{
                        backgroundColor: `rgb(${dominantRgb[0]},${dominantRgb[1]},${dominantRgb[2]})`,
                      }}
                    />
                    Detected Pack Tone
                  </span>
                )}
              </div>

              {results.length === 0 ? (
                <div className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                  No strong match found. Try entering the brand name written on the strip in the box above.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {results.map(({ item, score, reason }) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenMedicine(item);
                      }}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-xs transition hover:border-teal-500 hover:shadow-md"
                    >
                      <img
                        src={getMedicineDisplayImage(item)}
                        alt={item.medicineName}
                        className="h-20 w-20 shrink-0 rounded-xl border border-slate-100 bg-slate-50 object-contain p-1"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                            {score}% match
                          </span>
                          {item.status === 'available' && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Qty {item.quantity}
                            </span>
                          )}
                          {item.status === 'low' && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700">
                              <AlertTriangle className="h-3 w-3" /> Low ({item.quantity})
                            </span>
                          )}
                          {item.status === 'out' && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-rose-700">
                              <XCircle className="h-3 w-3" /> Out
                            </span>
                          )}
                        </div>
                        <div className="truncate text-sm font-extrabold text-slate-900">
                          {item.medicineName}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-medium text-teal-700">
                          <FlaskConical className="h-3 w-3 shrink-0" />
                          <span className="truncate">{item.genericName}</span>
                        </div>
                        <div className="flex items-center justify-between pt-0.5 text-[10px] text-slate-500">
                          <span className="truncate">{reason}</span>
                          <span className="font-mono font-bold text-slate-900">
                            {formatCurrency(item.mrp)}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
