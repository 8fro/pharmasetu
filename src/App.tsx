import React, { useEffect, useState } from 'react';
import {
  BadgeIndianRupee,
  FileText,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Store,
  UserCog,
} from 'lucide-react';
import {
  AdminAccount,
  AppRoute,
  AuthSession,
  Language,
  MedicineItem,
  PharmacistProfile,
  PharmacyStore,
  PlatformState,
} from './types';
import { INITIAL_PLATFORM_STATE } from './data/seedData';
import { MarketplaceLanding } from './components/MarketplaceLanding';
import { StorePublicView } from './components/StorePublicView';
import { QrPosterView } from './components/QrPosterView';
import { OwnerDashboard } from './components/OwnerDashboard';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { FsdaGuideView } from './components/FsdaGuideView';
import { PlansView } from './components/PlansView';
import { OtpAuthModal } from './components/OtpAuthModal';

const STORAGE_KEY = 'pharmasetu_platform_v2';
const SESSION_KEY = 'pharmasetu_session_v2';

function loadPlatform(): PlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as PlatformState;
      if (p?.stores?.length) {
        // Safely migrate older saved localStorage states that did not yet have the admins whitelist
        if (!Array.isArray(p.admins) || p.admins.length === 0) {
          p.admins = INITIAL_PLATFORM_STATE.admins;
        }
        return p;
      }
    }
  } catch {
    // ignore
  }
  return INITIAL_PLATFORM_STATE;
}

function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw) as AuthSession;
  } catch {
    // ignore
  }
  return null;
}

