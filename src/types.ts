export type StoreType = 'retail' | 'hospital';
export type PlanTier = 'basic' | 'pro' | 'hospital_pro';
export type UpdateMode = 'self' | 'managed';
export type StoreStatus = 'active' | 'pending' | 'suspended';
export type StockStatus = 'available' | 'low' | 'out';
export type Language = 'en' | 'hi';
export type UserRole = 'owner' | 'superadmin';

export interface MedicineItem {
  id: string;
  medicineName: string;
  brandGroup: string; // e.g., "Pan", "Dolo", "Augmentin", "Montair", "Shelcal"
  brandName: string;
  genericName: string; // Exact Salt / Formula
  manufacturer: string;
  dosageForm: 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Drops' | 'Gel/Ointment' | 'Powder' | 'Inhaler' | 'Device';
  category: string;
  batchNumber: string;
  expiryDate: string;
  packSize: string;
  quantity: number;
  mrp: number;
  ptr: number; // Price to Retailer
  ptc: number; // Price to Consumer
  status: StockStatus;
  schedule?: string;
  description?: string;
  imageUrl?: string | null; // Uploaded real photo DataURL (optional)
  accentColor?: string; // Dominant packaging color for Lens & fallback thumbnail
}

export interface PharmacistProfile {
  fullName: string;
  registrationNumber: string;
  councilName: string;
  qualification: string;
  validTill: string;
  dutyHours: string;
  photoDataUrl: string | null;
  consentVerified: boolean;
  consentDate: string;
}

export interface UpdateLogEntry {
  id: string;
  timestamp: string;
  source: 'excel' | 'manual' | 'photo' | 'profile' | 'plan' | 'auth';
  updatedBy: string;
  itemsCount?: number;
  note: string;
}

export interface PharmacyStore {
  id: string;
  slug: string; // Unique URL slug: #/store/<slug>
  storeName: string;
  tagline: string;
  storeType: StoreType;
  planTier: PlanTier;
  updateMode: UpdateMode;
  accountStatus: StoreStatus;
  ownerEmail: string;
  ownerPhone: string;
  licenceHolderName: string;
  form20Number: string;
  form21Number: string;
  licenceValidTill: string;
  issuingAuthority: string;
  address: string;
  district: string;
  state: string;
  pinCode: string;
  phone: string;
  whatsapp: string;
  openingHours: string;
  mapLink: string;
  logoDataUrl: string | null;
  circularRef: string;
  createdAt: string;
  lastStockUpdated: string;
  pharmacist: PharmacistProfile;
  medicines: MedicineItem[];
  updateLogs: UpdateLogEntry[];
}

export interface AuthSession {
  role: UserRole;
  contact: string; // Email or Mobile used for OTP
  name: string;
  storeId?: string; // For owner role
  verifiedAt: string;
}

export interface PlatformAuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target?: string;
}

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'owner_admin' | 'co_admin';
  addedAt: string;
}

export interface PlatformState {
  brandName: string;
  storageLimitMB: number; // Expandable platform storage quota shown in Super Admin
  storesCapacity: number; // 100 initial capacity (expandable)
  admins: AdminAccount[]; // STRICT whitelist: only these contacts can log into Super Admin
  stores: PharmacyStore[];
  auditLogs: PlatformAuditLog[];
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'store'; slug: string }
  | { page: 'poster'; slug: string }
  | { page: 'dashboard'; storeId?: string }
  | { page: 'admin' }
  | { page: 'guide' }
  | { page: 'plans' };
