import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { InventoryItem, Invoice, InvoiceItem } from '../types';
import { StorageService } from '../services/storage';

interface InventoryContextType {
  inventory: InventoryItem[];
  invoices: Invoice[];
  addItem: (item: InventoryItem) => void;
  updateItem: (item: InventoryItem) => void;
  deleteItem: (id: string) => void;
  createInvoice: (customerName: string, items: InvoiceItem[]) => void;
  getLowStockItems: () => InventoryItem[];
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider = ({ children }: { children: ReactNode }) => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    setInventory(StorageService.getInventory());
    setInvoices(StorageService.getInvoices());
  }, []);

  const addItem = (item: InventoryItem) => {
    const updated = [...inventory, item];
    setInventory(updated);
    StorageService.saveInventory(updated);
  };

  const updateItem = (updatedItem: InventoryItem) => {
    const updated = inventory.map(item => item.id === updatedItem.id ? updatedItem : item);
    setInventory(updated);
    StorageService.saveInventory(updated);
  };

  const deleteItem = (id: string) => {
    const updated = inventory.filter(item => item.id !== id);
    setInventory(updated);
    StorageService.saveInventory(updated);
  };

  const createInvoice = (customerName: string, invoiceItems: InvoiceItem[]) => {
    // Calculate total
    const totalAmount = invoiceItems.reduce((sum, item) => sum + (item.price * item.quantitySold), 0);
    
    // Create Invoice Record
    const newInvoice: Invoice = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      customerName,
      date: new Date().toISOString(),
      items: invoiceItems,
      totalAmount,
      status: 'paid' // simplified
    };

    // Update stock quantities
    const updatedInventory = inventory.map(invItem => {
      const soldItem = invoiceItems.find(i => i.id === invItem.id);
      if (soldItem) {
        return { ...invItem, quantity: invItem.quantity - soldItem.quantitySold };
      }
      return invItem;
    });

    setInventory(updatedInventory);
    StorageService.saveInventory(updatedInventory);

    const updatedInvoices = [newInvoice, ...invoices];
    setInvoices(updatedInvoices);
    StorageService.saveInvoices(updatedInvoices);
  };

  const getLowStockItems = () => {
    return inventory.filter(item => item.quantity <= item.minStockLevel);
  };

  return (
    <InventoryContext.Provider value={{ 
      inventory, 
      invoices, 
      addItem, 
      updateItem, 
      deleteItem, 
      createInvoice,
      getLowStockItems
    }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) throw new Error('useInventory must be used within an InventoryProvider');
  return context;
};