function parseHash(): AppRoute {
  const h = window.location.hash.replace(/^#\/?/, '').trim();
  if (!h || h === 'home') return { page: 'home' };
  if (h.startsWith('store/')) return { page: 'store', slug: decodeURIComponent(h.slice(6)) };
  if (h.startsWith('poster/')) return { page: 'poster', slug: decodeURIComponent(h.slice(7)) };
  if (h === 'dashboard') return { page: 'dashboard' };
  if (h === 'admin') return { page: 'admin' };
  if (h === 'guide') return { page: 'guide' };
  if (h === 'plans') return { page: 'plans' };
  return { page: 'home' };
}

export function App() {
  const [platform, setPlatform] = useState<PlatformState>(loadPlatform);
  const [session, setSession] = useState<AuthSession | null>(loadSession);
  const [route, setRoute] = useState<AppRoute>(parseHash);
  const [lang, setLang] = useState<Language>('en');
  const [authModal, setAuthModal] = useState<'owner' | 'register' | 'superadmin' | null>(null);
  const [adminManagedStoreId, setAdminManagedStoreId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(platform));
    } catch {
      // ignore quota error
    }
  }, [platform]);

  useEffect(() => {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, [session]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (next: AppRoute) => {
    let hash = '#/';
    if (next.page === 'store') hash = `#/store/${encodeURIComponent(next.slug)}`;
    else if (next.page === 'poster') hash = `#/poster/${encodeURIComponent(next.slug)}`;
    else if (next.page !== 'home') hash = `#/${next.page}`;
    window.location.hash = hash;
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addAudit = (actor: string, action: string, target?: string) => ({
    id: `aud-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    target,
  });

  const updateStore = (storeId: string, patch: Partial<PharmacyStore>, logNote?: string) => {
    const now = new Date().toISOString();
    setPlatform((prev) => {
      const target = prev.stores.find((s) => s.id === storeId);
      return {
        ...prev,
        stores: prev.stores.map((s) =>
          s.id === storeId
            ? {
                ...s,
                ...patch,
                updateLogs: logNote
                  ? [{ id: `l-${Date.now()}`, timestamp: now, source: 'profile' as const, updatedBy: session?.name || 'User', note: logNote }, ...s.updateLogs].slice(0, 25)
                  : s.updateLogs,
              }
            : s
        ),
        auditLogs: logNote
          ? [addAudit(session?.role === 'superadmin' ? 'Super Admin' : 'Store Owner', logNote, target?.storeName), ...prev.auditLogs].slice(0, 40)
          : prev.auditLogs,
      };
    });
  };

  const updatePharmacist = (storeId: string, patch: Partial<PharmacistProfile>) => {
    const now = new Date().toISOString();
    setPlatform((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === storeId
          ? {
              ...s,
              pharmacist: { ...s.pharmacist, ...patch },
              updateLogs: [
                { id: `lp-${Date.now()}`, timestamp: now, source: 'profile' as const, updatedBy: session?.name || 'Owner', note: 'Updated pharmacist profile & photo.' },
                ...s.updateLogs,
              ].slice(0, 25),
            }
          : s
      ),
    }));
  };

  const replaceStock = (storeId: string, items: MedicineItem[], mode: 'replace' | 'merge', note: string) => {
    const now = new Date().toISOString();
    setPlatform((prev) => {
      const target = prev.stores.find((s) => s.id === storeId);
      return {
        ...prev,
        stores: prev.stores.map((s) => {
          if (s.id !== storeId) return s;
          let nextMeds = items;
          if (mode === 'merge') {
            const map = new Map<string, MedicineItem>();
            s.medicines.forEach((m) => map.set(m.medicineName.toLowerCase(), m));
            items.forEach((m) => map.set(m.medicineName.toLowerCase(), m));
            nextMeds = Array.from(map.values());
          }
          return {
            ...s,
            lastStockUpdated: now,
            medicines: nextMeds,
            updateLogs: [
              { id: `ls-${Date.now()}`, timestamp: now, source: 'excel' as const, updatedBy: session?.name || 'Owner', itemsCount: items.length, note },
              ...s.updateLogs,
            ].slice(0, 25),
          };
        }),
        auditLogs: [addAudit(session?.role === 'superadmin' ? 'Super Admin' : 'Owner', note, target?.storeName), ...prev.auditLogs].slice(0, 40),
      };
    });
  };

  const addMedicine = (storeId: string, item: MedicineItem) => {
    const now = new Date().toISOString();
    setPlatform((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === storeId
          ? {
              ...s,
              lastStockUpdated: now,
              medicines: [item, ...s.medicines],
            }
          : s
      ),
    }));
  };

  const updateMedicine = (storeId: string, medId: string, patch: Partial<MedicineItem>) => {
    const now = new Date().toISOString();
    setPlatform((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === storeId
          ? {
              ...s,
              lastStockUpdated: now,
              medicines: s.medicines.map((m) => (m.id === medId ? { ...m, ...patch } : m)),
            }
          : s
      ),
    }));
  };

  const deleteMedicine = (storeId: string, medId: string) => {
    const now = new Date().toISOString();
    setPlatform((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === storeId
          ? {
              ...s,
              lastStockUpdated: now,
              medicines: s.medicines.filter((m) => m.id !== medId),
            }
          : s
      ),
    }));
  };

  const deleteStore = (storeId: string) => {
    setPlatform((prev) => {
      const target = prev.stores.find((s) => s.id === storeId);
      return {
        ...prev,
        stores: prev.stores.filter((s) => s.id !== storeId),
        auditLogs: [addAudit('Super Admin', 'Removed store account', target?.storeName), ...prev.auditLogs],
      };
    });
  };

  const expandCapacity = (addStores: number, addStorageMB: number) => {
    setPlatform((prev) => ({
      ...prev,
      storesCapacity: prev.storesCapacity + addStores,
      storageLimitMB: prev.storageLimitMB + addStorageMB,
      auditLogs: [addAudit('Super Admin', `Expanded capacity +${addStores} stores / +${addStorageMB} MB`), ...prev.auditLogs],
    }));
  };

  const handleRegisterStore = (store: PharmacyStore, newSession: AuthSession) => {
    setPlatform((prev) => {
      const next: PlatformState = {
        ...prev,
        stores: [store, ...prev.stores],
        auditLogs: [
          addAudit('OTP Registration', 'New store registered (Pending Approval)', store.storeName),
          ...prev.auditLogs,
        ],
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota error
      }
      return next;
    });
    setSession(newSession);
    setAuthModal(null);
    navigate({ page: 'dashboard' });
  };

  const handleAddAdmin = (admin: AdminAccount) => {
    setPlatform((prev) => ({
      ...prev,
      admins: [...prev.admins, admin],
      auditLogs: [addAudit('Primary Admin', 'Authorized new co-admin', `${admin.name} (${admin.phone})`), ...prev.auditLogs],
    }));
  };

  const handleRemoveAdmin = (adminId: string) => {
    setPlatform((prev) => {
      const target = prev.admins.find((a) => a.id === adminId);
      return {
        ...prev,
        admins: prev.admins.filter((a) => a.id !== adminId || a.role === 'owner_admin'),
        auditLogs: [addAudit('Primary Admin', 'Revoked co-admin access', target?.name), ...prev.auditLogs],
      };
    });
  };

  const handleAuthenticated = (s: AuthSession) => {
    setSession(s);
    setAuthModal(null);
    if (s.role === 'superadmin') navigate({ page: 'admin' });
    else navigate({ page: 'dashboard' });
  };

  const makeShareUrl = (slug: string) => {
    const origin = window.location.origin + window.location.pathname;
    return `${origin}#/store/${encodeURIComponent(slug)}`;
  };

  const activeStore =
    route.page === 'store' || route.page === 'poster'
      ? platform.stores.find((s) => s.slug === route.slug) || platform.stores[0]
      : null;

  const dashboardStore =
    session?.role === 'superadmin' && adminManagedStoreId
      ? platform.stores.find((s) => s.id === adminManagedStoreId) || platform.stores[0]
      : session?.storeId
      ? platform.stores.find((s) => s.id === session.storeId) || platform.stores[0]
      : platform.stores[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-8">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="flex shrink-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-emerald-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-lg font-extrabold tracking-tight text-slate-900">
                  PharmaSetu
                </span>
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-800">
                  UP FSDA
                </span>
              </div>
              <div className="whitespace-nowrap text-[10px] font-medium text-slate-500">
                Digital Pharmacy Compliance Platform
              </div>
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 lg:flex-nowrap">
            {(
              [
                ['home', Store, 'Stores'],
                ['guide', FileText, 'FSDA Rules'],
                ['plans', BadgeIndianRupee, 'Plans'],
              ] as const
            ).map(([p, Icon, label]) => (
              <button
                key={p}
                type="button"
                onClick={() => navigate({ page: p })}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  route.page === p ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
            {session?.role === 'owner' && (
              <button
                type="button"
                onClick={() => navigate({ page: 'dashboard' })}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  route.page === 'dashboard' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" /> My Store
              </button>
            )}
            {session?.role === 'superadmin' && (
              <button
                type="button"
                onClick={() => navigate({ page: 'admin' })}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  route.page === 'admin' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCog className="h-3.5 w-3.5" /> Super Admin
              </button>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-teal-700" />
              {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>

            {session ? (
              <button
                type="button"
                onClick={() => {
                  setSession(null);
                  setAdminManagedStoreId(null);
                  navigate({ page: 'home' });
                }}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModal('owner')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
              >
                <Lock className="h-3.5 w-3.5" /> OTP Login
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);
                localStorage.removeItem(SESSION_KEY);
                setPlatform(INITIAL_PLATFORM_STATE);
                setSession(null);
                navigate({ page: 'home' });
              }}
              className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
              title="Reset PharmaSetu Demo Data"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {route.page === 'home' && (
          <MarketplaceLanding
            platform={platform}
            onOpenStore={(slug) => navigate({ page: 'store', slug })}
            onOpenAuth={(mode) => setAuthModal(mode)}
            onOpenGuide={() => navigate({ page: 'guide' })}
            onOpenPlans={() => navigate({ page: 'plans' })}
          />
        )}

        {route.page === 'store' && activeStore && (
          <StorePublicView
            store={activeStore}
            lang={lang}
            shareUrl={makeShareUrl(activeStore.slug)}
            onBackHome={() => navigate({ page: 'home' })}
            onOpenPoster={() => navigate({ page: 'poster', slug: activeStore.slug })}
            onOpenPlans={() => navigate({ page: 'plans' })}
          />
        )}

        {route.page === 'poster' && activeStore && (
          <QrPosterView
            store={activeStore}
            shareUrl={makeShareUrl(activeStore.slug)}
            lang={lang}
            onBack={() => navigate({ page: 'store', slug: activeStore.slug })}
          />
        )}

        {route.page === 'dashboard' &&
          (session ? (
            <OwnerDashboard
              store={dashboardStore}
              isAdminMode={session.role === 'superadmin'}
              onBackAdmin={() => navigate({ page: 'admin' })}
              onUpdateStore={updateStore}
              onUpdatePharmacist={updatePharmacist}
              onReplaceStock={replaceStock}
              onAddMedicine={addMedicine}
              onUpdateMedicine={updateMedicine}
              onDeleteMedicine={deleteMedicine}
              onOpenPublic={() => navigate({ page: 'store', slug: dashboardStore.slug })}
              onOpenPoster={() => navigate({ page: 'poster', slug: dashboardStore.slug })}
            />
          ) : (
            <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <Lock className="mx-auto h-10 w-10 text-teal-700" />
              <h2 className="mt-3 text-xl font-extrabold">OTP Login Required</h2>
              <p className="mt-1 text-xs text-slate-500">Verify with Email or Mobile OTP to manage your store.</p>
              <button
                type="button"
                onClick={() => setAuthModal('owner')}
                className="mt-5 w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white"
              >
                Open OTP Login
              </button>
            </div>
          ))}

        {route.page === 'admin' &&
          (session?.role === 'superadmin' ? (
            <SuperAdminDashboard
              platform={platform}
              onUpdateStore={updateStore}
              onDeleteStore={deleteStore}
              onOpenStore={(slug) => navigate({ page: 'store', slug })}
              onManageStore={(id) => {
                setAdminManagedStoreId(id);
                navigate({ page: 'dashboard' });
              }}
              onExpandCapacity={expandCapacity}
              onAddAdmin={handleAddAdmin}
              onRemoveAdmin={handleRemoveAdmin}
            />
          ) : (
            <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <UserCog className="mx-auto h-10 w-10 text-slate-800" />
              <h2 className="mt-3 text-xl font-extrabold">Super Admin Access</h2>
              <p className="mt-1 text-xs text-slate-500">Sign in with Super Admin OTP to manage 100+ stores & plans.</p>
              <button
                type="button"
                onClick={() => setAuthModal('superadmin')}
                className="mt-5 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white"
              >
                Super Admin OTP Login
              </button>
            </div>
          ))}

        {route.page === 'guide' && <FsdaGuideView lang={lang} onRegister={() => setAuthModal('register')} />}
        {route.page === 'plans' && (
          <PlansView
            lang={lang}
            onRegister={() => setAuthModal('register')}
            onOpenStore={(slug) => navigate({ page: 'store', slug })}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="no-print mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <strong className="text-slate-800">PharmaSetu</strong> • UP FSDA Circular{' '}
            <span className="font-mono font-semibold text-slate-700">FSDA/OC/2026-27/3208</span>{' '}
            Digital Compliance Platform
          </div>
          <div className="flex flex-wrap gap-4">
            <button type="button" onClick={() => navigate({ page: 'guide' })} className="font-semibold text-teal-700 hover:underline">
              FSDA Requirements
            </button>
            <a href="https://fsdaup.gov.in/" target="_blank" rel="noreferrer" className="font-semibold text-teal-700 hover:underline">
              fsdaup.gov.in ↗
            </a>
            <span>Ready for cloud DB + custom domain upgrade</span>
          </div>
        </div>
      </footer>

      {authModal && (
        <OtpAuthModal
          stores={platform.stores}
          admins={Array.isArray(platform.admins) && platform.admins.length > 0 ? platform.admins : INITIAL_PLATFORM_STATE.admins}
          initialTab={authModal}
          onClose={() => setAuthModal(null)}
          onAuthenticated={handleAuthenticated}
          onRegisterStore={handleRegisterStore}
        />
      )}
    </div>
  );
}

export default App;
