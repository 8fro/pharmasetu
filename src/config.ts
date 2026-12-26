// Central PharmaSetu business configuration — update your real WhatsApp, Email & Admin details here!
export const PLATFORM_CONFIG = {
  brandName: 'PharmaSetu',
  whatsappNumber: '919876543210', // Replace with your own WhatsApp number (with country code 91)
  supportEmail: 'support@pharmasetu.in',
  circularRef: 'FSDA/OC/2026-27/3208',
  officialFsdaUrl: 'https://fsdaup.gov.in/',
  // Strictly authorized primary Super Admin contact(s) — ONLY these can log into Super Admin!
  superAdminEmails: ['admin@pharmasetu.in'],
  superAdminPhones: ['9876500001'],
};

export function normalizePhone10(value: string): string {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export function normalizeEmail(value: string): string {
  return String(value || '').trim().toLowerCase();
}
