import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardCopy,
  ExternalLink,
  FileText,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Language } from '../types';
import { PLATFORM_CONFIG } from '../config';

const CHECKLIST_EN = [
  {
    title: 'A. Shop & Drug Licence Documents (Mandatory)',
    items: [
      'Drug Licence PDF or clear photograph',
      'Form 20 Licence copy (general retail drugs)',
      'Form 21 Licence copy (Schedules C & C1, where applicable)',
      'Exact registered firm name and licence holder name',
      'Complete licensed premises address and PIN code',
      'Store contact and WhatsApp number',
    ],
  },
  {
    title: 'B. Registered Pharmacist Details (Mandatory)',
    items: [
      'Appointed pharmacist full name',
      'UP Pharmacy Council (UPPC) registration certificate',
      'UPPC registration number and validity date',
      'Recent passport-size photograph',
      'Written consent to publish name, registration number, and photo',
    ],
  },
  {
    title: 'C. Weekly Medicine Stock (Excel / CSV)',
    items: [
      'Latest stock export from Marg, Vyapar, MediFlux, or Busy',
      'Medicine name, brand name, and generic salt / formula',
      'Manufacturer name and pack size',
      'Available quantity, batch number, and expiry date',
      'PTR (Price to Retailer) and PTC (Price to Consumer) for hospital pharmacies',
      'Selected update responsibility: owner self-upload vs managed weekly plan',
    ],
  },
  {
    title: 'D. Optional Branding Details',
    items: [
      'Shop logo or storefront photograph',
      'Google Maps location link',
      'Opening and closing hours',
      'Preferred URL slug or custom domain',
    ],
  },
];

const CHECKLIST_HI = [
  {
    title: 'A. दुकान एवं ड्रग लाइसेंस दस्तावेज़ (अनिवार्य)',
    items: [
      'ड्रग लाइसेंस की साफ PDF या फोटो',
      'फॉर्म 20 लाइसेंस की कॉपी (सामान्य रिटेल दवाएं)',
      'फॉर्म 21 लाइसेंस की कॉपी (शेड्यूल C और C1, जहाँ लागू हो)',
      'पंजीकृत फर्म का पूरा नाम और लाइसेंस धारक का नाम',
      'लाइसेंस प्राप्त दुकान का पूरा पता व पिन कोड',
      'दुकान का संपर्क और WhatsApp नंबर',
    ],
  },
  {
    title: 'B. रजिस्टर्ड फार्मासिस्ट का विवरण (अनिवार्य)',
    items: [
      'नियुक्त फार्मासिस्ट का पूरा नाम',
      'उत्तर प्रदेश फार्मेसी काउंसिल (UPPC) पंजीकरण प्रमाणपत्र',
      'UPPC पंजीकरण संख्या और वैधता तिथि',
      'हाल की पासपोर्ट साइज फोटो',
      'नाम, पंजीकरण संख्या और फोटो प्रकाशित करने की लिखित सहमति',
    ],
  },
  {
    title: 'C. साप्ताहिक दवा स्टॉक (Excel / CSV)',
    items: [
      'Marg, Vyapar, MediFlux या Busy सॉफ्टवेयर से नवीनतम स्टॉक फाइल',
      'दवा का नाम, ब्रांड नाम और जेनेरिक साल्ट / फॉर्मूला',
      'निर्माता कंपनी (Manufacturer) का नाम और पैक साइज',
      'उपलब्ध मात्रा, बैच नंबर और एक्सपायरी तिथि',
      'अस्पताल फार्मेसी के लिए PTR (खरीद मूल्य) और PTC (बिक्री मूल्य)',
      'अपडेट विकल्प: स्वयं अपलोड बनाम मैनेज्ड साप्ताहिक सेवा',
    ],
  },
  {
    title: 'D. अतिरिक्त ब्रांडिंग विवरण (वैकल्पिक)',
    items: [
      'दुकान का लोगो या बाहर की फोटो',
      'Google Maps लोकेशन लिंक',
      'दुकान खुलने और बंद होने का समय',
      'पसंदीदा वेबसाइट नाम या कस्टम डोमेन',
    ],
  },
];

const MATRIX_ROWS: Array<[string, string, boolean, boolean]> = [
  ['Firm name, licensed address, and licence holder', 'फर्म का नाम, लाइसेंस पता और धारक का नाम', true, true],
  ['Drug licence numbers (Form 20 & Form 21)', 'ड्रग लाइसेंस नंबर (फॉर्म 20 और फॉर्म 21)', true, true],
  ['Registered pharmacist name, UPPC number, and photo', 'रजिस्टर्ड फार्मासिस्ट का नाम, UPPC नंबर और फोटो', true, true],
  ['Weekly medicine stock update with last updated date', 'आखिरी अपडेट तिथि सहित साप्ताहिक दवा स्टॉक', true, true],
  ['Public website URL and scannable QR code at counter', 'पब्लिक वेबसाइट URL और काउंटर पर QR कोड', true, true],
  ['Manufacturer, brand name, and generic salt / formula', 'कंपनी (Manufacturer), ब्रांड और जेनेरिक साल्ट', false, true],
  ['PTR (buy price) and PTC (sell price) disclosure', 'PTR (खरीद मूल्य) और PTC (बिक्री मूल्य) विवरण', false, true],
  ['Online shopping cart, payment, or home delivery', 'ऑनलाइन शॉपिंग कार्ट, पेमेंट या होम डिलीवरी', false, false],
];

