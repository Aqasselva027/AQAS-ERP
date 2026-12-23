import React, { useState, useEffect } from 'react';
import {
  Coins,
  Receipt,
  FileSpreadsheet,
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
  Building,
  Printer,
  ChevronRight,
  Sparkles,
  Percent,
  Truck,
  IndianRupee,
  Briefcase
} from 'lucide-react';
import { RegulatoryTariffItem, CommercialTariffEstimate } from '../types';

export default function RegulatoryTariffEngine() {
  const [tariffs, setTariffs] = useState<RegulatoryTariffItem[]>([]);
  const [estimates, setEstimates] = useState<CommercialTariffEstimate[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeEstimate, setActiveEstimate] = useState<CommercialTariffEstimate | null>(null);

  // Commercial Estimate Builder State
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [hospitalName, setHospitalName] = useState('');
  const [state, setState] = useState<'TAMIL_NADU' | 'KERALA' | 'KARNATAKA' | 'ANDHRA_PRADESH' | 'TELANGANA' | 'PUDUCHERRY'>('TAMIL_NADU');
  const [distanceKm, setDistanceKm] = useState<number>(65);
  const [selectedTariffIds, setSelectedTariffIds] = useState<string[]>([]);
  const [discountPercent, setDiscountPercent] = useState<number>(10);

  const fetchTariffsAndEstimates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [tRes, eRes] = await Promise.all([
        fetch('/api/regulatory-tariffs/items', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/regulatory-tariffs/estimates', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (tRes.ok) {
        const tData = await tRes.json();
        setTariffs(tData.items || []);
      }
      if (eRes.ok) {
        const eData = await eRes.json();
        setEstimates(eData.items || []);
        if (eData.items?.length > 0 && !activeEstimate) {
          setActiveEstimate(eData.items[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load tariffs and estimates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTariffsAndEstimates();
  }, []);

  const toggleSelectTariff = (id: string) => {
    if (selectedTariffIds.includes(id)) {
      setSelectedTariffIds(selectedTariffIds.filter(item => item !== id));
    } else {
      setSelectedTariffIds([...selectedTariffIds, id]);
    }
  };

  // Live builder math
  const selectedTariffItems = tariffs.filter(t => selectedTariffIds.includes(t.id));
  const subtotal = selectedTariffItems.reduce((acc, t) => acc + t.baseRateInr, 0);
  const distanceSurcharge = distanceKm > 50 ? Math.round((distanceKm - 50) * 12) : 0;
  const discountAmount = Math.round(subtotal * (discountPercent / 100));
  const netTaxable = (subtotal - discountAmount) + distanceSurcharge;
  const gstAmount = Math.round(netTaxable * 0.18);
  const grandTotal = netTaxable + gstAmount;

  const handleCreateEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTariffIds.length === 0) {
      alert('Please select at least one tariff service item.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/regulatory-tariffs/estimates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          clientHospital: hospitalName,
          state,
          distanceKmFromHQ: distanceKm,
          selectedTariffIds,
          volumeDiscountPercent: discountPercent
        })
      });

      if (res.ok) {
        const data = await res.json();
        setIsBuilderOpen(false);
        setSelectedTariffIds([]);
        fetchTariffsAndEstimates();
        setActiveEstimate(data.item);
      }
    } catch (err) {
      console.error('Error generating commercial estimate:', err);
    }
  };

  const filteredEstimates = estimates.filter(est => {
    return (
      est.clientHospital.toLowerCase().includes(search.toLowerCase()) ||
      est.estimateNumber.toLowerCase().includes(search.toLowerCase()) ||
      est.state.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white p-6 rounded-xl shadow-md border border-amber-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Phase 11 Commercial Engineering
              </span>
              <span className="text-xs text-slate-400">SAC 998346 & Multi-State Tariff Matrix</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
              <Coins className="w-8 h-8 text-amber-400" />
              Multi-State Regulatory Tariff & Commercial Billing Engine
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Automated rate card calculation and formal commercial proposals for diagnostic radiology QA, eLORA licensing, shielding surveys, and multi-slice CT/Cath Lab testing across Tamil Nadu, Kerala, Karnataka, Andhra Pradesh, Telangana, and Puducherry.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsBuilderOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Build Commercial Proposal
            </button>
            <button
              onClick={fetchTariffsAndEstimates}
              className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
              title="Refresh tariffs"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Standard Modality Rate Cards Carousel */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-amber-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Standard Diagnostic Modality QA & Regulatory Rate Cards (2026-27)
            </h2>
          </div>
          <span className="text-xs bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded font-medium border border-amber-100">
            GST 18% Applicable (SAC 998346)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {tariffs.map((t) => (
            <div
              key={t.id}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-amber-50/30 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 mb-1">
                  <span>{t.tariffCode}</span>
                  <span className="bg-slate-200/80 px-1.5 py-0.5 rounded text-[10px]">{t.deliveryTurnaroundDays}d turnaround</span>
                </div>
                <h3 className="font-semibold text-slate-900 text-xs">{t.modalityOrScope}</h3>
                <p className="text-[11px] text-slate-600 mt-1 line-clamp-2" title={t.description}>
                  {t.description}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between">
                <span className="text-[10px] text-slate-600">Standard Base Fee:</span>
                <span className="text-sm font-bold text-slate-900">₹{t.baseRateInr.toLocaleString('en-IN')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid: Estimates Table and Selected Pro-Forma Invoice Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Estimates List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="relative w-full max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
              <input
                type="text"
                placeholder="Search hospital, estimate #, state..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <span className="text-xs text-slate-600 font-medium">
              {filteredEstimates.length} Commercial Proposals
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px]">
                  <tr>
                    <th className="py-3 px-3.5">Proposal Ref & Client</th>
                    <th className="py-3 px-3">Region & Distance</th>
                    <th className="py-3 px-3 text-center">Items</th>
                    <th className="py-3 px-3 text-right">Grand Total (Inc GST)</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-600">
                        Loading commercial estimates...
                      </td>
                    </tr>
                  ) : filteredEstimates.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-600">
                        No commercial proposals found.
                      </td>
                    </tr>
                  ) : (
                    filteredEstimates.map((item) => {
                      const isSelected = activeEstimate?.id === item.id;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setActiveEstimate(item)}
                          className={`cursor-pointer hover:bg-amber-50/40 transition-colors ${
                            isSelected ? 'bg-amber-50/80' : ''
                          }`}
                        >
                          <td className="py-3 px-3.5">
                            <span className="font-semibold text-slate-900 block truncate max-w-[180px]" title={item.clientHospital}>
                              {item.clientHospital}
                            </span>
                            <span className="text-slate-600 font-mono text-[10px] block">{item.estimateNumber}</span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-medium text-slate-800 block">{item.state.replace('_', ' ')}</span>
                            <span className="text-[10px] text-slate-600">{item.distanceKmFromHQ} km from HQ</span>
                          </td>
                          <td className="py-3 px-3 text-center font-bold text-slate-800">
                            {item.items.length}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-amber-800">
                            ₹{item.grandTotalInr.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveEstimate(item);
                              }}
                              className="text-amber-700 hover:text-amber-900 text-xs font-medium inline-flex items-center gap-1"
                            >
                              Quote
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Pro-Forma Invoice & Formal Proposal Preview */}
        <div className="lg:col-span-5">
          {activeEstimate ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4 sticky top-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-amber-600" />
                  <h3 className="text-sm font-bold text-slate-800">Commercial Pro-Forma Invoice</h3>
                </div>
                <button
                  onClick={() => window.print()}
                  className="p-1.5 text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded"
                  title="Print Quotation"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>

              {/* Letterhead Header */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900">Advanced QA Services (OPC) Pvt Ltd</h4>
                    <span className="text-[10px] text-slate-600 block">Madurai Central HQ, Tamil Nadu | GSTIN: 33AABCA0000Z1ZX</span>
                  </div>
                  <span className="font-mono font-bold text-amber-800 text-[11px]">{activeEstimate.estimateNumber}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-[11px]">
                  <span>Date: <strong>{activeEstimate.createdDate}</strong></span>
                  <span>Valid Until: <strong>{activeEstimate.validUntilDate}</strong></span>
                </div>
              </div>

              {/* Client Info */}
              <div className="bg-white p-2.5 rounded border border-slate-200 text-xs">
                <span className="text-[10px] text-slate-600 block">Bill To Institution:</span>
                <span className="font-bold text-slate-900 text-sm block">{activeEstimate.clientHospital}</span>
                <span className="text-slate-600 text-[11px]">State of Supply: {activeEstimate.state.replace('_', ' ')}</span>
              </div>

              {/* Items Table */}
              <div className="space-y-1.5 text-xs">
                <span className="font-semibold text-slate-700 text-[11px] block">Scheduled Scope of Services</span>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-1.5 px-2">Service Scope</th>
                        <th className="py-1.5 px-2 text-center">Qty</th>
                        <th className="py-1.5 px-2 text-right">Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeEstimate.items.map((it, idx) => (
                        <tr key={idx}>
                          <td className="py-1.5 px-2 text-slate-800">{it.description}</td>
                          <td className="py-1.5 px-2 text-center text-slate-600">{it.qty}</td>
                          <td className="py-1.5 px-2 text-right font-medium text-slate-900">
                            {it.totalInr.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Price Calculation Breakdown */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Subtotal:</span>
                  <span className="font-mono">₹{activeEstimate.subtotalInr.toLocaleString('en-IN')}</span>
                </div>
                {activeEstimate.volumeDiscountPercent > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Multi-Modality Volume Discount ({activeEstimate.volumeDiscountPercent}%):</span>
                    <span className="font-mono">- ₹{activeEstimate.volumeDiscountAmountInr.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {activeEstimate.distanceSurchargeInr > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Regional Transit Surcharge ({activeEstimate.distanceKmFromHQ} km):</span>
                    <span className="font-mono">+ ₹{activeEstimate.distanceSurchargeInr.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-700 pt-1 border-t border-slate-200 font-semibold">
                  <span>Net Taxable Value (SAC 998346):</span>
                  <span className="font-mono">₹{activeEstimate.netTaxableInr.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18% - IGST / CGST+SGST):</span>
                  <span className="font-mono">₹{activeEstimate.gstAmountInr.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-amber-900 font-extrabold text-sm pt-2 border-t border-amber-200">
                  <span>Grand Total (INR):</span>
                  <span className="font-mono">₹{activeEstimate.grandTotalInr.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-600 flex justify-between">
                <span>Authorized Signatory: Dr. R. Vel</span>
                <span className="text-emerald-700 font-semibold">Official AQAS Quote</span>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-600 text-xs">
              Select a commercial proposal to preview the Pro-Forma Invoice.
            </div>
          )}
        </div>
      </div>

      {/* Commercial Proposal Builder Modal */}
      {isBuilderOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-600" />
                Build Custom Regulatory Commercial Proposal
              </h2>
              <button
                onClick={() => setIsBuilderOpen(false)}
                className="text-slate-600 hover:text-slate-800 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEstimate} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Client Hospital / Institution</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Manipal Hospital, Bengaluru"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Supply State / UT</label>
                  <select
                    value={state}
                    onChange={(e: any) => setState(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="TAMIL_NADU">Tamil Nadu</option>
                    <option value="KERALA">Kerala</option>
                    <option value="KARNATAKA">Karnataka</option>
                    <option value="ANDHRA_PRADESH">Andhra Pradesh</option>
                    <option value="TELANGANA">Telangana</option>
                    <option value="PUDUCHERRY">Puducherry (UT)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Distance from HQ: {distanceKm} km</span>
                    <span className="text-amber-700 font-bold">
                      {distanceKm > 50 ? `+₹${(distanceKm - 50) * 12} Surcharge` : 'Zero Surcharge'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="500"
                    step="10"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <span>Multi-Modality Volume Discount: {discountPercent}%</span>
                    <span className="text-emerald-700 font-bold">-₹{discountAmount}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    step="5"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                  />
                </div>
              </div>

              {/* Select Tariffs */}
              <div>
                <label className="block font-medium text-slate-700 mb-1.5">
                  Select Required Modalities & Regulatory Services ({selectedTariffIds.length} chosen)
                </label>
                <div className="max-h-48 overflow-y-auto space-y-1.5 border border-slate-200 p-2 rounded-lg bg-slate-50">
                  {tariffs.map((t) => {
                    const isChecked = selectedTariffIds.includes(t.id);
                    return (
                      <div
                        key={t.id}
                        onClick={() => toggleSelectTariff(t.id)}
                        className={`p-2 rounded border cursor-pointer flex items-center justify-between transition-colors ${
                          isChecked ? 'bg-amber-100/70 border-amber-400' : 'bg-white border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="rounded text-amber-600 focus:ring-amber-500"
                          />
                          <div>
                            <span className="font-semibold text-slate-900 block">{t.modalityOrScope}</span>
                            <span className="text-[10px] text-slate-600">{t.tariffCode}</span>
                          </div>
                        </div>
                        <span className="font-bold text-slate-900">₹{t.baseRateInr.toLocaleString('en-IN')}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Total Calculation Preview */}
              <div className="bg-amber-50/80 p-3 rounded-lg border border-amber-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-amber-900 font-medium block">Estimated Grand Total (Inc 18% GST):</span>
                  <span className="text-lg font-bold text-amber-950 font-mono">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
                <span className="text-xs text-amber-800 font-semibold bg-white/80 px-2.5 py-1 rounded border border-amber-200">
                  Taxable: ₹{netTaxable.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsBuilderOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg shadow-sm"
                >
                  Generate Official Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
