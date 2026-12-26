import * as XLSX from 'xlsx';
import { MedicineItem, StockStatus } from '../types';
import { inferBrandGroup } from './medicineVisuals';

export interface ParsedExcelResult {
  items: MedicineItem[];
  matchedColumns: string[];
  skippedRows: number;
  fileName: string;
}

function normalizeHeader(h: string): string {
  return String(h || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function parseNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const cleaned = String(val ?? '')
    .replace(/[₹$,\s]/g, '')
    .trim();
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function deriveStatus(qty: number, explicit?: string): StockStatus {
  const e = (explicit || '').toLowerCase().trim();
  if (e.includes('out') || e === '0') return 'out';
  if (e.includes('low')) return 'low';
  if (qty <= 0) return 'out';
  if (qty <= 10) return 'low';
  return 'available';
}

function deriveForm(name: string, explicit?: string): MedicineItem['dosageForm'] {
  const s = `${explicit || ''} ${name || ''}`.toLowerCase();
  if (s.includes('inj') || s.includes('vial') || s.includes('iv')) return 'Injection';
  if (s.includes('syrup') || s.includes('susp') || s.includes('liquid')) return 'Syrup';
  if (s.includes('drop')) return 'Drops';
  if (s.includes('cap')) return 'Capsule';
  if (s.includes('gel') || s.includes('oint') || s.includes('cream')) return 'Gel/Ointment';
  if (s.includes('powder') || s.includes('sachet') || s.includes('ors')) return 'Powder';
  if (s.includes('inhal')) return 'Inhaler';
  if (s.includes('pen') || s.includes('device')) return 'Device';
  return 'Tablet';
}

const COLUMN_ALIASES: Record<string, string[]> = {
  medicineName: ['medicinename', 'medicine', 'itemname', 'productname', 'product', 'drugname', 'item', 'name'],
  brandGroup: ['brandgroup', 'family', 'brandfamily'],
  brandName: ['brandname', 'brand'],
  genericName: ['genericname', 'generic', 'salt', 'composition', 'saltname', 'molecule', 'formula'],
  manufacturer: ['manufacturer', 'company', 'mfg', 'maker', 'pharma', 'mfr'],
  dosageForm: ['form', 'dosageform', 'type'],
  category: ['category', 'group', 'class'],
  batchNumber: ['batchnumber', 'batchno', 'batch', 'lot'],
  expiryDate: ['expirydate', 'expiry', 'expdate', 'exp'],
  packSize: ['packsize', 'pack', 'packing', 'unit'],
  quantity: ['quantity', 'qty', 'availablequantity', 'availablestock', 'stockqty', 'stock', 'closingstock', 'bal'],
  mrp: ['mrp', 'maxretailprice', 'maximumretailprice'],
  ptr: ['ptr', 'pricetoretailer', 'purchaserate', 'purchaseprice', 'cost', 'buyprice', 'netrate'],
  ptc: ['ptc', 'pricetoconsumer', 'salerate', 'saleprice', 'sellingprice', 'sellprice'],
  status: ['status', 'availability'],
  schedule: ['schedule', 'sched'],
  imageUrl: ['imageurl', 'photo', 'image'],
};

function findFieldValue(row: Record<string, unknown>, field: keyof typeof COLUMN_ALIASES): { value: unknown; header?: string } {
  const aliases = COLUMN_ALIASES[field];
  for (const key of Object.keys(row)) {
    if (aliases.includes(normalizeHeader(key))) {
      return { value: row[key], header: key };
    }
  }
  for (const key of Object.keys(row)) {
    const norm = normalizeHeader(key);
    if (aliases.some((alias) => norm.includes(alias) && alias.length >= 4)) {
      return { value: row[key], header: key };
    }
  }
  return { value: undefined };
}

export async function parseMedicineExcelFile(file: File): Promise<ParsedExcelResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new Error('No sheet found in uploaded file.');
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[firstSheetName], { defval: '' });
  if (!rows.length) throw new Error('Uploaded file has no rows.');

  const matchedSet = new Set<string>();
  const items: MedicineItem[] = [];
  let skippedRows = 0;

  rows.forEach((row, idx) => {
    const medRes = findFieldValue(row, 'medicineName');
    const bgRes = findFieldValue(row, 'brandGroup');
    const brandRes = findFieldValue(row, 'brandName');
    const genRes = findFieldValue(row, 'genericName');
    const mfgRes = findFieldValue(row, 'manufacturer');
    const formRes = findFieldValue(row, 'dosageForm');
    const catRes = findFieldValue(row, 'category');
    const batchRes = findFieldValue(row, 'batchNumber');
    const expRes = findFieldValue(row, 'expiryDate');
    const packRes = findFieldValue(row, 'packSize');
    const qtyRes = findFieldValue(row, 'quantity');
    const mrpRes = findFieldValue(row, 'mrp');
    const ptrRes = findFieldValue(row, 'ptr');
    const ptcRes = findFieldValue(row, 'ptc');
    const statusRes = findFieldValue(row, 'status');
    const schedRes = findFieldValue(row, 'schedule');
    const imgRes = findFieldValue(row, 'imageUrl');

    [medRes, bgRes, brandRes, genRes, mfgRes, formRes, catRes, batchRes, expRes, packRes, qtyRes, mrpRes, ptrRes, ptcRes, statusRes, schedRes, imgRes].forEach((r) => {
      if (r.header) matchedSet.add(r.header);
    });

    const medicineName = String(medRes.value || brandRes.value || '').trim();
    if (!medicineName) {
      skippedRows += 1;
      return;
    }

    const brandName = String(brandRes.value || medicineName).trim();
    const quantity = Math.max(0, Math.round(parseNumber(qtyRes.value, 0)));
    const mrp = Math.max(0, parseNumber(mrpRes.value, 0));
    const ptr = Math.max(0, parseNumber(ptrRes.value, mrp > 0 ? +(mrp * 0.72).toFixed(2) : 0));
    const ptc = Math.max(0, parseNumber(ptcRes.value, mrp > 0 ? mrp : ptr));

    items.push({
      id: `xls-${Date.now()}-${idx}`,
      medicineName,
      brandGroup: String(bgRes.value || '').trim() || inferBrandGroup(medicineName, brandName),
      brandName,
      genericName: String(genRes.value || '—').trim(),
      manufacturer: String(mfgRes.value || '—').trim(),
      dosageForm: deriveForm(medicineName, String(formRes.value || '')),
      category: String(catRes.value || 'General').trim(),
      batchNumber: String(batchRes.value || 'N/A').trim(),
      expiryDate: String(expRes.value || 'N/A').trim(),
      packSize: String(packRes.value || '1 Unit').trim(),
      quantity,
      mrp,
      ptr,
      ptc,
      status: deriveStatus(quantity, String(statusRes.value || '')),
      schedule: String(schedRes.value || 'Non-Scheduled').trim(),
      imageUrl: String(imgRes.value || '').startsWith('http') ? String(imgRes.value).trim() : null,
    });
  });

  if (!items.length) throw new Error('Could not find "Medicine Name" or "Product Name" column.');

  return {
    items,
    matchedColumns: Array.from(matchedSet),
    skippedRows,
    fileName: file.name,
  };
}

