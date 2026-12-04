export type User = {
  id: string;
  displayName: string;
  avatarHue: number;
  createdAt?: string;
  lastSeenAt?: string;
};

export type ScanSummary = {
  highlights?: string[];
  concerns?: string[];
  novaGroup?: number | null;
  nutriScore?: string | null;
};

export type ScanRecord = {
  id: string;
  userId: string;
  barcode: string;
  productName: string;
  brand: string | null;
  imageUrl: string | null;
  safetyScore: number;
  safetyGrade: string;
  safetyLabel: string;
  summary: ScanSummary | null;
  scannedAt: string;
};
