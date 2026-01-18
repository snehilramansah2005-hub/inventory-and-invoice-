import { InventoryItem, Invoice, User } from "../types";
import { MOCK_INVENTORY } from "../constants";

const INVENTORY_KEY = "hwpro_inventory";
const INVOICES_KEY = "hwpro_invoices";
const USERS_KEY = "hwpro_users";

const DEFAULT_ADMIN: User = {
  id: 'admin-1',
  username: 'admin',
  role: 'admin',
  password: 'password' // In a real app, this should be hashed
};

export const StorageService = {
  getInventory: (): InventoryItem[] => {
    const stored = localStorage.getItem(INVENTORY_KEY);
    if (!stored) {
      localStorage.setItem(INVENTORY_KEY, JSON.stringify(MOCK_INVENTORY));
      return MOCK_INVENTORY;
    }
    return JSON.parse(stored);
  },

  saveInventory: (items: InventoryItem[]) => {
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(items));
  },

  getInvoices: (): Invoice[] => {
    const stored = localStorage.getItem(INVOICES_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  saveInvoices: (invoices: Invoice[]) => {
    localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
  },

  getUsers: (): User[] => {
    const stored = localStorage.getItem(USERS_KEY);
    if (!stored) {
      // Initialize with default admin if no users exist
      const initialUsers = [DEFAULT_ADMIN];
      localStorage.setItem(USERS_KEY, JSON.stringify(initialUsers));
      return initialUsers;
    }
    return JSON.parse(stored);
  },

  saveUsers: (users: User[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};