export function downloadExcelTemplate(isHospital: boolean) {
  const sampleRows = [
    {
      'Medicine Name': 'Pan 40 Tablet',
      'Brand Group': 'Pan',
      'Brand Name': 'Pan 40',
      'Generic Name / Formula': 'Pantoprazole Sodium 40 mg',
      Manufacturer: 'Alkem Laboratories',
      Form: 'Tablet',
      Category: 'Gastrointestinal',
      'Batch Number': 'PN26A101',
      'Expiry Date': '08/2028',
      'Pack Size': '15 Tabs Strip',
      'Available Quantity': 95,
      MRP: 158.0,
      PTR: 112.0,
      PTC: 142.0,
      Schedule: 'H',
    },
    {
      'Medicine Name': 'Pan-D Capsule PR',
      'Brand Group': 'Pan',
      'Brand Name': 'Pan-D',
      'Generic Name / Formula': 'Pantoprazole 40mg + Domperidone 30mg',
      Manufacturer: 'Alkem Laboratories',
      Form: 'Capsule',
      Category: 'Gastrointestinal',
      'Batch Number': 'PD26B228',
      'Expiry Date': '05/2028',
      'Pack Size': '15 Caps Strip',
      'Available Quantity': 64,
      MRP: 218.0,
      PTR: 152.0,
      PTC: 196.0,
      Schedule: 'H',
    },
    {
      'Medicine Name': 'Pan-L Capsule SR',
      'Brand Group': 'Pan',
      'Brand Name': 'Pan-L',
      'Generic Name / Formula': 'Pantoprazole 40mg + Levosulpiride 75mg',
      Manufacturer: 'Alkem Laboratories',
      Form: 'Capsule',
      Category: 'Gastrointestinal',
      'Batch Number': 'PL26C412',
      'Expiry Date': '11/2027',
      'Pack Size': '10 Caps Strip',
      'Available Quantity': 8,
      MRP: 245.0,
      PTR: 171.0,
      PTC: 221.0,
      Schedule: 'H',
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sampleRows);
  ws['!cols'] = [
    { wch: 24 }, { wch: 14 }, { wch: 16 }, { wch: 36 }, { wch: 22 }, { wch: 12 },
    { wch: 18 }, { wch: 14 }, { wch: 12 }, { wch: 16 }, { wch: 16 }, { wch: 10 },
    { wch: 10 }, { wch: 10 }, { wch: 12 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Medicine_Stock');
  XLSX.writeFile(wb, isHospital ? 'PharmaSetu_Hospital_Stock_Template.xlsx' : 'PharmaSetu_Retail_Stock_Template.xlsx');
}

export function exportStockToCsv(medicines: MedicineItem[], storeName: string, includeHospitalRates: boolean) {
  const rows = medicines.map((m) => {
    const base: Record<string, string | number> = {
      'Brand Group': m.brandGroup,
      'Medicine Name': m.medicineName,
      'Generic / Formula': m.genericName,
      Manufacturer: m.manufacturer,
      Form: m.dosageForm,
      Batch: m.batchNumber,
      Expiry: m.expiryDate,
      Qty: m.quantity,
      MRP: m.mrp.toFixed(2),
    };
    if (includeHospitalRates) {
      base['PTR (Buy)'] = m.ptr.toFixed(2);
      base['PTC (Sell)'] = m.ptc.toFixed(2);
    }
    base['Status'] = m.status;
    return base;
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-stock.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
