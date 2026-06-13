export interface MenuCandidate {
  id: string;
  name: string;
  price?: number; // KRW, optional
}

export interface EatenEntry {
  menuId: string;
  menuName: string;
  price?: number; // snapshot at time of eating
  timestamp: number;
}

export interface MenuStat {
  count: number;
  totalSpent: number;
  hasPriceData: boolean;
}
