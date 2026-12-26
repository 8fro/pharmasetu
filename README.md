# PharmaSetu — UP FSDA Digital Pharmacy Compliance Platform https://8fro.github.io/pharmasetu/

Production-ready multi-store pharmacy compliance & visual medicine catalog platform built for **UP FSDA Circular `FSDA/OC/2026-27/3208`**.

## Key Features
- **Multi-Store Architecture (100+ stores ready)**: Unique URL & QR code per store (`#/store/<slug>`).
- **OTP-Based Auth (Email / Mobile)**: 6-digit OTP verification for Store Owners, New Store Registration, and Super Admin.
- **Tier-Gated Catalog**:
  - **Basic**: Clean text-only UP FSDA stock table.
  - **Pro Visual**: **Brand Vault Grouping** (all 5–6 formula variants of a brand like Pan, Dolo, Montair, Augmentin, Shelcal grouped together!), **Medicine Photo Upload** (with image compression), **E-Commerce Detail Modal**, and **Visual Lens Photo Search**.
  - **Hospital Pro**: All Pro features + Mandatory Manufacturer, Brand, Generic Salt, **PTR**, **PTC**, and Margin transparency.
- **Super-Admin Console** (`admin@pharmasetu.in` OTP login): Approve/Suspend stores, switch plans live, manage paid weekly updates, track expandable storage & 100+ store capacity, and jump into any store dashboard.
- **Full Profile Update**: Store logo, Form 20/21, address, opening hours, pharmacist photo & UPPC registration consent.
- **Bulk Excel/CSV Upload**: Supports 200 to 5,000+ medicines with smart auto-mapping + 250-medicine stress test.
- **Dedicated UP FSDA Requirements Guide**: Complete checklist, Form 20/21 guide, Retail vs Hospital matrix, penalties & privacy policy.

## Cloud Upgrade Path (When Ready)
1. **Database**: Swap `localStorage` in `src/App.tsx` for **Supabase Postgres / Neon Postgres** (`stores`, `medicines`, `update_logs`, `audit_logs`).
2. **Photo Storage**: Connect **Vercel Blob / Supabase Storage / AWS S3** for medicine strips, logos & pharmacist photos.
3. **Real OTP**: Plug **MSG91** (SMS) + **Resend** (Email) into `OtpAuthModal.tsx`.
4. **AI Visual Lens**: Connect **Gemini Vision / Google Cloud Vision OCR** into `LensSearchModal.tsx` for 100% automatic strip text reading.
5. **Custom Domain**: Attach `pharmasetu.in` on Vercel.
