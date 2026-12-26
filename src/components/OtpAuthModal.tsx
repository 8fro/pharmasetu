import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
  Store,
  UserCog,
  XCircle,
} from 'lucide-react';
import { AuthSession, PharmacyStore, PlanTier, StoreType } from '../types';
import { SUPER_ADMIN_DEMO_CONTACT, SUPER_ADMIN_DEMO_PHONE } from '../data/seedData';
import { createPharmacistAvatar } from '../utils/medicineVisuals';

interface OtpAuthModalProps {
  stores: PharmacyStore[];
  initialTab?: 'owner' | 'register' | 'superadmin';
  onClose: () => void;
  onAuthenticated: (session: AuthSession) => void;
  onRegisterStore: (store: PharmacyStore, session: AuthSession) => void;
}

export const OtpAuthModal: React.FC<OtpAuthModalProps> = ({
  stores,
  initialTab = 'owner',
  onClose,
  onAuthenticated,
  onRegisterStore,
}) => {
  const [tab, setTab] = useState<'owner' | 'register' | 'superadmin'>(initialTab);
  const [channel, setChannel] = useState<'mobile' | 'email'>('email');
  const [contact, setContact] = useState(
    initialTab === 'superadmin' ? SUPER_ADMIN_DEMO_CONTACT : stores[0]?.ownerEmail || ''
  );
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Registration fields
  const [reg, setReg] = useState({
    storeName: '',
    storeType: 'retail' as StoreType,
    planTier: 'pro' as PlanTier,
    licenceHolderName: '',
    form20Number: '',
    form21Number: '',
    district: 'Siddharthnagar',
    address: '',
    phone: '',
    email: '',
    pharmacistName: '',
    pharmacistRegNo: '',
  });

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const switchTab = (next: 'owner' | 'register' | 'superadmin') => {
    setTab(next);
    setOtpSent(false);
    setEnteredOtp('');
    setGeneratedOtp('');
    setError(null);
    if (next === 'superadmin') {
      setContact(channel === 'email' ? SUPER_ADMIN_DEMO_CONTACT : SUPER_ADMIN_DEMO_PHONE);
    } else if (next === 'owner') {
      setContact(channel === 'email' ? stores[0]?.ownerEmail || '' : stores[0]?.ownerPhone || '');
    }
  };

  const sendOtp = () => {
    setError(null);
    const val = (tab === 'register' ? (channel === 'email' ? reg.email : reg.phone) : contact).trim();
    if (!val || val.length < 5) {
      setError(`Please enter a valid ${channel === 'email' ? 'email address' : '10-digit mobile number'}.`);
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpSent(true);
    setEnteredOtp('');
    setTimer(30);
  };

  const verifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (enteredOtp.trim() !== generatedOtp) {
      setError('Invalid 6-digit OTP. Please enter the exact OTP shown above.');
      return;
    }

    const now = new Date().toISOString();

    if (tab === 'superadmin') {
      onAuthenticated({
        role: 'superadmin',
        contact: contact.trim(),
        name: 'PharmaSetu Super Admin',
        verifiedAt: now,
      });
      return;
    }

    if (tab === 'owner') {
      const normalized = contact.trim().toLowerCase();
      const digits = contact.replace(/\D/g, '').slice(-10);
      const found =
        stores.find(
          (s) =>
            s.ownerEmail.toLowerCase() === normalized ||
            (digits.length === 10 && s.ownerPhone.replace(/\D/g, '').endsWith(digits))
        ) || stores[0];

      onAuthenticated({
        role: 'owner',
        contact: contact.trim(),
        name: found.licenceHolderName,
        storeId: found.id,
        verifiedAt: now,
      });
      return;
    }

    // Register New Store flow (OTP verified!)
    if (!reg.storeName.trim() || !reg.form20Number.trim()) {
      setError('Store Name and Form 20 Licence Number are required.');
      return;
    }
    const slugBase = reg.storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${slugBase || 'pharmacy'}-${String(Date.now()).slice(-4)}`;
    const newId = `store-${Date.now()}`;
    const newStore: PharmacyStore = {
      id: newId,
      slug,
      storeName: reg.storeName.trim(),
      tagline:
        reg.storeType === 'hospital'
          ? 'Hospital / In-Patient Pharmacy • UP FSDA Compliant'
          : 'Licensed Retail Medical Store • UP FSDA Compliant',
      storeType: reg.storeType,
      planTier: reg.storeType === 'hospital' ? 'hospital_pro' : reg.planTier,
      updateMode: 'self',
      accountStatus: 'pending',
      ownerEmail: reg.email.trim() || `${slug}@pharmasetu.in`,
      ownerPhone: reg.phone.replace(/\D/g, '').slice(-10) || '9876500099',
      licenceHolderName: reg.licenceHolderName.trim() || 'Proprietor',
      form20Number: reg.form20Number.trim(),
      form21Number: reg.form21Number.trim() || 'Not Applicable',
      licenceValidTill: '31 Dec 2030',
      issuingAuthority: 'Assistant Commissioner (Drugs), UP FSDA',
      address: reg.address.trim() || 'Main Market Road',
      district: reg.district.trim() || 'Uttar Pradesh',
      state: 'Uttar Pradesh',
      pinCode: '272207',
      phone: reg.phone.trim() || '+91 98765 00099',
      whatsapp: (reg.phone || '919876500099').replace(/\D/g, ''),
      openingHours: '8:00 AM – 10:00 PM',
      mapLink: `https://maps.google.com/?q=${encodeURIComponent(reg.district + ' UP')}`,
      logoDataUrl: null,
      circularRef: 'FSDA/OC/2026-27/3208',
      createdAt: now,
      lastStockUpdated: now,
      pharmacist: {
        fullName: reg.pharmacistName.trim() || 'Registered Pharmacist',
        registrationNumber: reg.pharmacistRegNo.trim() || 'UPPC/2026/000001',
        councilName: 'Uttar Pradesh Pharmacy Council (UPPC)',
        qualification: 'B.Pharm / D.Pharm',
        validTill: '31 Dec 2030',
        dutyHours: '9:00 AM – 8:00 PM',
        photoDataUrl: createPharmacistAvatar(reg.pharmacistName.trim() || 'RP'),
        consentVerified: true,
        consentDate: now.slice(0, 10),
      },
      medicines: [],
      updateLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          source: 'auth',
          updatedBy: reg.licenceHolderName.trim() || 'New Store Owner',
          note: 'OTP-verified registration submitted. Awaiting Super-Admin approval.',
        },
      ],
    };

    onRegisterStore(newStore, {
      role: 'owner',
      contact: channel === 'email' ? newStore.ownerEmail : newStore.ownerPhone,
      name: newStore.licenceHolderName,
      storeId: newStore.id,
      verifiedAt: now,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between bg-gradient-to-r from-teal-900 to-emerald-800 px-6 py-5 text-white">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
              <Lock className="h-3 w-3" />
              Secure OTP Authentication
            </div>
            <h2 className="mt-2 text-xl font-extrabold">PharmaSetu Access Portal</h2>
            <p className="text-xs text-teal-100">
              Privacy-first Email or Mobile OTP verification — zero password leakage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Role tabs */}
          <div className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-bold">
            {(
              [
                ['owner', Store, 'Store Owner'],
                ['register', ShieldCheck, 'Register Store'],
                ['superadmin', UserCog, 'Super Admin'],
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => switchTab(id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                  tab === id ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Channel toggle */}
          <div className="mb-4 flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">OTP via:</span>
            <button
              type="button"
              onClick={() => {
                setChannel('email');
                setOtpSent(false);
                if (tab === 'superadmin') setContact(SUPER_ADMIN_DEMO_CONTACT);
                else if (tab === 'owner') setContact(stores[0]?.ownerEmail || '');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                channel === 'email'
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <Mail className="h-3.5 w-3.5" /> Email OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setChannel('mobile');
                setOtpSent(false);
                if (tab === 'superadmin') setContact(SUPER_ADMIN_DEMO_PHONE);
                else if (tab === 'owner') setContact(stores[0]?.ownerPhone || '');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                channel === 'mobile'
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile SMS OTP
            </button>
          </div>

          <form onSubmit={verifyOtp} className="space-y-4">
            {tab !== 'register' ? (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {channel === 'email' ? 'Registered Email Address' : 'Registered Mobile Number'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={channel === 'email' ? 'owner@store.in' : '9876543210'}
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={sendOtp}
                    disabled={otpSent && timer > 0}
                    className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {otpSent ? (timer > 0 ? `Resend (${timer}s)` : 'Resend OTP') : 'Send OTP'}
                  </button>
                </div>
                {tab === 'owner' && (
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-500">
                    <span>Demo owners:</span>
                    {stores.slice(0, 3).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setContact(channel === 'email' ? s.ownerEmail : s.ownerPhone)
                        }
                        className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-teal-800 hover:bg-teal-50"
                      >
                        {s.storeName.split(' ')[0]} ({s.planTier})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Medical Store Name *"
                    value={reg.storeName}
                    onChange={(e) => setReg({ ...reg, storeName: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <select
                    value={reg.storeType}
                    onChange={(e) => setReg({ ...reg, storeType: e.target.value as StoreType })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                  >
                    <option value="retail">Retail Medical Store</option>
                    <option value="hospital">Hospital Pharmacy (PTR/PTC)</option>
                  </select>
                  <input
                    required
                    placeholder="Form 20 Licence No. *"
                    value={reg.form20Number}
                    onChange={(e) => setReg({ ...reg, form20Number: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
                  />
                  <input
                    placeholder="Form 21 Licence No."
                    value={reg.form21Number}
                    onChange={(e) => setReg({ ...reg, form21Number: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
                  />
                  <input
                    placeholder="Licence Holder Name"
                    value={reg.licenceHolderName}
                    onChange={(e) => setReg({ ...reg, licenceHolderName: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="District (UP)"
                    value={reg.district}
                    onChange={(e) => setReg({ ...reg, district: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Pharmacist Full Name"
                    value={reg.pharmacistName}
                    onChange={(e) => setReg({ ...reg, pharmacistName: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="UPPC Registration No."
                    value={reg.pharmacistRegNo}
                    onChange={(e) => setReg({ ...reg, pharmacistRegNo: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
                  />
                  <input
                    placeholder="Owner Email (for OTP)"
                    value={reg.email}
                    onChange={(e) => setReg({ ...reg, email: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Owner Mobile (for OTP)"
                    value={reg.phone}
                    onChange={(e) => setReg({ ...reg, phone: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <select
                    value={reg.planTier}
                    onChange={(e) => setReg({ ...reg, planTier: e.target.value as PlanTier })}
                    className="rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1.5 text-xs font-bold text-teal-900"
                  >
                    <option value="basic">Basic Plan (Name-Only List)</option>
                    <option value="pro">Pro Visual (Photos + Brand Vault + Lens)</option>
                    <option value="hospital_pro">Hospital Pro (PTR/PTC + Visual)</option>
                  </select>
                  <button
                    type="button"
                    onClick={sendOtp}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    {otpSent ? 'Resend OTP' : 'Send Verification OTP'}
                  </button>
                </div>
              </div>
            )}

            {/* Demo OTP delivery banner */}
            {otpSent && (
              <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 text-xs text-emerald-900">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <div className="font-bold">OTP Sent (Demo Sandbox Mode)</div>
                      <div>
                        Before connecting live SMS/Email API (MSG91 / Resend), use this test OTP:{' '}
                        <span className="rounded bg-white px-2 py-0.5 font-mono text-sm font-extrabold tracking-widest text-teal-900 ring-1 ring-emerald-300">
                          {generatedOtp}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnteredOtp(generatedOtp)}
                    className="shrink-0 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                  >
                    Auto-fill
                  </button>
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                    <KeyRound className="h-3.5 w-3.5" /> Enter 6-Digit OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••••"
                    className="w-full rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-center font-mono text-xl font-extrabold tracking-[0.4em] text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!otpSent || enteredOtp.length !== 6}
              className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {tab === 'register'
                ? 'Verify OTP & Register Store →'
                : tab === 'superadmin'
                ? 'Verify OTP & Open Super Admin →'
                : 'Verify OTP & Open Owner Dashboard →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
