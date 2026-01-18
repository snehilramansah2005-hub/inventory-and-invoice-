import React, { useState } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { InvoiceItem, InventoryItem, Invoice } from '../types';
import { Plus, Printer, Trash, FileText, Search, X, Check } from 'lucide-react';
import { generateInvoicePDF } from '../services/pdfGenerator';

export const Invoices = () => {
  const { invoices, inventory, createInvoice } = useInventory();
  
  // Create Mode State
  const [isCreating, setIsCreating] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [selectedItems, setSelectedItems] = useState<InvoiceItem[]>([]);
  const [itemSearch, setItemSearch] = useState('');

  // Invoice creation logic
  const addItemToInvoice = (item: InventoryItem) => {
    const existing = selectedItems.find(i => i.id === item.id);
    if (existing) {
      if (existing.quantitySold < item.quantity) {
        setSelectedItems(prev => prev.map(i => i.id === item.id ? { ...i, quantitySold: i.quantitySold + 1 } : i));
      }
    } else {
      setSelectedItems([...selectedItems, { ...item, quantitySold: 1 }]);
    }
  };

  const updateQuantity = (id: string, newQty: number) => {
    if (newQty <= 0) {
        setSelectedItems(prev => prev.filter(i => i.id !== id));
        return;
    }
    const stockItem = inventory.find(i => i.id === id);
    if (stockItem && newQty <= stockItem.quantity) {
        setSelectedItems(prev => prev.map(i => i.id === id ? { ...i, quantitySold: newQty } : i));
    }
  };

  const handleFinalize = () => {
    if (customerName && selectedItems.length > 0) {
      createInvoice(customerName, selectedItems);
      setIsCreating(false);
      setCustomerName('');
      setSelectedItems([]);
      setItemSearch('');
    }
  };

  const calculateTotal = (items: InvoiceItem[]) => {
      return items.reduce((sum, item) => sum + (item.price * item.quantitySold), 0);
  };

  // Render List or Builder
  return (
    <div className="p-8">
      {isCreating ? (
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-800">New Invoice</h2>
            <button onClick={() => setIsCreating(false)} className="text-slate-500 hover:text-slate-800 p-2">
                <X size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Item Selector */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
               <div className="mb-4 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="text" 
                    placeholder="Search items to add..." 
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={itemSearch}
                    onChange={e => setItemSearch(e.target.value)}
                  />
               </div>
               <div className="h-96 overflow-y-auto space-y-2">
                  {inventory
                    .filter(item => item.name.toLowerCase().includes(itemSearch.toLowerCase()) && item.quantity > 0)
                    .map(item => (
                      <div key={item.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 cursor-pointer" onClick={() => addItemToInvoice(item)}>
                         <div>
                            <p className="font-medium text-slate-800">{item.name}</p>
                            <p className="text-xs text-slate-500">Stock: {item.quantity} | ${item.price.toFixed(2)}</p>
                         </div>
                         <button className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100">
                            <Plus size={16} />
                         </button>
                      </div>
                    ))}
               </div>
            </div>

            {/* Right: Invoice Summary */}
            <div className="bg-white rounded-xl shadow-xl border border-slate-100 flex flex-col h-[calc(100vh-200px)] lg:h-auto">
               <div className="p-6 border-b border-slate-100 bg-slate-50 rounded-t-xl">
                  <label className="block text-sm font-medium text-slate-600 mb-1">Customer Name</label>
                  <input 
                    type="text"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Enter customer name"
                  />
               </div>
               
               <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {selectedItems.length === 0 ? (
                      <div className="text-center text-slate-400 mt-10">
                          <FileText size={48} className="mx-auto mb-2 opacity-20" />
                          <p>No items added yet</p>
                      </div>
                  ) : (
                      selectedItems.map(item => (
                          <div key={item.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                             <div className="flex-1">
                                <p className="font-medium text-sm text-slate-800 truncate">{item.name}</p>
                                <p className="text-xs text-slate-500">${item.price.toFixed(2)} / unit</p>
                             </div>
                             <div className="flex items-center space-x-2">
                                <input 
                                  type="number" 
                                  className="w-16 p-1 text-center border rounded" 
                                  value={item.quantitySold}
                                  onChange={e => updateQuantity(item.id, parseInt(e.target.value))}
                                />
                                <button onClick={() => updateQuantity(item.id, 0)} className="text-red-400 hover:text-red-600">
                                    <Trash size={16} />
                                </button>
                             </div>
                          </div>
                      ))
                  )}
               </div>

               <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-xl">
                  <div className="flex justify-between items-center mb-4">
                      <span className="text-slate-600">Total</span>
                      <span className="text-2xl font-bold text-slate-800">${calculateTotal(selectedItems).toFixed(2)}</span>
                  </div>
                  <button 
                    disabled={!customerName || selectedItems.length === 0}
                    onClick={handleFinalize}
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    <Check size={20} />
                    <span>Generate Invoice</span>
                  </button>
               </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Invoice List View */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-800">Invoices</h2>
              <p className="text-slate-500">History of sales and transactions</p>
            </div>
            <button 
              onClick={() => setIsCreating(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center space-x-2 transition-colors shadow-lg shadow-blue-200"
            >
              <Plus size={20} />
              <span>Create Invoice</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-semibold text-slate-600">Invoice ID</th>
                  <th className="p-4 font-semibold text-slate-600">Date</th>
                  <th className="p-4 font-semibold text-slate-600">Customer</th>
                  <th className="p-4 font-semibold text-slate-600 text-right">Items</th>
                  <th className="p-4 font-semibold text-slate-600 text-right">Total</th>
                  <th className="p-4 font-semibold text-slate-600 text-center">Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400">No invoices yet.</td></tr>
                ) : (
                  invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 text-sm font-mono text-slate-600">#{inv.id}</td>
                      <td className="p-4 text-sm text-slate-600">{new Date(inv.date).toLocaleDateString()}</td>
                      <td className="p-4 font-medium text-slate-800">{inv.customerName}</td>
                      <td className="p-4 text-sm text-slate-600 text-right">{inv.items.length}</td>
                      <td className="p-4 text-sm font-bold text-slate-800 text-right">${inv.totalAmount.toFixed(2)}</td>
                      <td className="p-4 text-center">
                        <button 
                            onClick={() => generateInvoicePDF(inv)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg flex items-center justify-center space-x-1 mx-auto"
                        >
                            <Printer size={16} />
                            <span className="text-xs">PDF</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};