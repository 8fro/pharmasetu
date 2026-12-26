import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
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
import { AdminAccount, AuthSession, PharmacyStore, PlanTier, StoreType } from '../types';
import { normalizeEmail, normalizePhone10 } from '../config';
import { createPharmacistAvatar } from '../utils/medicineVisuals';
import { INITIAL_PLATFORM_STATE } from '../data/seedData';

interface OtpAuthModalProps {
  stores: PharmacyStore[];
  admins: AdminAccount[];
  initialTab?: 'owner' | 'register' | 'superadmin';
  onClose: () => void;
  onAuthenticated: (session: AuthSession) => void;
  onRegisterStore: (store: PharmacyStore, session: AuthSession) => void;
}

export const OtpAuthModal: React.FC<OtpAuthModalProps> = ({
  stores,
  admins,
  initialTab = 'owner',
  onClose,
  onAuthenticated,
  onRegisterStore,
}) => {
  const [tab, setTab] = useState<'owner' | 'register' | 'superadmin'>(initialTab);
  const [channel, setChannel] = useState<'mobile' | 'email'>('mobile');
  const [contact, setContact] = useState('');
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
    setContact('');
  };

  // Strict 1-to-1 lookup helpers (NO fallback to stores[0] EVER!)
  const fallbackAdmins: AdminAccount[] = Array.isArray(INITIAL_PLATFORM_STATE?.admins) && INITIAL_PLATFORM_STATE.admins.length > 0
    ? INITIAL_PLATFORM_STATE.admins
    : [{
        id: 'admin-primary',
        name: 'Platform Owner (Primary Admin)',
        email: 'admin@pharmasetu.in',
        phone: '9876500001',
        role: 'owner_admin',
        addedAt: new Date().toISOString(),
      }];
  const safeAdmins: AdminAccount[] =
    Array.isArray(admins) && admins.length > 0 ? admins : fallbackAdmins;

  const findAuthorizedAdmin = (raw: string, ch: 'mobile' | 'email'): AdminAccount | undefined => {
    if (ch === 'email') {
      const e = normalizeEmail(raw);
      return safeAdmins.find((a) => normalizeEmail(a.email) === e);
    }
    const p = normalizePhone10(raw);
    if (p.length !== 10) return undefined;
    return safeAdmins.find((a) => normalizePhone10(a.phone) === p);
  };

  const findStoreByContact = (raw: string, ch: 'mobile' | 'email'): PharmacyStore | undefined => {
    if (ch === 'email') {
      const e = normalizeEmail(raw);
      return stores.find((s) => normalizeEmail(s.ownerEmail) === e);
    }
    const p = normalizePhone10(raw);
    if (p.length !== 10) return undefined;
    return stores.find((s) => normalizePhone10(s.ownerPhone) === p);
  };

  const sendOtp = () => {
    setError(null);

    if (tab === 'superadmin') {
      if (channel === 'email' && !contact.includes('@')) {
        setError('Please enter a valid authorized admin email address.');
        return;
      }
      if (channel === 'mobile' && normalizePhone10(contact).length !== 10) {
        setError('Please enter a valid 10-digit authorized admin mobile number.');
        return;
      }
      const matchedAdmin = findAuthorizedAdmin(contact, channel);
      if (!matchedAdmin) {
        setError(
          'Access Denied: This email/mobile number is NOT authorized for Super Admin. Only the Platform Owner or an approved co-admin can sign in here.'
        );
        return;
      }
    }

    if (tab === 'owner') {
      if (channel === 'email' && !contact.includes('@')) {
        setError('Please enter your registered store email address.');
        return;
      }
      if (channel === 'mobile' && normalizePhone10(contact).length !== 10) {
        setError('Please enter your registered 10-digit mobile number.');
        return;
      }
      const matchedStore = findStoreByContact(contact, channel);
      if (!matchedStore) {
        setError(
          `No medical store is registered with this ${
            channel === 'email' ? 'email address' : 'mobile number'
          }. Each mobile number maps strictly to its own store — please use the "Register Store" tab to create a new store account.`
        );
        return;
      }
    }

    if (tab === 'register') {
      const cleanEmail = normalizeEmail(reg.email);
      const cleanPhone = normalizePhone10(reg.phone);
      if (!reg.storeName.trim() || !reg.form20Number.trim()) {
        setError('Please enter Store Name and Form 20 Licence Number.');
        return;
      }
      if (channel === 'mobile' && cleanPhone.length !== 10) {
        setError('Please enter a valid 10-digit Owner Mobile Number for OTP.');
        return;
      }
      if (channel === 'email' && (!cleanEmail || !cleanEmail.includes('@'))) {
        setError('Please enter a valid Owner Email Address for OTP.');
        return;
      }

      // STRICT UNIQUENESS: one mobile number / email = ONE store ONLY!
      const emailTaken = cleanEmail && stores.some((s) => normalizeEmail(s.ownerEmail) === cleanEmail);
      const phoneTaken = cleanPhone.length === 10 && stores.some((s) => normalizePhone10(s.ownerPhone) === cleanPhone);
      if (phoneTaken) {
        setError(
          `Mobile number ${cleanPhone} is ALREADY registered to another medical store. Each store must have its own unique mobile number. Please sign in under "Store Owner".`
        );
        return;
      }
      if (emailTaken) {
        setError(
          `Email ${cleanEmail} is ALREADY registered to another medical store. Please use a unique email address or sign in under "Store Owner".`
        );
        return;
      }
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
      setError('Invalid 6-digit OTP. Please enter the exact OTP sent above.');
      return;
    }

    const now = new Date().toISOString();

    if (tab === 'superadmin') {
      const admin = findAuthorizedAdmin(contact, channel);
      if (!admin) {
        setError('Access Denied: Unauthorized Super Admin contact.');
        return;
      }
      onAuthenticated({
        role: 'superadmin',
        contact: channel === 'email' ? normalizeEmail(admin.email) : normalizePhone10(admin.phone),
        name: admin.name,
        verifiedAt: now,
      });
      return;
    }

    if (tab === 'owner') {
      const found = findStoreByContact(contact, channel);
      if (!found) {
        setError('Store not found for this contact. No fallback store is allowed.');
        return;
      }
      onAuthenticated({
        role: 'owner',
        contact: channel === 'email' ? normalizeEmail(found.ownerEmail) : normalizePhone10(found.ownerPhone),
        name: found.licenceHolderName,
        storeId: found.id,
        verifiedAt: now,
      });
      return;
    }

    // Register New Store (100% fresh empty inventory & unique credentials!)
    const cleanPhone = normalizePhone10(reg.phone) || `90${String(Date.now()).slice(-8)}`;
    const cleanEmail = normalizeEmail(reg.email) || `store-${cleanPhone}@pharmasetu.local`;

    if (stores.some((s) => normalizePhone10(s.ownerPhone) === cleanPhone)) {
      setError('This mobile number is already linked to another store.');
      return;
    }
    if (stores.some((s) => normalizeEmail(s.ownerEmail) === cleanEmail)) {
      setError('This email address is already linked to another store.');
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
      ownerEmail: cleanEmail,
      ownerPhone: cleanPhone,
      licenceHolderName: reg.licenceHolderName.trim() || 'Proprietor',
      form20Number: reg.form20Number.trim(),
      form21Number: reg.form21Number.trim() || 'Not Applicable',
      licenceValidTill: '31 Dec 2030',
      issuingAuthority: 'Assistant Commissioner (Drugs), UP FSDA',
      address: reg.address.trim() || 'Main Market Road',
      district: reg.district.trim() || 'Uttar Pradesh',
      state: 'Uttar Pradesh',
      pinCode: '272207',
      phone: `+91 ${cleanPhone}`,
      whatsapp: `91${cleanPhone}`,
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
      medicines: [], // Always 100% fresh & empty for newly registered stores!
      updateLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          source: 'auth',
          updatedBy: reg.licenceHolderName.trim() || 'Store Owner',
          note: 'OTP-verified registration submitted. Awaiting Super-Admin approval.',
        },
      ],
    };

    onRegisterStore(newStore, {
      role: 'owner',
      contact: channel === 'email' ? cleanEmail : cleanPhone,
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
              Strict 1-Number-1-Store OTP Security
            </div>
            <h2 className="mt-2 text-xl font-extrabold">PharmaSetu Access Portal</h2>
            <p className="text-xs text-teal-100">
              Every mobile number / email opens strictly its own isolated store. Super Admin is restricted to approved admins only.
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
                setChannel('mobile');
                setOtpSent(false);
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                channel === 'mobile'
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile SMS OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setChannel('email');
                setOtpSent(false);
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                channel === 'email'
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <Mail className="h-3.5 w-3.5" /> Email OTP
            </button>
          </div>

          <form onSubmit={verifyOtp} className="space-y-4">
            {tab !== 'register' ? (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {tab === 'superadmin'
                    ? channel === 'email'
                      ? 'Authorized Super Admin Email'
                      : 'Authorized Super Admin Mobile'
                    : channel === 'email'
                    ? 'Your Registered Store Email'
                    : 'Your Registered 10-Digit Mobile Number'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      setOtpSent(false);
                      setError(null);
                    }}
                    placeholder={
                      tab === 'superadmin'
                        ? channel === 'email'
                          ? 'admin@pharmasetu.in'
                          : '9876500001'
                        : channel === 'email'
                        ? 'your.store@email.com'
                        : '10-digit registered mobile'
                    }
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

                {tab === 'superadmin' && (
                  <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-900">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>
                      Restricted area: Only whitelisted admin contacts ({safeAdmins.length}) can sign in. Demo default: <span className="font-mono font-bold">9876500001</span> / <span className="font-mono font-bold">admin@pharmasetu.in</span>
                    </span>
                  </div>
                )}

                {tab === 'owner' && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                    <span>Try example store logins:</span>
                    {stores
                      .filter((s) => s.id.startsWith('store-'))
                      .slice(0, 3)
                      .map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setContact(channel === 'email' ? s.ownerEmail : s.ownerPhone);
                            setError(null);
                          }}
                          className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-teal-800 hover:bg-teal-50"
                        >
                          {s.storeName.split(' ')[0]} ({channel === 'email' ? s.ownerEmail : s.ownerPhone})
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
                    placeholder="Unique Owner Mobile (10 digits) *"
                    value={reg.phone}
                    onChange={(e) => {
                      setReg({ ...reg, phone: e.target.value });
                      setOtpSent(false);
                      setError(null);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Unique Owner Email *"
                    value={reg.email}
                    onChange={(e) => {
                      setReg({ ...reg, email: e.target.value });
                      setOtpSent(false);
                      setError(null);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <select
                    value={reg.planTier}
                    onChange={(e) => setReg({ ...reg, planTier: e.target.value as PlanTier })}
                    className="rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1.5 text-xs font-bold text-teal-900"
                  >
                    <option value="basic">Basic Plan (₹1,999 — Name-Only List)</option>
                    <option value="pro">Pro Visual (₹3,999 — Photos + Brand Vault + Lens)</option>
                    <option value="hospital_pro">Hospital Pro (₹5,999 — PTR/PTC + Visual)</option>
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
                      <div className="font-bold">OTP Verified Channel Ready (Sandbox Mode)</div>
                      <div>
                        Test OTP code:{' '}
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
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!otpSent || enteredOtp.length !== 6}
              className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {tab === 'register'
                ? 'Verify OTP & Register Fresh Store →'
                : tab === 'superadmin'
                ? 'Verify OTP & Open Super Admin →'
                : 'Verify OTP & Open My Store →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
