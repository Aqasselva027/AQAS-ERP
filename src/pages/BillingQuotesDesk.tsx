import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CommercialQuote, Invoice } from '../types';
import { 
  Receipt, 
  FileText, 
  Search, 
  Plus, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Printer, 
  Building2, 
  RefreshCw, 
  X, 
  CreditCard, 
  IndianRupee,
  Share2,
  Calendar
} from 'lucide-react';

export const BillingQuotesDesk: React.FC = () => {
  const { token, permissions, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'invoices' | 'quotes'>('invoices');

  // Invoices & Quotes state
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [quotes, setQuotes] = useState<CommercialQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [isNewQuoteModalOpen, setIsNewQuoteModalOpen] = useState(false);
  const [isNewInvoiceModalOpen, setIsNewInvoiceModalOpen] = useState(false);
  const [isRecordPaymentModalOpen, setIsRecordPaymentModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printDoc, setPrintDoc] = useState<{ type: 'INVOICE' | 'QUOTE'; data: any } | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Forms
  const [newQuoteData, setNewQuoteData] = useState({
    instituteName: '',
    city: '',
    contactPerson: '',
    contactPhone: '',
    items: [
      { description: 'AERB Diagnostic Radiology QA Testing & CJR Certification', qty: 1, unitPrice: 8500, taxRate: 18, amount: 8500 }
    ]
  });

  const [newInvoiceData, setNewInvoiceData] = useState({
    instituteName: '',
    city: '',
    gstin: '33AABCA0000Z1ZX',
    quoteNo: '',
    items: [
      { description: 'Diagnostic Radiology QA Testing & Calibration Job Record (CJR)', qty: 1, unitPrice: 8500, amount: 8500 }
    ]
  });

  const [paymentData, setPaymentData] = useState({
    paidAmount: 0,
    paymentMode: 'UPI / NEFT'
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [invRes, qRes] = await Promise.all([
        fetch('/api/invoices', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/quotes', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (invRes.ok) {
        const d = await invRes.json();
        setInvoices(d.items || []);
      }
      if (qRes.ok) {
        const d = await qRes.json();
        setQuotes(d.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newQuoteData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Commercial quote generated successfully!' });
        fetchData();
        setIsNewQuoteModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to create quote' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newInvoiceData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Tax invoice created successfully!' });
        fetchData();
        setIsNewInvoiceModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to create invoice' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/invoices/${selectedInvoice.id}/payment`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(paymentData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: `Payment recorded for ${selectedInvoice.invoiceNo}!` });
        fetchData();
        setIsRecordPaymentModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to record payment' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const getPaymentStatusBadge = (st: string) => {
    switch (st) {
      case 'PAID': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'PARTIALLY_PAID': return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'OVERDUE': return 'bg-rose-100 text-rose-800 border-rose-300';
      default: return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    if (search) {
      const q = search.toLowerCase();
      const m = inv.invoiceNo.toLowerCase().includes(q) ||
                inv.instituteName.toLowerCase().includes(q) ||
                inv.city.toLowerCase().includes(q);
      if (!m) return false;
    }
    if (statusFilter && inv.paymentStatus !== statusFilter) return false;
    return true;
  });

  const filteredQuotes = quotes.filter(qt => {
    if (search) {
      const q = search.toLowerCase();
      const m = qt.quoteNo.toLowerCase().includes(q) ||
                qt.instituteName.toLowerCase().includes(q) ||
                qt.contactPerson.toLowerCase().includes(q);
      if (!m) return false;
    }
    return true;
  });

  const totalInvoiceValue = invoices.reduce((acc, i) => acc + i.totalAmount, 0);
  const totalCollected = invoices.reduce((acc, i) => acc + (i.paidAmount || 0), 0);
  const totalPending = totalInvoiceValue - totalCollected;

  return (
    <div id="billing-quotes-desk-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-emerald-800 text-emerald-200 text-xs font-semibold border border-emerald-700">
                COMMERCIAL & ACCOUNTS DESK
              </span>
              <span className="text-xs text-emerald-300">GST 18% Compliance • South India</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Quotations & Tax Invoicing Desk</h1>
            <p className="text-xs text-emerald-200 mt-1 max-w-2xl">
              Advanced QA Services (OPC) Private Limited commercial proposals, proforma quotes, GST tax invoices, and real-time payment reconciliation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-800/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Billing Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {activeTab === 'invoices' ? (
              <button
                id="btn-create-invoice"
                onClick={() => setIsNewInvoiceModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 text-emerald-950 hover:bg-emerald-300 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Tax Invoice</span>
              </button>
            ) : (
              <button
                id="btn-create-quote"
                onClick={() => setIsNewQuoteModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 text-emerald-950 hover:bg-emerald-300 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Commercial Quote</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
          feedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {feedback.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Financial Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-gray-500">Invoiced Turnover</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1">₹{totalInvoiceValue.toLocaleString()}</div>
          <div className="text-[11px] text-teal-700 font-medium mt-0.5">{invoices.length} tax invoices</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-emerald-600">Collected Revenue</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">₹{totalCollected.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Bank / UPI realized</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-amber-600">Outstanding Due</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">₹{totalPending.toLocaleString()}</div>
          <div className="text-[11px] text-amber-600 font-medium mt-0.5">Pending collection</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-indigo-600">Active Proposals</div>
          <div className="text-2xl font-extrabold text-indigo-900 mt-1">{quotes.length}</div>
          <div className="text-[11px] text-indigo-600 font-medium mt-0.5">Quotations sent</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'invoices' ? 'bg-emerald-800 text-white shadow-xs' : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Tax Invoices ({invoices.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('quotes')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'quotes' ? 'bg-emerald-800 text-white shadow-xs' : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Commercial Quotations ({quotes.length})</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice / quote #, hospital name, or city..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />
        </div>

        {activeTab === 'invoices' && (
          <div className="text-xs">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800"
            >
              <option value="">All Payment Statuses</option>
              <option value="PAID">PAID</option>
              <option value="PARTIALLY_PAID">PARTIALLY PAID</option>
              <option value="PENDING">PENDING</option>
              <option value="OVERDUE">OVERDUE</option>
            </select>
          </div>
        )}
      </div>

      {/* Invoices List */}
      {activeTab === 'invoices' && (
        <div className="space-y-3">
          {filteredInvoices.map((inv) => (
            <div
              key={inv.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-emerald-400 hover:shadow-xs transition-all p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
                    {inv.invoiceNo}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getPaymentStatusBadge(inv.paymentStatus)}`}>
                    {inv.paymentStatus.replace(/_/g, ' ')}
                  </span>
                  {inv.quoteNo && (
                    <span className="text-[11px] text-gray-500 font-mono">
                      Ref: {inv.quoteNo}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-gray-900">
                  {inv.instituteName} <span className="text-xs font-normal text-gray-500">({inv.city})</span>
                </h3>

                <div className="text-xs text-gray-600">
                  {inv.items.map(it => `${it.description} (x${it.qty})`).join('; ')}
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap pt-1">
                  <span>Date: {inv.invoiceDate}</span>
                  <span>Due: {inv.dueDate}</span>
                  {inv.paymentMode && (
                    <span className="text-emerald-700 font-medium">
                      Mode: {inv.paymentMode} ({inv.paymentDate})
                    </span>
                  )}
                </div>
              </div>

              {/* Price & Action Section */}
              <div className="flex flex-col md:items-end gap-2 shrink-0">
                <div className="text-right">
                  <div className="text-lg font-extrabold text-gray-900">
                    ₹{inv.totalAmount.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Paid: <span className="font-bold text-emerald-700">₹{(inv.paidAmount || 0).toLocaleString()}</span>
                    {inv.totalAmount - (inv.paidAmount || 0) > 0 && (
                      <span className="text-amber-700 ml-1 font-bold">
                        (Due: ₹{(inv.totalAmount - (inv.paidAmount || 0)).toLocaleString()})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setPrintDoc({ type: 'INVOICE', data: inv });
                      setIsPrintModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Invoice</span>
                  </button>

                  {inv.paymentStatus !== 'PAID' && (
                    <button
                      onClick={() => {
                        setSelectedInvoice(inv);
                        setPaymentData({
                          paidAmount: inv.totalAmount - (inv.paidAmount || 0),
                          paymentMode: 'UPI / NEFT'
                        });
                        setIsRecordPaymentModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Record Payment</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quotations List */}
      {activeTab === 'quotes' && (
        <div className="space-y-3">
          {filteredQuotes.map((qt) => (
            <div
              key={qt.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-emerald-400 hover:shadow-xs transition-all p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">
                    {qt.quoteNo}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                    {qt.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900">
                  {qt.instituteName} <span className="text-xs font-normal text-gray-500">({qt.city})</span>
                </h3>

                <div className="text-xs text-gray-600">
                  {qt.items.map(it => `${it.description} (x${it.qty})`).join('; ')}
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap pt-1">
                  <span>Contact: {qt.contactPerson} ({qt.contactPhone})</span>
                  <span>Date: {qt.quoteDate}</span>
                  <span>Validity: {qt.validityDays} Days</span>
                </div>
              </div>

              <div className="flex flex-col md:items-end gap-2 shrink-0">
                <div className="text-right">
                  <div className="text-lg font-extrabold text-gray-900">
                    ₹{qt.grandTotal.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Subtotal: ₹{qt.subTotal.toLocaleString()} + 18% GST (₹{qt.gstAmount.toLocaleString()})
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setPrintDoc({ type: 'QUOTE', data: qt });
                      setIsPrintModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>View Quote</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Record Payment Modal */}
      {isRecordPaymentModalOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Record Payment</h3>
                <p className="text-xs text-gray-500">{selectedInvoice.invoiceNo} - {selectedInvoice.instituteName}</p>
              </div>
              <button onClick={() => setIsRecordPaymentModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Amount Received (₹ INR) *</label>
                <input
                  type="number"
                  required
                  value={paymentData.paidAmount}
                  onChange={(e) => setPaymentData({ ...paymentData, paidAmount: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold text-sm text-emerald-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Payment Mode</label>
                <select
                  value={paymentData.paymentMode}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentMode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="UPI / GPay">UPI (Google Pay / PhonePe)</option>
                  <option value="NEFT / RTGS / IMPS">NEFT / RTGS / Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash (Acknowledged receipt)</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsRecordPaymentModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Recording...' : 'Confirm Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Invoice Modal */}
      {isNewInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Create GST Tax Invoice</h3>
              <button onClick={() => setIsNewInvoiceModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Hospital / Client Name *</label>
                <input
                  type="text"
                  required
                  value={newInvoiceData.instituteName}
                  onChange={(e) => setNewInvoiceData({ ...newInvoiceData, instituteName: e.target.value })}
                  placeholder="e.g. Sri Balaji Diagnostic Centre"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={newInvoiceData.city}
                    onChange={(e) => setNewInvoiceData({ ...newInvoiceData, city: e.target.value })}
                    placeholder="e.g. Madurai"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Client GSTIN</label>
                  <input
                    type="text"
                    value={newInvoiceData.gstin}
                    onChange={(e) => setNewInvoiceData({ ...newInvoiceData, gstin: e.target.value })}
                    placeholder="e.g. 33AABCA9124K1Z0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Service Description *</label>
                <input
                  type="text"
                  required
                  value={newInvoiceData.items[0].description}
                  onChange={(e) => {
                    const items = [...newInvoiceData.items];
                    items[0].description = e.target.value;
                    setNewInvoiceData({ ...newInvoiceData, items });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    value={newInvoiceData.items[0].qty}
                    onChange={(e) => {
                      const items = [...newInvoiceData.items];
                      items[0].qty = Number(e.target.value);
                      items[0].amount = items[0].qty * items[0].unitPrice;
                      setNewInvoiceData({ ...newInvoiceData, items });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Unit Rate (₹ INR)</label>
                  <input
                    type="number"
                    value={newInvoiceData.items[0].unitPrice}
                    onChange={(e) => {
                      const items = [...newInvoiceData.items];
                      items[0].unitPrice = Number(e.target.value);
                      items[0].amount = items[0].qty * items[0].unitPrice;
                      setNewInvoiceData({ ...newInvoiceData, items });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-right space-y-1">
                <div>Subtotal: ₹{newInvoiceData.items[0].amount.toLocaleString()}</div>
                <div>GST @ 18%: ₹{(Math.round(newInvoiceData.items[0].amount * 0.18)).toLocaleString()}</div>
                <div className="text-sm font-extrabold text-emerald-800">
                  Total Payable: ₹{(newInvoiceData.items[0].amount + Math.round(newInvoiceData.items[0].amount * 0.18)).toLocaleString()}
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsNewInvoiceModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Generating...' : 'Issue Tax Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice / Quotation Document Modal */}
      {isPrintModalOpen && printDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-8 shadow-2xl border border-gray-300 max-h-[95vh] overflow-y-auto print:p-0">
            
            {/* Header / Letterhead */}
            <div className="border-b-2 border-emerald-800 pb-4 mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-black text-gray-900 tracking-tight">ADVANCED QA SERVICES (OPC) PRIVATE LIMITED</h2>
                <p className="text-xs text-gray-600 font-medium mt-0.5">Diagnostic Radiology X-Ray QA, Technical Support & AERB Services</p>
                <p className="text-[11px] text-gray-500">Tamil Nadu & South India Regional Operations • Web: <span className="text-emerald-700 font-semibold">www.aqas.in</span></p>
                <p className="text-[11px] text-gray-500 font-mono">GSTIN: 33AABCA9842M1ZP | CIN: U85100TN2020OPC138920</p>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 bg-emerald-800 text-white font-extrabold text-xs rounded uppercase tracking-wider">
                  {printDoc.type === 'INVOICE' ? 'TAX INVOICE' : 'COMMERCIAL QUOTATION'}
                </span>
                <p className="font-mono text-xs font-bold text-gray-800 mt-2">
                  {printDoc.type === 'INVOICE' ? printDoc.data.invoiceNo : printDoc.data.quoteNo}
                </p>
                <p className="text-xs text-gray-500">Date: {printDoc.type === 'INVOICE' ? printDoc.data.invoiceDate : printDoc.data.quoteDate}</p>
              </div>
            </div>

            {/* Billed To */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6 text-xs">
              <div className="text-gray-500 uppercase tracking-wider text-[10px] font-bold">Client / Consignee:</div>
              <div className="text-sm font-bold text-gray-900 mt-0.5">{printDoc.data.instituteName}</div>
              <div className="text-gray-600">{printDoc.data.city}, South India</div>
              {printDoc.data.gstin && <div className="text-gray-500 font-mono mt-0.5">GSTIN: {printDoc.data.gstin}</div>}
              {printDoc.data.contactPerson && <div className="text-gray-600 mt-0.5">Attn: {printDoc.data.contactPerson} ({printDoc.data.contactPhone})</div>}
            </div>

            {/* Line Items Table */}
            <table className="w-full text-xs text-left border-collapse mb-6">
              <thead>
                <tr className="bg-gray-100 border-y border-gray-300 text-gray-700">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Description of Professional Services / Equipment</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Rate (₹)</th>
                  <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {printDoc.data.items.map((item: any, idx: number) => (
                  <tr key={idx} className="border-b border-gray-200">
                    <td className="py-2.5 px-3 font-mono">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-medium text-gray-900">{item.description}</td>
                    <td className="py-2.5 px-3 text-center">{item.qty}</td>
                    <td className="py-2.5 px-3 text-right">₹{item.unitPrice.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-bold">₹{(item.amount || (item.qty * item.unitPrice)).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-between items-start mb-6">
              <div className="text-[11px] text-gray-500 max-w-xs space-y-1">
                <div className="font-bold text-gray-700">Bank Payment Details:</div>
                <div>Bank: State Bank of India (SBI)</div>
                <div>Account Name: Advanced QA Services (OPC) Pvt Ltd</div>
                <div>A/C No: 394820194829 | IFSC: SBIN0001428</div>
                <div>UPI ID: aqas@sbi</div>
              </div>

              <div className="w-64 space-y-1.5 text-xs text-right">
                <div className="flex justify-between">
                  <span className="text-gray-500">Taxable Subtotal:</span>
                  <span className="font-bold">₹{printDoc.data.subTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">CGST (9%) + SGST (9%):</span>
                  <span className="font-bold">₹{(printDoc.data.gstAmount || Math.round(printDoc.data.subTotal * 0.18)).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-emerald-900 border-t border-gray-300 pt-1">
                  <span>Grand Total (INR):</span>
                  <span>₹{(printDoc.data.totalAmount || printDoc.data.grandTotal).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Signature & Seal */}
            <div className="border-t border-gray-200 pt-4 flex items-end justify-between text-xs">
              <div className="text-[11px] text-gray-400">
                This is a computer-generated official document.
              </div>
              <div className="text-right space-y-1">
                <div className="text-[11px] font-bold text-gray-700">For Advanced QA Services (OPC) Private Limited</div>
                <div className="font-serif italic text-teal-800 font-bold text-sm pt-4">S. Sudhakar / Authorized Signatory</div>
                <div className="text-[10px] text-gray-500">Managing Director / Lead Radiation Physicist</div>
              </div>
            </div>

            {/* Close & Print Buttons */}
            <div className="mt-8 flex justify-end gap-3 print:hidden">
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700"
              >
                Close Preview
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Document</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
