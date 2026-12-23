import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { TldBadgeRecord } from '../types';
import { 
  BadgeCheck, 
  Search, 
  Plus, 
  AlertTriangle, 
  CheckCircle, 
  Building2, 
  RefreshCw, 
  X, 
  User, 
  Radio, 
  FileText,
  Calendar,
  Send,
  ShieldCheck,
  Download
} from 'lucide-react';

export const TldPmsDesk: React.FC = () => {
  const { token, permissions, user } = useAuth();
  const [badges, setBadges] = useState<TldBadgeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCycle, setSelectedCycle] = useState<string>('ALL');

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isDoseModalOpen, setIsDoseModalOpen] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<TldBadgeRecord | null>(null);

  // Form State for new TLD
  const [formData, setFormData] = useState({
    pmsNumber: 'PMS/TN/8492',
    instituteName: 'Apex Diagnostic & Scans',
    city: 'Madurai',
    district: 'Madurai',
    personName: '',
    designation: 'CT/X-Ray Technologist' as const,
    tldCardNo: '',
    cycle: 'Q2 (Apr-Jun)' as const,
    year: 2026,
    notes: 'Routine quarterly radiation monitoring'
  });

  // Dose update state
  const [doseData, setDoseData] = useState({
    deepDoseHp10: 0.15,
    shallowDoseHp007: 0.18,
    controlBadgeDose: 0.04,
    barcBatchNo: 'BARC-RNV-2026-Q2-MDU'
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchBadges = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/tld-badges', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBadges(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBadges();
  }, [token]);

  const handleCreateTld = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/tld-badges', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'TLD Personnel Badge assigned and registered successfully!' });
        fetchBadges();
        setIsNewModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to create badge record' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleUpdateDose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBadge) return;
    setSubmitting(true);
    try {
      const isOverexposed = doseData.deepDoseHp10 > 10.0;
      const res = await fetch(`/api/tld-badges/${selectedBadge.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          deepDoseHp10: Number(doseData.deepDoseHp10),
          shallowDoseHp007: Number(doseData.shallowDoseHp007),
          controlBadgeDose: Number(doseData.controlBadgeDose),
          barcBatchNo: doseData.barcBatchNo,
          returnDate: new Date().toISOString().split('T')[0],
          status: isOverexposed ? 'OVEREXPOSURE_INVESTIGATION' : 'DOSE_REPORTED'
        })
      });
      if (res.ok) {
        setFeedback({ 
          type: 'success', 
          message: isOverexposed ? 'Dose recorded with OVEREXPOSURE ALERT (>10 mSv)!' : 'TLD Dose reading recorded successfully!' 
        });
        fetchBadges();
        setIsDoseModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to update dose' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredBadges = badges.filter(b => {
    if (selectedCycle !== 'ALL' && !b.cycle.includes(selectedCycle)) return false;
    if (search) {
      const q = search.toLowerCase();
      return b.personName.toLowerCase().includes(q) ||
             b.instituteName.toLowerCase().includes(q) ||
             b.pmsNumber.toLowerCase().includes(q) ||
             b.tldCardNo.toLowerCase().includes(q) ||
             b.designation.toLowerCase().includes(q);
    }
    return true;
  });

  const totalBadges = badges.length;
  const doseReportedCount = badges.filter(b => b.status === 'DOSE_REPORTED').length;
  const inUseCount = badges.filter(b => b.status === 'EXPOSED_IN_USE' || b.status === 'ISSUED').length;
  const overexposedCount = badges.filter(b => b.status === 'OVEREXPOSURE_INVESTIGATION' || b.deepDoseHp10 > 10).length;

  return (
    <div id="tld-pms-desk-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-amber-950 via-slate-900 to-yellow-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-amber-800 text-amber-200 text-xs font-semibold border border-amber-700">
                BARC / RENOBVISION ACCREDITED PMS
              </span>
              <span className="text-xs text-amber-300">Radiation Worker Dose Registry</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">TLD & Personnel Monitoring Service (PMS) Desk</h1>
            <p className="text-xs text-amber-200 mt-1 max-w-2xl">
              Quarterly TLD card issue & return tracking, deep dose Hp(10) & shallow dose Hp(0.07) recording, BARC batch submissions, and AERB 20 mSv/yr occupational dose limits compliance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchBadges}
              className="p-2 text-amber-200 hover:text-white hover:bg-amber-800/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Records"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              id="btn-issue-tld-badge"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-amber-950 hover:bg-amber-300 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Issue TLD Badge</span>
            </button>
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

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-gray-500">Monitored Personnel</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1">{totalBadges}</div>
          <div className="text-[11px] text-amber-700 font-medium mt-0.5">Across hospitals</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-blue-600">Active Badges In-Use</div>
          <div className="text-2xl font-extrabold text-blue-900 mt-1">{inUseCount}</div>
          <div className="text-[11px] text-blue-600 font-medium mt-0.5">Quarterly wear period</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-emerald-600">Dose Reported & Conforming</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{doseReportedCount}</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Within &lt; 20 mSv/yr limit</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-rose-600">Overexposure Alerts</div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">{overexposedCount}</div>
          <div className="text-[11px] text-rose-600 font-medium mt-0.5">&gt; 10 mSv investigation</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search radiation worker name, hospital, PMS number, or TLD card..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-gray-600">Cycle:</span>
          {['ALL', 'Q1', 'Q2', 'Q3', 'Q4'].map((cyc) => (
            <button
              key={cyc}
              onClick={() => setSelectedCycle(cyc)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedCycle === cyc
                  ? 'bg-amber-800 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cyc}
            </button>
          ))}
        </div>
      </div>

      {/* Badges List */}
      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-amber-700 mb-2" />
          <p className="text-xs font-semibold">Loading TLD monitoring records...</p>
        </div>
      ) : filteredBadges.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <BadgeCheck className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No TLD Badge Records Found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBadges.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-amber-400 hover:shadow-xs transition-all p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Card: {b.tldCardNo}
                  </span>
                  <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                    {b.pmsNumber}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    {b.cycle} - {b.year}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                    b.status === 'DOSE_REPORTED' 
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                      : b.status === 'OVEREXPOSURE_INVESTIGATION'
                      ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}>
                    {b.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-amber-700" />
                  <span>{b.personName}</span>
                  <span className="text-xs font-medium text-gray-500">({b.designation})</span>
                </h3>

                <p className="text-xs text-gray-700 font-semibold">
                  {b.instituteName} <span className="text-gray-500 font-normal">({b.city})</span>
                </p>

                <div className="flex items-center gap-4 text-xs text-gray-600 flex-wrap pt-1">
                  <span>Deep Dose Hp(10): <strong className={b.deepDoseHp10 > 10 ? 'text-rose-600 font-bold' : 'text-gray-900'}>{b.deepDoseHp10.toFixed(2)} mSv</strong></span>
                  <span>Shallow Dose Hp(0.07): <strong className="text-gray-900">{b.shallowDoseHp007.toFixed(2)} mSv</strong></span>
                  <span>Control Badge: {b.controlBadgeDose.toFixed(2)} mSv</span>
                  {b.barcBatchNo && <span className="font-mono text-[10px] text-gray-500">Batch: {b.barcBatchNo}</span>}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  onClick={() => {
                    setSelectedBadge(b);
                    setDoseData({
                      deepDoseHp10: b.deepDoseHp10 || 0.15,
                      shallowDoseHp007: b.shallowDoseHp007 || 0.18,
                      controlBadgeDose: b.controlBadgeDose || 0.04,
                      barcBatchNo: b.barcBatchNo || 'BARC-RNV-2026-Q2-MDU'
                    });
                    setIsDoseModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Record Dose</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New TLD Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Issue New TLD Badge</h3>
              <button onClick={() => setIsNewModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTld} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Center / Hospital *</label>
                <input
                  type="text"
                  required
                  value={formData.instituteName}
                  onChange={(e) => setFormData({ ...formData, instituteName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">PMS Number</label>
                  <input
                    type="text"
                    value={formData.pmsNumber}
                    onChange={(e) => setFormData({ ...formData, pmsNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">TLD Card No *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TC-94825"
                    value={formData.tldCardNo}
                    onChange={(e) => setFormData({ ...formData, tldCardNo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Radiation Worker Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. R. Murugesan"
                    value={formData.personName}
                    onChange={(e) => setFormData({ ...formData, personName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Designation</label>
                  <select
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="RSO">Radiological Safety Officer (RSO)</option>
                    <option value="Radiologist">Consultant Radiologist</option>
                    <option value="CT/X-Ray Technologist">CT / X-Ray Technologist</option>
                    <option value="Cath Lab Tech">Cath Lab Technologist</option>
                    <option value="Dental Surgeon">Dental Surgeon</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Quarterly Cycle</label>
                  <select
                    value={formData.cycle}
                    onChange={(e) => setFormData({ ...formData, cycle: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="Q1 (Jan-Mar)">Q1 (Jan-Mar)</option>
                    <option value="Q2 (Apr-Jun)">Q2 (Apr-Jun)</option>
                    <option value="Q3 (Jul-Sep)">Q3 (Jul-Sep)</option>
                    <option value="Q4 (Oct-Dec)">Q4 (Oct-Dec)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Monitoring Year</label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Issuing...' : 'Issue TLD Badge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Dose Reading Modal */}
      {isDoseModalOpen && selectedBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Record TLD Dose Reading</h3>
                <p className="text-xs text-gray-500 font-mono">{selectedBadge.tldCardNo} — {selectedBadge.personName}</p>
              </div>
              <button onClick={() => setIsDoseModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateDose} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Deep Dose Hp(10) in mSv *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={doseData.deepDoseHp10}
                  onChange={(e) => setDoseData({ ...doseData, deepDoseHp10: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold text-amber-950"
                />
                <p className="text-[11px] text-gray-500 mt-0.5">AERB annual limit: 20.0 mSv/yr (quarterly threshold: 10 mSv)</p>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Shallow Dose Hp(0.07) in mSv</label>
                <input
                  type="number"
                  step="0.01"
                  value={doseData.shallowDoseHp007}
                  onChange={(e) => setDoseData({ ...doseData, shallowDoseHp007: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold text-amber-950"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Control Background Badge Dose (mSv)</label>
                <input
                  type="number"
                  step="0.01"
                  value={doseData.controlBadgeDose}
                  onChange={(e) => setDoseData({ ...doseData, controlBadgeDose: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">BARC / Reader Batch Reference</label>
                <input
                  type="text"
                  value={doseData.barcBatchNo}
                  onChange={(e) => setDoseData({ ...doseData, barcBatchNo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsDoseModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Saving...' : 'Confirm Dose Reading'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
