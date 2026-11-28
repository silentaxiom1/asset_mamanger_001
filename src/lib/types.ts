export const assetTypes = [
  'Laptop',
  'Desktop',
  'Monitor',
  'Phone',
  'Tablet',
  'Accessory',
  'Network'
] as const;
export type AssetType = (typeof assetTypes)[number];

export const assetStatuses = [
  'Assigned',
  'In Stock',
  'Under Maintenance',
  'Retired'
] as const;
export type AssetStatus = (typeof assetStatuses)[number];

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  status: AssetStatus;
  assignedTo: string;
  serialNumber: string;
  purchaseDate: string; // YYYY-MM-DD
  value: number;
  notes: string;
}

export const typeColors: Record<string, string> = {
  Laptop: '#6366f1',
  Desktop: '#8b5cf6',
  Monitor: '#ec4899',
  Phone: '#f59e0b',
  Tablet: '#10b981',
  Accessory: '#14b8a6',
  Network: '#ef4444'
};

export const statusColors: Record<string, string> = {
  Assigned: '#6366f1',
  'In Stock': '#10b981',
  'Under Maintenance': '#f59e0b',
  Retired: '#9ca3af'
};