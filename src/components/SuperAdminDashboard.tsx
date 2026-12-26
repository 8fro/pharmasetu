import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  HardDrive,
  Search,
  Settings,
  ShieldCheck,
  Store,
  Trash2,
  UserCog,
  UserPlus,
} from 'lucide-react';
import { AdminAccount, PharmacyStore, PlanTier, PlatformState, StoreStatus, UpdateMode } from '../types';
import { formatDateShort } from '../data/translations';
import { INITIAL_PLATFORM_STATE } from '../data/seedData';
import { normalizeEmail, normalizePhone10 } from '../config';

interface SuperAdminDashboardProps {
  platform: PlatformState;
  onUpdateStore: (storeId: string, patch: Partial<PharmacyStore>, logNote?: string) => void;
  onDeleteStore: (storeId: string) => void;
  onManageStore: (storeId: string) => void;
  onOpenStore: (slug: string) => void;
  onExpandCapacity: (addStores: number, addStorageMB: number) => void;
  onAddAdmin: (admin: AdminAccount) => void;
  onRemoveAdmin: (adminId: string) => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({
  platform,
  onUpdateStore,
  onDeleteStore,
  onManageStore,
  onOpenStore,
  onExpandCapacity,
  onAddAdmin,
  onRemoveAdmin,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | StoreStatus>('all');
  const [planFilter, setPlanFilter] = useState<'all' | PlanTier>('all');
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', phone: '' });
  const [adminErr, setAdminErr] = useState<string | null>(null);

  const safeAdmins =
    Array.isArray(platform.admins) && platform.admins.length > 0
      ? platform.admins
      : Array.isArray(INITIAL_PLATFORM_STATE?.admins) && INITIAL_PLATFORM_STATE.admins.length > 0
      ? INITIAL_PLATFORM_STATE.admins
      : [{
          id: 'admin-primary',
          name: 'Platform Owner (Primary Admin)',
          email: 'admin@pharmasetu.in',
          phone: '9876500001',
          role: 'owner_admin' as const,
          addedAt: new Date().toISOString(),
        }];

  const estBytes = useMemo(() => {
    try {
      return new Blob([JSON.stringify(platform)]).size;
    } catch {
      return 0;
    }
  }, [platform]);
  const estMB = +(estBytes / (1024 * 1024)).toFixed(2);

  const activeCount = platform.stores.filter((s) => s.accountStatus === 'active').length;
  const pendingCount = platform.stores.filter((s) => s.accountStatus === 'pending').length;
  const managedCount = platform.stores.filter((s) => s.updateMode === 'managed').length;

  const filtered = platform.stores.filter((s) => {
    if (statusFilter !== 'all' && s.accountStatus !== statusFilter) return false;
    if (planFilter !== 'all' && s.planTier !== planFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.storeName.toLowerCase().includes(q) ||
      s.district.toLowerCase().includes(q) ||
      s.form20Number.toLowerCase().includes(q) ||
      s.licenceHolderName.toLowerCase().includes(q)
    );
  });

  const estMonthlyRevenue = managedCount * 499;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 p-6 text-white shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-white/20">
              <UserCog className="h-3.5 w-3.5" />
              Platform Owner Master Control
            </div>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              PharmaSetu Super-Admin Console
            </h1>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              Full control over 100+ stores, plan tiers (Basic vs Pro Visual vs Hospital Pro), approvals, managed updates & expandable storage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExpandCapacity(100, 500)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm hover:bg-emerald-400"
          >
            <HardDrive className="h-4 w-4" />
            Expand Capacity (+100 Stores / +500 MB)
          </button>
        </div>
      </div>

      {/* Local vs Cloud Sync Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs leading-relaxed text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <strong>Hosting Architecture Note:</strong> GitHub Pages serves the website code globally, while demo registrations are stored inside <strong>this browser only (localStorage)</strong>. If a customer registers on their phone, you will see them here automatically once a central cloud database (<strong>Supabase / Postgres</strong>) is connected.
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Registered Stores</span>
            <Store className="h-4 w-4 text-teal-600" />
          </div>
          <div className="mt-1.5 text-3xl font-extrabold text-slate-900">
            {platform.stores.length}
            <span className="text-sm font-semibold text-slate-400"> / {platform.storesCapacity}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-600"
              style={{ width: `${Math.min(100, Math.max(3, (platform.stores.length / platform.storesCapacity) * 100))}%` }}
            />
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            {activeCount} active • {pendingCount} pending approval
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Managed Weekly Clients</span>
            <ShieldCheck className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-1.5 text-3xl font-extrabold text-slate-900">{managedCount}</div>
          <div className="mt-1 text-xs text-amber-700">
            Est. ₹{estMonthlyRevenue.toLocaleString('en-IN')}/mo recurring
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Cloud Storage Quota</span>
            <Database className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {estMB} MB
            <span className="text-sm font-semibold text-slate-400"> / {platform.storageLimitMB} MB</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{ width: `${Math.min(100, Math.max(2, (estMB / platform.storageLimitMB) * 100))}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Total Listed Medicines</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 text-3xl font-extrabold text-slate-900">
            {platform.stores.reduce((acc, s) => acc + s.medicines.length, 0)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Ready for Postgres/Supabase sync</div>
        </div>
      </div>

      {/* Stores Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-extrabold text-slate-900">
            All Registered Pharmacies ({filtered.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search store, district, licence..."
                className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | StoreStatus)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value as 'all' | PlanTier)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
            >
              <option value="all">All Plans</option>
              <option value="basic">Basic</option>
              <option value="pro">Pro Visual</option>
              <option value="hospital_pro">Hospital Pro</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-slate-50 font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Store & District</th>
                <th className="px-4 py-3">Form 20 / Holder</th>
                <th className="px-4 py-3">Plan Tier (Live Toggle)</th>
                <th className="px-4 py-3">Stock Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-slate-900">{s.storeName}</div>
                    <div className="text-[11px] text-slate-500">
                      {s.district} • {s.medicines.length} items • <span className="font-mono">/{s.slug}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-mono font-semibold text-slate-800">{s.form20Number}</div>
                    <div className="text-[11px] text-slate-500">{s.licenceHolderName}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={s.planTier}
                      onChange={(e) =>
                        onUpdateStore(
                          s.id,
                          {
                            planTier: e.target.value as PlanTier,
                            storeType: e.target.value === 'hospital_pro' ? 'hospital' : s.storeType,
                          },
                          `Super Admin switched plan tier to ${e.target.value}.`
                        )
                      }
                      className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 font-bold text-slate-800"
                    >
                      <option value="basic">Basic</option>
                      <option value="pro">Pro Visual</option>
                      <option value="hospital_pro">Hospital Pro</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={s.updateMode}
                      onChange={(e) =>
                        onUpdateStore(
                          s.id,
                          { updateMode: e.target.value as UpdateMode },
                          `Super Admin set stock mode to ${e.target.value}.`
                        )
                      }
                      className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 font-bold text-slate-800"
                    >
                      <option value="self">Self (₹0)</option>
                      <option value="managed">Managed (Paid)</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={s.accountStatus}
                      onChange={(e) =>
                        onUpdateStore(
                          s.id,
                          { accountStatus: e.target.value as StoreStatus },
                          `Super Admin set store status to ${e.target.value}.`
                        )
                      }
                      className={`whitespace-nowrap rounded-lg border px-2 py-1 font-bold ${
                        s.accountStatus === 'active'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : s.accountStatus === 'pending'
                          ? 'border-amber-200 bg-amber-50 text-amber-800'
                          : 'border-rose-200 bg-rose-50 text-rose-800'
                      }`}
                    >
                      <option value="active">Active (Approved)</option>
                      <option value="pending">Pending Review</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onManageStore(s.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-teal-800"
                      >
                        <Settings className="h-3 w-3" /> Manage
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenStore(s.slug)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100"
                        title="Open Live Site"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      {platform.stores.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteStore(s.id)}
                          className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete Store"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Authorized Super Admins Manager */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-teal-700" />
              Authorized Super Admin Accounts ({safeAdmins.length})
            </h3>
            <p className="text-xs text-slate-500">
              ONLY the phone numbers and email addresses listed here can log into the Super Admin Console.
            </p>
          </div>
        </div>

        <div className="mb-4 grid gap-2.5 sm:grid-cols-2">
          {safeAdmins.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
            >
              <div>
                <div className="font-bold text-slate-900">
                  {a.name}{' '}
                  <span className="ml-1 rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                    {a.role === 'owner_admin' ? 'Primary Owner' : 'Co-Admin'}
                  </span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-600">
                  {a.phone} • {a.email}
                </div>
              </div>
              {a.role !== 'owner_admin' && (
                <button
                  type="button"
                  onClick={() => onRemoveAdmin(a.id)}
                  className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                  title="Revoke admin access"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setAdminErr(null);
            const cleanPhone = normalizePhone10(newAdmin.phone);
            const cleanEmail = normalizeEmail(newAdmin.email);
            if (!newAdmin.name.trim() || cleanPhone.length !== 10 || !cleanEmail.includes('@')) {
              setAdminErr('Enter Name, valid 10-digit Phone, and valid Email.');
              return;
            }
            if (safeAdmins.some((a) => normalizePhone10(a.phone) === cleanPhone || normalizeEmail(a.email) === cleanEmail)) {
              setAdminErr('This phone or email is already an authorized admin.');
              return;
            }
            onAddAdmin({
              id: `admin-${Date.now()}`,
              name: newAdmin.name.trim(),
              email: cleanEmail,
              phone: cleanPhone,
              role: 'co_admin',
              addedAt: new Date().toISOString(),
            });
            setNewAdmin({ name: '', email: '', phone: '' });
          }}
          className="grid gap-2 sm:grid-cols-4"
        >
          <input
            placeholder="Co-Admin Name"
            value={newAdmin.name}
            onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            placeholder="10-Digit Mobile"
            value={newAdmin.phone}
            onChange={(e) => setNewAdmin({ ...newAdmin, phone: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
          />
          <input
            placeholder="Email Address"
            value={newAdmin.email}
            onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <UserPlus className="h-3.5 w-3.5" /> Add Co-Admin
          </button>
        </form>
        {adminErr && <p className="mt-2 text-xs font-semibold text-rose-700">{adminErr}</p>}
      </div>

      {/* Audit Log */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="mb-3 text-sm font-extrabold text-slate-900">Platform Audit Logs</h3>
        <div className="space-y-2">
          {platform.auditLogs.slice(0, 10).map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs">
              <span>
                <strong className="text-slate-900">{log.actor}:</strong> {log.action}
                {log.target && <span className="font-semibold text-teal-800"> — {log.target}</span>}
              </span>
              <span className="text-slate-500">{formatDateShort(log.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
