import React, { useMemo, useState } from 'react';
import { useInventory } from '../contexts/InventoryContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, Package, AlertTriangle, TrendingUp, Sparkles } from 'lucide-react';
import { GeminiService } from '../services/gemini';

export const Dashboard = () => {
  const { inventory, invoices, getLowStockItems } = useInventory();
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const stats = useMemo(() => {
    const totalValue = inventory.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const lowStock = getLowStockItems();
    const monthlyRevenue = invoices.reduce((acc, inv) => acc + inv.totalAmount, 0); // Simplified for demo
    
    // Data for charts
    const categoryData = inventory.reduce((acc: any, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.quantity;
      return acc;
    }, {});
    
    const pieData = Object.keys(categoryData).map(key => ({
      name: key,
      value: categoryData[key]
    }));

    return { totalValue, lowStock, monthlyRevenue, pieData };
  }, [inventory, invoices, getLowStockItems]);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  const handleGetAiInsights = async () => {
    setLoadingAi(true);
    const salesSummary = `Total Items: ${inventory.length}. Total Inventory Value: $${stats.totalValue}. Low Stock Items: ${stats.lowStock.length}. Revenue: $${stats.monthlyRevenue}. Top Category: ${stats.pieData.sort((a,b) => b.value - a.value)[0]?.name || 'None'}`;
    const insight = await GeminiService.analyzeSalesTrends(salesSummary);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  return (
    <div className="p-8 space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>
          <p className="text-slate-500">Welcome to your shop overview</p>
        </div>
        <button 
          onClick={handleGetAiInsights}
          disabled={loadingAi}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Sparkles size={18} />
          <span>{loadingAi ? "Analyzing..." : "Get AI Insights"}</span>
        </button>
      </header>

      {aiInsight && (
        <div className="bg-purple-50 border border-purple-100 p-6 rounded-xl animate-fade-in">
          <div className="flex items-start space-x-3">
             <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
               <Sparkles size={20} />
             </div>
             <div>
               <h3 className="font-semibold text-purple-900 mb-2">AI Strategic Insights</h3>
               <div className="text-purple-800 text-sm whitespace-pre-line leading-relaxed">
                 {aiInsight}
               </div>
             </div>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Stock Value</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-2">${stats.totalValue.toFixed(2)}</h3>
            </div>
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <DollarSign size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Low Stock Alerts</p>
              <h3 className="text-2xl font-bold text-red-600 mt-2">{stats.lowStock.length}</h3>
            </div>
            <div className="p-3 bg-red-50 text-red-600 rounded-lg">
              <AlertTriangle size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Products</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-2">{inventory.length}</h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Package size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Sales</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-2">${stats.monthlyRevenue.toFixed(2)}</h3>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
          <h3 className="font-semibold text-slate-800 mb-6">Inventory by Category</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {stats.pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Low Stock List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96 overflow-y-auto">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center space-x-2">
            <AlertTriangle size={18} className="text-red-500" />
            <span>Low Stock Warnings</span>
          </h3>
          <div className="space-y-4">
            {stats.lowStock.length === 0 ? (
              <p className="text-slate-400 text-sm text-center mt-10">All stock levels are healthy.</p>
            ) : (
              stats.lowStock.map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
                  <div>
                    <h4 className="font-medium text-slate-800">{item.name}</h4>
                    <p className="text-xs text-red-600">SKU: {item.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-red-700">{item.quantity}</p>
                    <p className="text-xs text-red-500">Min: {item.minStockLevel}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};