export const FsdaGuideView: React.FC<{ lang: Language; onRegister: () => void }> = ({
  lang,
  onRegister,
}) => {
  const isHi = lang === 'hi';
  const groups = isHi ? CHECKLIST_HI : CHECKLIST_EN;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggle = (key: string) => setChecked((p) => ({ ...p, [key]: !p[key] }));
  const total = groups.reduce((a, g) => a + g.items.length, 0);
  const done = Object.values(checked).filter(Boolean).length;

  const copyList = () => {
    const out = [
      isHi
        ? `PharmaSetu — UP FSDA अनुपालन दस्तावेज़ सूची (${PLATFORM_CONFIG.circularRef})`
        : `PharmaSetu — UP FSDA Compliance Checklist (${PLATFORM_CONFIG.circularRef})`,
    ];
    groups.forEach((g) => {
      out.push(`\n${g.title}`);
      g.items.forEach((i) => out.push(`${checked[`${g.title}:${i}`] ? '[x]' : '[ ]'} ${i}`));
    });
    navigator.clipboard?.writeText(out.join('\n')).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-7">
      {/* Hero */}
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-900 via-teal-950 to-teal-900 p-7 text-white shadow-sm sm:p-9">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-200 ring-1 ring-white/25">
          <FileText className="h-3.5 w-3.5" />
          {isHi ? `यूपी FSDA आदेश संदर्भ: ${PLATFORM_CONFIG.circularRef}` : `UP FSDA Order Ref: ${PLATFORM_CONFIG.circularRef}`}
        </div>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-4xl">
          {isHi
            ? 'यूपी मेडिकल स्टोर वेबसाइट नियम — संपूर्ण आवश्यक जानकारी'
            : 'UP Medical Store Website Rule — Complete Requirements Guide'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-teal-100 sm:text-base">
          {isHi
            ? 'उत्तर प्रदेश के प्रत्येक रिटेल मेडिकल स्टोर और अस्पताल फार्मेसी के लिए पब्लिक वेबसाइट, काउंटर QR कोड, अनिवार्य दस्तावेज़, गोपनीयता नियम और दंड से जुड़ी पूरी जानकारी एक ही स्थान पर।'
            : 'All mandatory disclosures, required documents, privacy guidelines, and compliance obligations for retail medical stores and hospital pharmacies across Uttar Pradesh on a single reference page.'}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRegister}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-teal-900 hover:bg-teal-50"
          >
            {isHi ? 'अपना स्टोर रजिस्टर करें →' : 'Register Your Store on PharmaSetu →'}
          </button>
          <a
            href={PLATFORM_CONFIG.officialFsdaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20"
          >
            {isHi ? 'आधिकारिक UP FSDA पोर्टल' : 'Official UP FSDA Portal'} <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Key Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
            {isHi ? 'लागू तिथि' : 'Effective Date'}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-900">
            {isHi ? '1 नवंबर 2026' : '1 November 2026'}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {isHi
              ? 'UP FSDA आयुक्त के निर्देश (संदर्भ FSDA/OC/2026-27/3208) के अनुसार पब्लिक डिस्क्लोज़र वेबसाइट और काउंटर QR कोड प्रदर्शित करना अनिवार्य बताया गया है।'
              : 'Reported directive issued by the UP FSDA Commissioner (Order ref. FSDA/OC/2026-27/3208) mandating public disclosure websites and counter QR displays.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
            {isHi ? 'फॉर्म 20 बनाम फॉर्म 21' : 'Form 20 vs Form 21'}
          </div>
          <div className="mt-1 text-base font-extrabold text-slate-900">
            {isHi ? 'दोनों का विवरण आवश्यक' : 'Display All Applicable Forms'}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {isHi ? (
              <>
                <strong>फॉर्म 20:</strong> शेड्यूल C, C(1) और X के अतिरिक्त सामान्य रिटेल दवाएं।<br />
                <strong>फॉर्म 21:</strong> शेड्यूल C और C(1) की विशेष दवाएं।
              </>
            ) : (
              <>
                <strong>Form 20:</strong> Retail drugs other than Schedules C, C(1), and X.<br />
                <strong>Form 21:</strong> Biological and special drugs under Schedules C and C(1).
              </>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-800">
            <AlertTriangle className="h-4 w-4" />
            {isHi ? 'अनुपालन न करने पर जोखिम' : 'Non-Compliance Risk'}
          </div>
          <div className="mt-1 text-base font-extrabold text-rose-950">
            {isHi ? 'बिक्री रोक व लाइसेंस निलंबन' : 'Stop-Sale & Suspension'}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-rose-900">
            {isHi
              ? 'ड्रग्स एंड कॉस्मेटिक्स एक्ट 1940 की धारा 22(1)(d) के अंतर्गत कारण बताओ नोटिस, बिक्री पर रोक और लाइसेंस निलंबन की कार्रवाई हो सकती है।'
              : 'Show-cause notices, stop-sale orders under Section 22(1)(d) of the Drugs and Cosmetics Act 1940, and licence suspensions have been reported across UP districts.'}
          </p>
        </div>
      </div>

      {/* Matrix */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <ShieldCheck className="h-5 w-5 text-teal-700" />
          <h2 className="text-base font-extrabold text-slate-900">
            {isHi
              ? 'रिटेल मेडिकल स्टोर बनाम अस्पताल फार्मेसी नियम'
              : 'Ordinary Retail Store vs Hospital / In-Patient Pharmacy Matrix'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/60 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">{isHi ? 'अनिवार्य जानकारी' : 'Requirement'}</th>
                <th className="px-6 py-3 text-center">{isHi ? 'रिटेल स्टोर' : 'Retail Store'}</th>
                <th className="px-6 py-3 text-center">{isHi ? 'अस्पताल फार्मेसी' : 'Hospital Pharmacy'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MATRIX_ROWS.map(([en, hi, r, h]) => (
                <tr key={en}>
                  <td className="px-6 py-3 font-medium text-slate-800">{isHi ? hi : en}</td>
                  <td className="px-6 py-3 text-center">
                    {r ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <Check className="h-3.5 w-3.5" /> {isHi ? 'अनिवार्य' : 'Mandatory'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500">
                        <XCircle className="h-3.5 w-3.5" /> {isHi ? 'आवश्यक नहीं' : 'Not required'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-center">
                    {h ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <Check className="h-3.5 w-3.5" /> {isHi ? 'अनिवार्य' : 'Mandatory'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500">
                        <XCircle className="h-3.5 w-3.5" /> {isHi ? 'आवश्यक नहीं' : 'Not required'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {isHi
                ? `दस्तावेज़ व ऑनबोर्डिंग चेकलिस्ट (${done}/${total})`
                : `Client Onboarding Document Checklist (${done}/${total})`}
            </h2>
            <p className="text-xs text-slate-500">
              {isHi
                ? 'वेबसाइट सेटअप शुरू करने से पहले आवश्यक सभी दस्तावेज़ों को टिक करें।'
                : 'Track every required document collected before activating a pharmacy website.'}
            </p>
          </div>
          <button
            type="button"
            onClick={copyList}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <ClipboardCopy className="h-3.5 w-3.5" />
            {copied ? (isHi ? 'कॉपी हो गया!' : 'Copied!') : isHi ? 'सूची कॉपी करें' : 'Copy Checklist'}
          </button>
        </div>
        <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-teal-600 transition-all"
            style={{ width: `${Math.round((done / total) * 100)}%` }}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g.title} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                {g.title}
              </div>
              <div className="space-y-2">
                {g.items.map((item) => {
                  const key = `${g.title}:${item}`;
                  return (
                    <label key={key} className="flex cursor-pointer items-start gap-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={!!checked[key]}
                        onChange={() => toggle(key)}
                        className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-teal-700"
                      />
                      <span className={checked[key] ? 'text-slate-400 line-through' : ''}>{item}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Privacy Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 text-xs leading-relaxed text-indigo-950">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700" />
        <div>
          {isHi ? (
            <>
              <strong>गोपनीयता नीति व अस्वीकरण:</strong> ग्राहकों का <strong>आधार, पैन, पर्चा (Prescription), मरीज का रिकॉर्ड या निजी मोबाइल नंबर</strong> पब्लिक वेबसाइट पर कभी अपलोड न करें। यह जानकारी प्रकाशित UP FSDA रिपोर्टों (<span className="font-mono font-semibold">{PLATFORM_CONFIG.circularRef}</span>) पर आधारित है। अंतिम पुष्टि अपने जिले के <strong>Drug Inspector</strong> से अवश्य करें।
            </>
          ) : (
            <>
              <strong>Privacy Policy &amp; Regulatory Disclaimer:</strong> Customer <strong>Aadhaar, PAN, prescriptions, patient records, or private phone numbers</strong> must never be published on a public pharmacy website. This guide reflects published UP FSDA reports (<span className="font-mono font-semibold">{PLATFORM_CONFIG.circularRef}</span>). Always confirm final district-level requirements with your local <strong>Drug Inspector</strong>.
            </>
          )}
        </div>
      </div>
    </div>
  );
};
