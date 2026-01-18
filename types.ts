export interface User {
  id: string;
  username: string;
  role: 'admin' | 'staff';
  password?: string; // Only used for internal storage/updates
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  price: number;
  minStockLevel: number;
  description: string;
  lastUpdated: string;
}

export interface InvoiceItem extends InventoryItem {
  quantitySold: number;
}

export interface Invoice {
  id: string;
  customerName: string;
  customerEmail?: string;
  date: string;
  items: InvoiceItem[];
  totalAmount: number;
  status: 'paid' | 'pending';
}

export interface DashboardStats {
  totalValue: number;
  lowStockCount: number;
  totalSales: number;
  monthlyRevenue: number;
}

export type SortField = 'name' | 'quantity' | 'price' | 'category';
export type SortOrder = 'asc' | 'desc';

export type Theme = 'light' | 'dark' | 'system';