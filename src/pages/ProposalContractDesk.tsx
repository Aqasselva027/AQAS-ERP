import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CommercialProposal } from '../types';
import {
  FileSpreadsheet,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  Eye,
  FileCheck,
  Send,
  Building2,
  ReceiptText,
  IndianRupee,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';

export const ProposalContractDesk: React.FC = () => {
  const { token, user } = useAuth();
  const [proposals, setProposals] = useState<CommercialProposal[]>([]);
  const [stats, setStats] = useState({ totalValue: 0, count: 0, wonCount: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedProposal, setSelectedProposal] = useState<CommercialProposal | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Proposal Form
  const [formData, setFormData] = useState({
    clientName: 'Apollo Speciality Hospitals',
    contactPerson: 'Dr. R. Natarajan',
    email: 'admin@apollo.org',
    phone: '+91 98421 99882',
    city: 'Madurai',
    packageTier: 'GOLD_COMPREHENSIVE_AMC' as 'STANDARD_QA' | 'SILVER_ELORA_CARE' | 'GOLD_COMPREHENSIVE_AMC',
    equipmentItems: [
      { description: 'Annual Periodic QA Testing (CT Scanner)', modality: 'CT_SCAN', qty: 1, unitRate: 35000, total: 35000 },
      { description: 'AERB eLORA License Renewal & RSO Approval', modality: 'REGULATORY', qty: 1, unitRate: 15000, total: 15000 },
      { description: 'Lead Apron & Thyroid Collar Fluoroscopic Testing (6 pcs)', modality: 'PRPE', qty: 6, unitRate: 500, total: 3000 }
    ],
    paymentTerms: '50% advance on confirmation, 50% upon delivery of AERB QA Certificates.'
  });

  const fetchProposals = async () => {
    try {
      const res = await fetch('/api/proposals', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProposals(data.items || []);
        setStats(data.stats || { totalValue: 0, count: 0, wonCount: 0 });
        if (data.items?.length > 0 && !selectedProposal) {
          setSelectedProposal(data.items[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, [token]);

  const handleUpdateStatus = async (id: string, newStatus: 'DRAFT' | 'SENT_TO_CLIENT' | 'ACCEPTED' | 'REJECTED') => {
    try {
      const res = await fetch(`/api/proposals/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchProposals();
        if (selectedProposal?.id === id) {
          setSelectedProposal({ ...selectedProposal, status: newStatus });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    const subtotal = formData.equipmentItems.reduce((sum, it) => sum + it.total, 0);
    const gstAmount = Math.round(subtotal * 0.18);
    const grandTotal = subtotal + gstAmount;

    try {
      const res = await fetch('/api/proposals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          subtotal,
          gstRatePct: 18,
          gstAmount,
          grandTotal,
          status: 'SENT_TO_CLIENT',
          validUntil: '2026-04-15',
          bankDetails: {
            bankName: 'Canara Bank',
            accountNo: '120001849201',
            ifscCode: 'CNRB0001284',
            branch: 'Anna Nagar Branch, Madurai'
          }
        })
      });
      if (res.ok) {
        setShowCreateModal(false);
        fetchProposals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProposals = proposals.filter((p) => {
    const matchSearch =
      p.proposalNo.toLowerCase().includes(search.toLowerCase()) ||
      p.clientName.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div id="proposal-contract-desk" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                Phase 6 • Commercials & Contracts
              </span>
              <span className="text-xs text-gray-500 font-medium">B2B Healthcare Billing & Statutory Quotations</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-1.5 flex items-center gap-2.5">
              <FileSpreadsheet className="w-7 h-7 text-teal-700" />
              Commercial Proposals & AMC/CMC Contract Desk
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-3xl">
              Pro-forma quotation generation, diagnostic equipment testing packages, automated 18% GST computation, and client contract lifecycle management.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            New Pro-Forma Proposal
          </button>
        </div>

        {/* Commercial KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Total Contract Pipeline Value</p>
            <p className="text-2xl font-black text-teal-900 mt-1">{formatINR(stats.totalValue)}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Proposals in Circulation</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{stats.count} Proposals</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Contracts Won / Active</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-emerald-700">{stats.wonCount}</span>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                {stats.count > 0 ? Math.round((stats.wonCount / stats.count) * 100) : 0}% Win Rate
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout: List and Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Proposals List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search proposal #, client, city..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-xl outline-hidden focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-700 outline-hidden"
              >
                <option value="ALL">All Status</option>
                <option value="DRAFT">Draft</option>
                <option value="SENT_TO_CLIENT">Sent</option>
                <option value="ACCEPTED">Accepted / Won</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="space-y-2.5">
              {filteredProposals.map((p) => {
                const isSelected = selectedProposal?.id === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProposal(p)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-teal-50/50 border-teal-400 shadow-xs'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-teal-800">{p.proposalNo}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.status === 'ACCEPTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.status === 'SENT_TO_CLIENT'
                            ? 'bg-blue-100 text-blue-800'
                            : p.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {p.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-gray-900 mt-1.5">{p.clientName}</h3>
                    <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-2">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-gray-400" />{p.city}</span>
                      <span>•</span>
                      <span className="font-medium text-teal-700">{p.packageTier.replace(/_/g, ' ')}</span>
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 text-xs">
                      <span className="text-[11px] text-gray-400">Valid: {p.validUntil}</span>
                      <span className="font-bold text-gray-900">{formatINR(p.grandTotal)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Pro-Forma Invoice Viewer (7 cols) */}
        <div className="lg:col-span-7">
          {selectedProposal ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
              
              {/* Top Action Bar */}
              <div className="flex items-center justify-between pb-5 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-teal-800">{selectedProposal.proposalNo}</span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      selectedProposal.status === 'ACCEPTED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedProposal.status === 'SENT_TO_CLIENT'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {selectedProposal.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {selectedProposal.status !== 'ACCEPTED' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedProposal.id, 'ACCEPTED')}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Accepted (Won)
                    </button>
                  )}
                  <button
                    onClick={() => window.print()}
                    className="p-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                    title="Print Pro-Forma Document"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Printable Pro-Forma Document Header */}
              <div className="mt-6 p-6 border border-gray-200 rounded-xl bg-slate-50/40">
                <div className="flex justify-between items-start pb-6 border-b border-gray-200">
                  <div>
                    <h2 className="text-base font-black text-gray-900 uppercase tracking-wide">
                      Advanced QA Services (OPC) Pvt Ltd
                    </h2>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      AERB Authorized Medical Physics & Diagnostic QA Firm
                    </p>
                    <p className="text-[10px] text-gray-500">GSTIN: 33AAICA9081B1Z6 • Madurai, Tamil Nadu</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-teal-800 block">PRO-FORMA INVOICE / QUOTATION</span>
                    <span className="text-[11px] font-mono text-gray-600 block">{selectedProposal.proposalNo}</span>
                    <span className="text-[10px] text-gray-400 block">Date: {selectedProposal.date}</span>
                  </div>
                </div>

                {/* Client Details */}
                <div className="grid grid-cols-2 gap-4 py-4 border-b border-gray-200 text-xs">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Billed To / Facility</p>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedProposal.clientName}</p>
                    <p className="text-gray-600">{selectedProposal.contactPerson}</p>
                    <p className="text-gray-500 text-[11px]">{selectedProposal.email} • {selectedProposal.phone}</p>
                    <p className="text-gray-500 text-[11px]">{selectedProposal.city}, Tamil Nadu</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Package Tier</p>
                    <p className="font-bold text-teal-800 mt-0.5">{selectedProposal.packageTier.replace(/_/g, ' ')}</p>
                    <p className="text-gray-500 text-[11px] mt-1">Valid Until: {selectedProposal.validUntil}</p>
                  </div>
                </div>

                {/* Equipment / Scope Items Table */}
                <div className="mt-4 overflow-x-auto border border-gray-200 rounded-lg bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold">
                      <tr>
                        <th className="p-2.5">Scope / Item Description</th>
                        <th className="p-2.5">Modality</th>
                        <th className="p-2.5 text-center">Qty</th>
                        <th className="p-2.5 text-right">Unit Rate</th>
                        <th className="p-2.5 text-right">Amount (INR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedProposal.equipmentItems.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-medium text-gray-800">{item.description}</td>
                          <td className="p-2.5 text-[11px] text-gray-500">{item.modality}</td>
                          <td className="p-2.5 text-center text-gray-600">{item.qty}</td>
                          <td className="p-2.5 text-right text-gray-600">{formatINR(item.unitRate)}</td>
                          <td className="p-2.5 text-right font-semibold text-gray-900">{formatINR(item.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Subtotal & GST Calculations */}
                <div className="mt-4 pt-3 border-t border-gray-200 flex justify-end">
                  <div className="w-64 space-y-1.5 text-xs">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-medium text-gray-800">{formatINR(selectedProposal.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>CGST (9%)</span>
                      <span className="font-medium text-gray-800">{formatINR(selectedProposal.gstAmount / 2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>SGST (9%)</span>
                      <span className="font-medium text-gray-800">{formatINR(selectedProposal.gstAmount / 2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-300">
                      <span>Grand Total (INR)</span>
                      <span className="text-teal-900">{formatINR(selectedProposal.grandTotal)}</span>
                    </div>
                  </div>
                </div>

                {/* Payment terms and bank details */}
                <div className="mt-6 pt-4 border-t border-gray-200 text-[11px] text-gray-500 space-y-2">
                  <div>
                    <p className="font-bold text-gray-700">Commercial Terms & Conditions:</p>
                    <p className="mt-0.5">{selectedProposal.paymentTerms}</p>
                  </div>

                  {selectedProposal.bankDetails && (
                    <div className="p-3 bg-white border border-gray-200 rounded-lg text-gray-700">
                      <p className="font-bold text-teal-900">Direct Electronic Settlement (NEFT / RTGS):</p>
                      <p className="mt-0.5">
                        Bank: {selectedProposal.bankDetails.bankName} • A/C No: {selectedProposal.bankDetails.accountNo} • IFSC: {selectedProposal.bankDetails.ifscCode} • Branch: {selectedProposal.bankDetails.branch}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-200 rounded-2xl">
              Select a commercial proposal on the left to preview pro-forma invoice.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create New Proposal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-xl w-full shadow-xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">Generate Commercial Pro-Forma Proposal</h3>
            <p className="text-xs text-gray-500 mb-4">Create binding quote with automatic 18% GST calculation.</p>

            <form onSubmit={handleCreateProposal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Healthcare Institution</label>
                <input
                  type="text"
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Client Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Package Tier</label>
                  <select
                    value={formData.packageTier}
                    onChange={(e) => setFormData({ ...formData, packageTier: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="STANDARD_QA">Standard Periodic QA</option>
                    <option value="SILVER_ELORA_CARE">Silver eLORA Care</option>
                    <option value="GOLD_COMPREHENSIVE_AMC">Gold Comprehensive AMC</option>
                  </select>
                </div>
              </div>

              {/* Line Items */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Scope Items & Rates</label>
                <div className="space-y-2">
                  {formData.equipmentItems.map((item, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...formData.equipmentItems];
                          updated[idx].description = e.target.value;
                          setFormData({ ...formData, equipmentItems: updated });
                        }}
                        className="flex-1 px-2.5 py-1 text-xs border border-gray-300 rounded-lg"
                        placeholder="Service item..."
                      />
                      <input
                        type="number"
                        value={item.unitRate}
                        onChange={(e) => {
                          const updated = [...formData.equipmentItems];
                          const rate = parseFloat(e.target.value) || 0;
                          updated[idx].unitRate = rate;
                          updated[idx].total = rate * updated[idx].qty;
                          setFormData({ ...formData, equipmentItems: updated });
                        }}
                        className="w-28 px-2.5 py-1 text-xs border border-gray-300 rounded-lg"
                        placeholder="Rate (INR)"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-800 text-white text-xs font-semibold rounded-xl hover:bg-teal-900"
                >
                  Create Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
