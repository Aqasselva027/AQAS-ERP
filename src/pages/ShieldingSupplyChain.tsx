import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldingInventoryItem, ShieldingPurchaseOrder } from '../types';
import {
  Shield,
  Package,
  Layers,
  FileSpreadsheet,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Search,
  Filter,
  IndianRupee,
  Building2,
  Truck,
  Eye,
  X,
  Radio,
  FileText
} from 'lucide-react';

export const ShieldingSupplyChain: React.FC = () => {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'inventory' | 'po'>('inventory');
  const [inventory, setInventory] = useState<ShieldingInventoryItem[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<ShieldingPurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Modals
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isPoModalOpen, setIsPoModalOpen] = useState(false);
  const [adjustingItem, setAdjustingItem] = useState<ShieldingInventoryItem | null>(null);
  const [adjustmentQty, setAdjustmentQty] = useState(5);
  const [adjustmentReason, setAdjustmentReason] = useState('Stock Receipt from Vendor');

  // Item Form
  const [itemForm, setItemForm] = useState({
    itemName: '',
    category: 'LEAD_GLASS' as any,
    specification: '2.0 mm Pb eq at 100 kVp, BARC test report certified',
    pbEquivalenceMm: 2.0,
    currentStock: 10,
    minReorderLevel: 4,
    unit: 'PIECES' as any,
    unitRateInr: 32000,
    primarySupplier: 'Corning Med-Glass India Pvt Ltd',
    warehouseLocation: 'MADURAI_CENTRAL' as any
  });

  // PO Form
  const [poForm, setPoForm] = useState({
    vendorName: 'Corning Med-Glass India Pvt Ltd',
    destinationWarehouse: 'Madurai Central Warehouse',
    itemName: 'Radiation Shielding Lead Glass Window (2.0 mm Pb)',
    qty: 5,
    unitPrice: 38500,
    gstPct: 18
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, poRes] = await Promise.all([
        fetch('/api/shielding-supply/inventory', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/shielding-supply/purchase-orders', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (invRes.ok) {
        const inv = await invRes.json();
        setInventory(inv.items || []);
      }
      if (poRes.ok) {
        const po = await poRes.json();
        setPurchaseOrders(po.items || []);
      }
    } catch (err) {
      console.error('Failed to load shielding inventory', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/shielding-supply/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(itemForm)
      });
      if (res.ok) {
        setIsItemModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error('Error registering inventory item', err);
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem) return;
    try {
      const res = await fetch(`/api/shielding-supply/inventory/${adjustingItem.id}/stock`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          adjustment: adjustmentQty,
          reason: adjustmentReason
        })
      });
      if (res.ok) {
        setAdjustingItem(null);
        fetchData();
      }
    } catch (err) {
      console.error('Error adjusting stock', err);
    }
  };

  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const subTotal = Math.round(poForm.qty * poForm.unitPrice * (1 + poForm.gstPct / 100));
      const items = [
        {
          itemId: 'ITEM-TEMP',
          itemName: poForm.itemName,
          qty: poForm.qty,
          unitPrice: poForm.unitPrice,
          gstPct: poForm.gstPct,
          subTotal
        }
      ];

      const res = await fetch('/api/shielding-supply/purchase-orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          vendorName: poForm.vendorName,
          destinationWarehouse: poForm.destinationWarehouse,
          items
        })
      });

      if (res.ok) {
        setIsPoModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error('Error creating purchase order', err);
    }
  };

  const filteredInventory = inventory.filter(it => {
    const matchesCategory = selectedCategory === 'ALL' || it.category === selectedCategory;
    const matchesSearch =
      it.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      it.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      it.primarySupplier.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const totalValuation = inventory.reduce((acc, curr) => acc + (curr.currentStock * curr.unitRateInr), 0);
  const lowStockCount = inventory.filter(it => it.status === 'LOW_STOCK' || it.status === 'OUT_OF_STOCK').length;

  return (
    <div id="shielding-supply-chain-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 shrink-0">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Radiation Shielding & PRPE Supply Chain</h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                BARC & AERB Certified Materials
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              High-density lead glass observation windows, pure lead sheets, articulated table lead curtains, PRPE lead aprons, and collimator replacement spares.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'inventory' ? (
            <button
              id="add-shield-sku-btn"
              onClick={() => setIsItemModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Register Shielding SKU</span>
            </button>
          ) : (
            <button
              id="generate-po-btn"
              onClick={() => setIsPoModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Issue Vendor PO</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Stock Value</span>
            <IndianRupee className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-700">
            ₹{totalValuation.toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Across 4 South Indian depots
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Shielding SKUs</span>
            <Layers className="w-5 h-5 text-teal-700" />
          </div>
          <div className="text-3xl font-black text-gray-900">
            {inventory.length}
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Glass, Sheet, Curtains & PRPE
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Low Stock Warnings</span>
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-black text-amber-600">
            {lowStockCount}
          </div>
          <p className="text-xs text-amber-700 font-medium mt-1">
            Below reorder threshold
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active POs</span>
            <Truck className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-3xl font-black text-indigo-700">
            {purchaseOrders.length}
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Approved for shipment
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-gray-200 mb-6 gap-6">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'inventory'
              ? 'border-teal-800 text-teal-900'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Shielding Materials Inventory ({inventory.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('po')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'po'
              ? 'border-teal-800 text-teal-900'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Purchase Orders & Procurement ({purchaseOrders.length})</span>
        </button>
      </div>

      {/* Tab 1: Inventory */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {[
                { id: 'ALL', label: 'All Shielding' },
                { id: 'LEAD_GLASS', label: 'Lead Glass' },
                { id: 'LEAD_SHEET', label: 'Lead Sheet' },
                { id: 'LEAD_RUBBER_CURTAIN', label: 'Cath Curtains' },
                { id: 'PRPE_APRON_GEAR', label: 'PRPE Aprons' },
                { id: 'COLLIMATOR_SPARES', label: 'Collimator Spares' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-teal-800 text-white shadow-xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search SKU, item or vendor..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-teal-700 focus:border-teal-700 outline-hidden"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-800 border-t-transparent mb-3" />
              <p className="text-sm font-medium text-gray-600">Retrieving radiation shielding stock...</p>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
                  <thead className="bg-gray-50 font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4">SKU & Item Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Pb Equivalence</th>
                      <th className="py-3 px-4">Stock On Hand</th>
                      <th className="py-3 px-4">Unit Rate</th>
                      <th className="py-3 px-4">Warehouse Depot</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredInventory.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-teal-800 text-[11px]">{item.sku}</div>
                          <div className="font-bold text-gray-900 text-xs mt-0.5">{item.itemName}</div>
                          <div className="text-[10px] text-gray-500 max-w-sm truncate">{item.specification}</div>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-gray-700">
                          {item.category.replace(/_/g, ' ')}
                        </td>
                        <td className="py-3.5 px-4">
                          {item.pbEquivalenceMm > 0 ? (
                            <span className="font-bold font-mono text-teal-900 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                              {item.pbEquivalenceMm.toFixed(1)} mm Pb
                            </span>
                          ) : (
                            <span className="text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-black text-sm text-gray-900">
                            {item.currentStock} <span className="text-xs font-normal text-gray-500">{item.unit.toLowerCase()}</span>
                          </div>
                          <span className="text-[10px] text-gray-400">Min: {item.minReorderLevel}</span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-gray-800">
                          ₹{item.unitRateInr.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 text-gray-600 font-medium">
                          {item.warehouseLocation.replace(/_/g, ' ')}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full border inline-block ${
                              item.status === 'IN_STOCK'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : item.status === 'LOW_STOCK'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                            }`}
                          >
                            {item.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => {
                              setAdjustingItem(item);
                              setAdjustmentQty(5);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-bold hover:bg-teal-100 cursor-pointer"
                          >
                            Adjust Stock
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Purchase Orders */}
      {activeTab === 'po' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Approved Vendor Purchase Orders (PO Desk)</h3>
            <p className="text-xs text-gray-500 mb-6">
              Track lead material procurement from accredited manufacturers with 18% GST calculation.
            </p>

            <div className="space-y-4">
              {purchaseOrders.map(po => (
                <div key={po.id} className="border border-gray-200 rounded-xl p-5 bg-gray-50/50 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
                    <div>
                      <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                        {po.poNumber}
                      </span>
                      <h4 className="text-base font-bold text-gray-900 mt-1">{po.vendorName}</h4>
                      <div className="text-xs text-gray-500">
                        Order Date: {po.orderDate} • Destination: {po.destinationWarehouse}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-black text-gray-900">
                        ₹{po.grandTotalInr.toLocaleString('en-IN')}
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                        {po.poStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3">
                    <div className="text-[11px] font-bold text-gray-600 uppercase mb-1">Order Line Items:</div>
                    <div className="space-y-1">
                      {po.items.map((it, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs text-gray-700 bg-white p-2 rounded-lg border border-gray-200">
                          <span>{it.itemName} (Qty: {it.qty})</span>
                          <span className="font-bold">₹{it.subTotal.toLocaleString('en-IN')} (incl. {it.gstPct}% GST)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {adjustingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Adjust Inventory Stock</h3>
              <button
                onClick={() => setAdjustingItem(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdjustStock} className="mt-4 space-y-3 text-xs">
              <div>
                <span className="text-gray-500 block font-medium">Item:</span>
                <span className="font-bold text-gray-900 text-sm">{adjustingItem.itemName}</span>
                <span className="text-[11px] text-gray-500 block">Current on hand: {adjustingItem.currentStock} {adjustingItem.unit.toLowerCase()}</span>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Adjustment Quantity (+ to add, - to issue)</label>
                <input
                  type="number"
                  required
                  value={adjustmentQty}
                  onChange={e => setAdjustmentQty(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Reason for Adjustment</label>
                <select
                  value={adjustmentReason}
                  onChange={e => setAdjustmentReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                >
                  <option value="Stock Receipt from Vendor PO">Stock Receipt from Vendor PO</option>
                  <option value="Issued for Hospital Room Shielding Project">Issued for Hospital Room Shielding Project</option>
                  <option value="Dispatched to Field Engineer Toolkit">Dispatched to Field Engineer Toolkit</option>
                  <option value="Physical Stock Audit Reconciliation">Physical Stock Audit Reconciliation</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setAdjustingItem(null)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Confirm Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register SKU Modal */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Register Shielding Material SKU</h3>
              <button
                onClick={() => setIsItemModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Item Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Radiation Shielding Lead Glass Window (2.0 mm Pb eq)"
                  value={itemForm.itemName}
                  onChange={e => setItemForm({ ...itemForm, itemName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category *</label>
                  <select
                    value={itemForm.category}
                    onChange={e => setItemForm({ ...itemForm, category: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  >
                    <option value="LEAD_GLASS">Lead Glass</option>
                    <option value="LEAD_SHEET">Lead Sheet Roll</option>
                    <option value="LEAD_RUBBER_CURTAIN">Lead Rubber Curtain</option>
                    <option value="PRPE_APRON_GEAR">PRPE Lead Apron Gear</option>
                    <option value="COLLIMATOR_SPARES">Collimator Spares</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Pb Equivalence (mm Pb)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={itemForm.pbEquivalenceMm}
                    onChange={e => setItemForm({ ...itemForm, pbEquivalenceMm: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Specification Details</label>
                <input
                  type="text"
                  value={itemForm.specification}
                  onChange={e => setItemForm({ ...itemForm, specification: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    value={itemForm.currentStock}
                    onChange={e => setItemForm({ ...itemForm, currentStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Reorder Level</label>
                  <input
                    type="number"
                    value={itemForm.minReorderLevel}
                    onChange={e => setItemForm({ ...itemForm, minReorderLevel: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Unit</label>
                  <select
                    value={itemForm.unit}
                    onChange={e => setItemForm({ ...itemForm, unit: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  >
                    <option value="PIECES">Pieces</option>
                    <option value="ROLLS">Rolls</option>
                    <option value="SHEETS">Sheets</option>
                    <option value="METERS">Meters</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Unit Rate (₹)</label>
                  <input
                    type="number"
                    value={itemForm.unitRateInr}
                    onChange={e => setItemForm({ ...itemForm, unitRateInr: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Depot Location</label>
                  <select
                    value={itemForm.warehouseLocation}
                    onChange={e => setItemForm({ ...itemForm, warehouseLocation: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  >
                    <option value="MADURAI_CENTRAL">Madurai Central HQ</option>
                    <option value="CHENNAI_DEPOT">Chennai Depot</option>
                    <option value="COIMBATORE_HUB">Coimbatore Hub</option>
                    <option value="KOCHI_BRANCH">Kochi Branch</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Primary Supplier</label>
                <input
                  type="text"
                  value={itemForm.primarySupplier}
                  onChange={e => setItemForm({ ...itemForm, primarySupplier: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Save Material SKU
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PO Modal */}
      {isPoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Generate Vendor Purchase Order (PO)</h3>
              <button
                onClick={() => setIsPoModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePo} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Supplier / Vendor Name *</label>
                <input
                  type="text"
                  required
                  value={poForm.vendorName}
                  onChange={e => setPoForm({ ...poForm, vendorName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Destination Warehouse</label>
                <input
                  type="text"
                  value={poForm.destinationWarehouse}
                  onChange={e => setPoForm({ ...poForm, destinationWarehouse: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Item Ordered</label>
                  <input
                    type="text"
                    required
                    value={poForm.itemName}
                    onChange={e => setPoForm({ ...poForm, itemName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Quantity</label>
                    <input
                      type="number"
                      value={poForm.qty}
                      onChange={e => setPoForm({ ...poForm, qty: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Unit Price (₹)</label>
                    <input
                      type="number"
                      value={poForm.unitPrice}
                      onChange={e => setPoForm({ ...poForm, unitPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">GST %</label>
                    <input
                      type="number"
                      value={poForm.gstPct}
                      onChange={e => setPoForm({ ...poForm, gstPct: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-xs font-bold text-teal-950">
                  <span>Grand Total (incl. GST):</span>
                  <span>₹{Math.round(poForm.qty * poForm.unitPrice * (1 + poForm.gstPct / 100)).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsPoModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Generate Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
