import type { Asset, AssetStatus, AssetType } from '$lib/types';

const seedData: Asset[] = [
  { id: 'AST-001', name: 'MacBook Pro 16"', type: 'Laptop', status: 'Assigned', assignedTo: 'Alice Johnson', serialNumber: 'MBP-2024-001', purchaseDate: '2024-03-15', value: 2499, notes: 'Engineering team' },
  { id: 'AST-002', name: 'Dell UltraSharp 27"', type: 'Monitor', status: 'Assigned', assignedTo: 'Bob Smith', serialNumber: 'DU-27-002', purchaseDate: '2023-11-20', value: 549, notes: '' },
  { id: 'AST-003', name: 'iPhone 15 Pro', type: 'Phone', status: 'Assigned', assignedTo: 'Carol Davis', serialNumber: 'IP15-003', purchaseDate: '2024-09-22', value: 1199, notes: 'Sales team' },
  { id: 'AST-004', name: 'ThinkPad X1 Carbon', type: 'Laptop', status: 'In Stock', assignedTo: '', serialNumber: 'TP-X1-004', purchaseDate: '2024-01-10', value: 1899, notes: 'Spare laptop' },
  { id: 'AST-005', name: 'Logitech MX Master 3', type: 'Accessory', status: 'Assigned', assignedTo: 'David Wilson', serialNumber: 'MX3-005', purchaseDate: '2024-05-05', value: 99, notes: '' },
  { id: 'AST-006', name: 'iPad Air (5th gen)', type: 'Tablet', status: 'Under Maintenance', assignedTo: '', serialNumber: 'IPA-006', purchaseDate: '2023-08-18', value: 749, notes: 'Screen cracked - repair scheduled' },
  { id: 'AST-007', name: 'Mac Studio M2', type: 'Desktop', status: 'Assigned', assignedTo: 'Eve Martinez', serialNumber: 'MS-M2-007', purchaseDate: '2024-02-28', value: 3299, notes: 'Design team' },
  { id: 'AST-008', name: 'Cisco Catalyst Switch', type: 'Network', status: 'Assigned', assignedTo: 'Data Center', serialNumber: 'CS-24-008', purchaseDate: '2022-06-12', value: 4500, notes: 'Rack A' },
  { id: 'AST-009', name: 'Dell Latitude 5430', type: 'Laptop', status: 'In Stock', assignedTo: '', serialNumber: 'DL-5430-009', purchaseDate: '2023-04-30', value: 1349, notes: '' },
  { id: 'AST-010', name: 'Samsung 49" Ultrawide', type: 'Monitor', status: 'Retired', assignedTo: '', serialNumber: 'SW-49-010', purchaseDate: '2020-09-01', value: 899, notes: 'End of life - to be recycled' }
];

const STORAGE_KEY = 'it-assets-v1';

function loadFromStorage(): Asset[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as Asset[];
  } catch {
    /* ignore corrupt data */
  }
  return null;
}

function cloneSeed(): Asset[] {
  return seedData.map((a) => ({ ...a }));
}

class AssetsStore {
  items = $state<Asset[]>(loadFromStorage() ?? cloneSeed());

  // --- Derived stats (reactive getters) ---
  get total() { return this.items.length; }
  get assigned() { return this.items.filter((a) => a.status === 'Assigned').length; }
  get inStock() { return this.items.filter((a) => a.status === 'In Stock').length; }
  get maintenance() { return this.items.filter((a) => a.status === 'Under Maintenance').length; }
  get retired() { return this.items.filter((a) => a.status === 'Retired').length; }
  get totalValue() { return this.items.reduce((sum, a) => sum + (a.value || 0), 0); }
  get assignedValue() {
    return this.items
      .filter((a) => a.status === 'Assigned')
      .reduce((sum, a) => sum + (a.value || 0), 0);
  }

  byType(): Record<AssetType, number> {
    const out = {} as Record<AssetType, number>;
    for (const a of this.items) out[a.type] = (out[a.type] ?? 0) + 1;
    return out;
  }

  byStatus(): Record<AssetStatus, number> {
    const out = {} as Record<AssetStatus, number>;
    for (const a of this.items) out[a.status] = (out[a.status] ?? 0) + 1;
    return out;
  }

  // --- Mutations ---
  add(data: Omit<Asset, 'id'>): Asset {
    const nums = this.items
      .map((a) => parseInt(a.id.replace(/\D/g, ''), 10))
      .filter((n) => !isNaN(n));
    const nextNum = nums.length ? Math.max(...nums) + 1 : 1;
    const asset: Asset = {
      id: `AST-${String(nextNum).padStart(3, '0')}`,
      ...data
    };
    this.items.push(asset);
    this.persist();
    return asset;
  }

  update(id: string, patch: Partial<Asset>): void {
    const idx = this.items.findIndex((a) => a.id === id);
    if (idx !== -1) {
      this.items[idx] = { ...this.items[idx], ...patch };
      this.persist();
    }
  }

  remove(id: string): void {
    this.items = this.items.filter((a) => a.id !== id);
    this.persist();
  }

  setAll(items: Asset[]): void {
    this.items = items;
    this.persist();
  }

  reset(): void {
    this.items = cloneSeed();
    this.persist();
  }

  private persist(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      /* quota or blocked */
    }
  }
}

export const assets = new AssetsStore();