import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Send, Sparkles } from 'lucide-react';
import { PLAN_META } from '../data/translations';
import { Language, PlanTier } from '../types';
import { PLATFORM_CONFIG } from '../config';

interface PlansViewProps {
  lang: Language;
  onRegister: () => void;
  onOpenStore: (slug: string) => void;
}

export const PlansView: React.FC<PlansViewProps> = ({ lang, onRegister, onOpenStore }) => {
  const isHi = lang === 'hi';
  const [form, setForm] = useState({
    storeName: '',
    city: '',
    phone: '',
    plan: 'Pro Visual (₹3,999)',
    note: '',
  });

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const message = isHi
      ? `नमस्ते PharmaSetu टीम,\nमैं अपने मेडिकल स्टोर के लिए डेमो देखना चाहता/चाहती हूँ।\n\n• स्टोर का नाम: ${form.storeName || '—'}\n• जिला / शहर: ${form.city || '—'}\n• मोबाइल नंबर: ${form.phone || '—'}\n• पसंदीदा प्लान: ${form.plan}\n• संदेश: ${form.note || 'कृपया मुझसे संपर्क करें और डेमो दिखाएं।'}`
      : `Hello PharmaSetu Team,\nI visited your website and would like to request a live demo for my medical store.\n\n• Store Name: ${form.storeName || '—'}\n• District / City: ${form.city || '—'}\n• Phone / WhatsApp: ${form.phone || '—'}\n• Interested Plan: ${form.plan}\n• Message: ${form.note || 'Please share demo details and get in touch with me.'}`;
    window.open(
      `https://wa.me/${PLATFORM_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="rounded-3xl bg-gradient-to-br from-teal-950 via-teal-900 to-emerald-800 p-7 text-white sm:p-9">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-200">
          <Sparkles className="h-3.5 w-3.5" />
          {isHi ? 'PharmaSetu प्लान और कीमतें' : 'PharmaSetu Pricing & Packages'}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-4xl">
          {isHi
            ? 'हर मेडिकल स्टोर के लिए सरल और पारदर्शी प्लान'
            : 'Choose the Right Plan for Your Medical Store or Hospital Pharmacy'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-teal-100">
          {isHi
            ? 'छोटे मेडिकल स्टोर के लिए किफायती टेक्स्ट प्लान, और बड़े स्टोर व अस्पताल फार्मेसी के लिए फोटो, ब्रांड ग्रुपिंग, विज़ुअल लेंस और PTR/PTC प्रीमियम प्लान।'
            : 'Start with a clean Basic compliance page, or upgrade to Pro Visual and Hospital Pro for brand-grouped variants, medicine photos, visual lens search, and PTR/PTC pricing transparency.'}
        </p>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {(
          [
            {
              id: 'basic' as PlanTier,
              demoSlug: 'apna-medical-hall',
              cta: isHi ? 'बेसिक स्टोर उदाहरण देखें' : 'Preview Basic Store',
              style: 'border-slate-200 bg-white',
            },
            {
              id: 'pro' as PlanTier,
              demoSlug: 'shree-ganesh-medical',
              cta: isHi ? 'प्रो विज़ुअल उदाहरण देखें' : 'Preview Pro Visual + Lens',
              style: 'border-2 border-teal-600 bg-white shadow-md',
            },
            {
              id: 'hospital_pro' as PlanTier,
              demoSlug: 'city-hospital-pharmacy',
              cta: isHi ? 'अस्पताल प्रो उदाहरण देखें' : 'Preview Hospital Pro',
              style: 'border-amber-300 bg-amber-50/40',
            },
          ] as const
        ).map(({ id, demoSlug, cta, style }) => {
          const meta = PLAN_META[id];
          return (
            <div key={id} className={`flex flex-col rounded-3xl border p-6 ${style}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  {meta.name}
                </span>
                {id === 'pro' && (
                  <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    {isHi ? 'सबसे लोकप्रिय' : 'Most Popular'}
                  </span>
                )}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">{meta.label}</h2>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900">{meta.priceSetup}</span>
                <span className="text-xs text-slate-500">+ {meta.priceAnnual}</span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
                {meta.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-2">
                <button
                  type="button"
                  onClick={() => onOpenStore(demoSlug)}
                  className="w-full rounded-xl bg-teal-700 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  {cta} →
                </button>
                <button
                  type="button"
                  onClick={onRegister}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  {isHi ? 'इस प्लान के साथ नया स्टोर रजिस्टर करें' : 'Register Fresh Store Account'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add-on + Customer Request Demo on WhatsApp */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-amber-200 bg-amber-50/70 p-6 lg:col-span-5">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
              {isHi ? 'वैकल्पिक सेवा' : 'Optional Weekly Add-On'}
            </div>
            <h3 className="mt-1 text-xl font-extrabold text-slate-900">
              {isHi ? 'मैनेज्ड साप्ताहिक स्टॉक अपडेट' : 'Managed Weekly Stock Updates'}
            </h3>
            <div className="mt-2 text-3xl font-extrabold text-amber-900">
              ₹499 <span className="text-sm font-semibold text-slate-600">{isHi ? '/ माह' : '/ month'}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {isHi
                ? 'यदि स्टोर संचालक स्वयं Excel अपलोड नहीं करना चाहते हैं, तो वे हर सप्ताह अपनी फाइल WhatsApp पर भेज सकते हैं और हमारी टीम उनका स्टॉक अपडेट करेगी। स्वयं अपलोड करने पर कोई अतिरिक्त शुल्क नहीं है (₹0)।'
                : 'Prefer not to upload Excel yourself? Send your billing software export on WhatsApp once a week and our team will update and verify your stock for you. Self-uploads by the store owner are always free (₹0 extra).'}
            </p>
          </div>
          <div className="mt-5 rounded-2xl border border-amber-200 bg-white p-4 text-xs text-slate-700">
            <div className="font-bold text-slate-900">
              {isHi ? 'स्वयं अपलोड vs मैनेज्ड सेवा' : 'Self-Service vs Managed'}
            </div>
            <ul className="mt-2 space-y-1.5">
              <li>• {isHi ? 'स्वयं Excel अपलोड: ₹0 अतिरिक्त शुल्क' : 'Self Excel Upload: ₹0 extra per update'}</li>
              <li>• {isHi ? 'मैनेज्ड मासिक प्लान: 4 साप्ताहिक अपडेट शामिल' : 'Managed Monthly Plan: 4 weekly updates included'}</li>
              <li>• {isHi ? 'सिंगल अपडेट: ₹149 प्रति अपडेट' : 'Single On-Demand Update: ₹149 per update'}</li>
            </ul>
          </div>
        </div>

        {/* Customer WhatsApp Inquiry Form */}
        <form
          onSubmit={handleSendWhatsApp}
          className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm lg:col-span-7"
        >
          <div className="flex items-center gap-2 text-emerald-800">
            <MessageCircle className="h-5 w-5" />
            <h3 className="text-lg font-extrabold text-slate-900">
              {isHi ? 'डेमो देखने के लिए WhatsApp पर संपर्क करें' : 'Request a Live Demo on WhatsApp'}
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {isHi
              ? 'अपना विवरण भरें और सीधे WhatsApp पर संदेश भेजें। हमारी टीम आपको लाइव डेमो दिखाएगी।'
              : 'Share your store details below to send a direct WhatsApp message to our team. We will connect with you and schedule a personalized demo.'}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isHi ? 'मेडिकल स्टोर का नाम *' : 'Medical Store Name *'}
              </label>
              <input
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                placeholder={isHi ? 'उदा. श्री गणेश मेडिकल स्टोर' : 'e.g. City Medical Store'}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isHi ? 'जिला / शहर *' : 'District / City *'}
              </label>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder={isHi ? 'उदा. सिद्धार्थनगर' : 'e.g. Siddharthnagar'}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isHi ? 'आपका मोबाइल / WhatsApp नंबर *' : 'Your Phone / WhatsApp Number *'}
              </label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isHi ? 'पसंदीदा प्लान' : 'Interested Plan'}
              </label>
              <select
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-teal-600 focus:outline-none"
              >
                <option>Basic Compliance (₹1,999)</option>
                <option>Pro Visual + Lens (₹3,999)</option>
                <option>Hospital Pro — PTR/PTC (₹5,999)</option>
                <option>Pro Visual + Managed Updates (₹499/mo)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isHi ? 'अतिरिक्त संदेश (वैकल्पिक)' : 'Message (Optional)'}
              </label>
              <textarea
                rows={2}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder={
                  isHi
                    ? 'मुझे लाइव डेमो और रजिस्ट्रेशन प्रक्रिया जाननी है।'
                    : 'I want to see a demo and understand the setup process.'
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Send className="h-4 w-4" />
            {isHi ? 'WhatsApp पर डेमो का अनुरोध भेजें' : 'Send Demo Request on WhatsApp'}
          </button>
        </form>
      </div>
    </div>
  );
};
