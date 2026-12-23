import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { TableSkeleton } from '../components/skeletons';
import { QaPendingItem } from '../types';
import { 
  FileText, 
  Search, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Send, 
  RefreshCw, 
  Building2, 
  Radio, 
  Calendar,
  Filter,
  Check,
  X
} from 'lucide-react';

export const QaReportsDesk: React.FC = () => {
  const { token, permissions } = useAuth();
  const [items, setItems] = useState<QaPendingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUrgency, setSelectedUrgency] = useState<'ALL' | 'CRITICAL' | 'ATTENTION' | 'SCHEDULED'>('ALL');

  // Quick Action Modal
  const [selectedItem, setSelectedItem] = useState<QaPendingItem | null>(null);
  const [dispatchDate, setDispatchDate] = useState(new Date().toISOString().split('T')[0]);
  const [cjrNumber, setCjrNumber] = useState('');
  const [reportStatus, setReportStatus] = useState('DISPATCHED');
  const [submitting, setSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState('');

  const fetchQaPending = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/qa-pending', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQaPending();
  }, [token]);

  const filteredItems = items.filter(item => {
    if (search) {
      const q = search.toLowerCase();
      const match = item.hospitalName.toLowerCase().includes(q) ||
                    item.city.toLowerCase().includes(q) ||
                    item.reg.toLowerCase().includes(q) ||
                    (item.equipmentDetails || '').toLowerCase().includes(q);
      if (!match) return false;
    }
    if (selectedUrgency === 'CRITICAL') return item.pendingDays > 30;
    if (selectedUrgency === 'ATTENTION') return item.pendingDays >= 15 && item.pendingDays <= 30;
    if (selectedUrgency === 'SCHEDULED') return item.pendingDays < 15;
    return true;
  });

  const criticalCount = items.filter(i => i.pendingDays > 30).length;
  const attentionCount = items.filter(i => i.pendingDays >= 15 && i.pendingDays <= 30).length;
  const normalCount = items.filter(i => i.pendingDays < 15).length;

  const handleOpenDispatch = (item: QaPendingItem) => {
    setSelectedItem(item);
    setCjrNumber(item.cjr ? String(item.cjr) : `CJR-${Date.now().toString().slice(-4)}`);
    setDispatchDate(new Date().toISOString().split('T')[0]);
    setReportStatus(item.reportSendingStatus || 'DISPATCHED');
  };

  const handleSaveDispatch = () => {
    if (!selectedItem) return;
    setSubmitting(true);
    setTimeout(() => {
      selectedItem.reportSendingStatus = reportStatus;
      selectedItem.dispatchDate = dispatchDate;
      selectedItem.cjr = cjrNumber;
      setSubmitting(false);
      setSuccessNotice(`Report for ${selectedItem.hospitalName} updated!`);
      setSelectedItem(null);
      setTimeout(() => setSuccessNotice(''), 3000);
    }, 400);
  };

  return (
    <div id="qa-reports-desk-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-teal-800 text-teal-200 text-xs font-semibold border border-teal-700">
                QUALITY ASSURANCE & CJR DESK
              </span>
              <span className="text-xs text-teal-300">Active Queue: {items.length} Centers Pending Reports</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">QA Reports & Calibration Job Record (CJR) Desk</h1>
            <p className="text-xs text-teal-200 mt-1 max-w-2xl">
              Verification desk for field test records, AERB report drafting, calibration certificates, and customer dispatch tracking.
            </p>
          </div>

          <button
            onClick={fetchQaPending}
            className="p-2 text-teal-200 hover:text-white hover:bg-teal-700/50 rounded-lg transition-colors cursor-pointer self-start md:self-center"
            title="Refresh QA Queue"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {successNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Metric Cards / Urgency Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setSelectedUrgency('ALL')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedUrgency === 'ALL' ? 'bg-teal-50 border-teal-500 shadow-xs' : 'bg-white border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="text-xs text-gray-500 font-semibold">Total Queue</div>
          <div className="text-xl font-extrabold text-gray-900 mt-1">{items.length}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">All pending centers</div>
        </button>

        <button
          onClick={() => setSelectedUrgency('CRITICAL')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedUrgency === 'CRITICAL' ? 'bg-rose-50 border-rose-500 shadow-xs' : 'bg-white border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="text-xs text-rose-700 font-semibold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Critical Overdue (&gt;30 Days)</span>
          </div>
          <div className="text-xl font-extrabold text-rose-800 mt-1">{criticalCount}</div>
          <div className="text-[11px] text-rose-600 mt-0.5">Requires immediate dispatch</div>
        </button>

        <button
          onClick={() => setSelectedUrgency('ATTENTION')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedUrgency === 'ATTENTION' ? 'bg-amber-50 border-amber-500 shadow-xs' : 'bg-white border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="text-xs text-amber-700 font-semibold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Attention (15 - 30 Days)</span>
          </div>
          <div className="text-xl font-extrabold text-amber-800 mt-1">{attentionCount}</div>
          <div className="text-[11px] text-amber-600 mt-0.5">In report generation</div>
        </button>

        <button
          onClick={() => setSelectedUrgency('SCHEDULED')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            selectedUrgency === 'SCHEDULED' ? 'bg-emerald-50 border-emerald-500 shadow-xs' : 'bg-white border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Within Schedule (&lt;15 Days)</span>
          </div>
          <div className="text-xl font-extrabold text-emerald-800 mt-1">{normalCount}</div>
          <div className="text-[11px] text-emerald-600 mt-0.5">Freshly tested</div>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pending hospital name, city, equipment details, or region..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* QA Pending Table */}
      {loading ? (
        <TableSkeleton rows={7} columns={8} />
      ) : filteredItems.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No centers in this category</p>
          <p className="text-xs text-gray-500 mt-1">All QA reports in this slice have been processed and dispatched.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-700">
              <thead className="bg-gray-50 text-gray-600 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Hospital / Diagnostic Center</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Radiation Equipment Tested</th>
                  <th className="px-4 py-3">QA Inspection Date</th>
                  <th className="px-4 py-3 text-center">Days Pending</th>
                  <th className="px-4 py-3">CJR / Report Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-sans">
                {filteredItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-gray-400 text-[11px]">
                      {item.serNo || idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-gray-900">{item.hospitalName}</div>
                      <div className="text-[11px] text-gray-400 font-mono">Index #{item.indexNo || '—'}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-medium text-gray-800">{item.city}</div>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                        {item.reg}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-[220px]">
                      <div className="text-gray-900 font-medium truncate" title={item.equipmentDetails}>
                        {item.equipmentDetails || 'Medical X-Ray Equipment'}
                      </div>
                      <div className="text-[10px] text-gray-400">{item.noOfEquip} Unit(s)</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-gray-600">
                      {item.qaDate || 'Recorded'}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                        item.pendingDays > 30 
                          ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                          : item.pendingDays >= 15 
                          ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {item.pendingDays} Days
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-gray-800">
                        {item.cjr ? `CJR: ${item.cjr}` : 'CJR: Pending'}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        Dispatch: {item.reportSendingStatus || 'In Progress'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleOpenDispatch(item)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded font-bold text-xs transition-colors cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>Process</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dispatch Action Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Process QA Report Dispatch</h3>
                <p className="text-xs text-gray-500">{selectedItem.hospitalName} ({selectedItem.city})</p>
              </div>
              <button onClick={() => setSelectedItem(null)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Assigned CJR Number</label>
                <input
                  type="text"
                  value={cjrNumber}
                  onChange={(e) => setCjrNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Report Sending Status</label>
                <select
                  value={reportStatus}
                  onChange={(e) => setReportStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="DISPATCHED">DISPATCHED (Sent to Hospital)</option>
                  <option value="UNDER VERIFICATION">UNDER VERIFICATION (Sign-off pending)</option>
                  <option value="DRAFT READY">DRAFT READY</option>
                  <option value="HOLD FOR PAYMENT">HOLD FOR PAYMENT</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Dispatch / Certification Date</label>
                <input
                  type="date"
                  value={dispatchDate}
                  onChange={(e) => setDispatchDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveDispatch}
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold shadow-xs transition-colors"
                >
                  {submitting ? 'Saving...' : 'Update & Dispatch'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
