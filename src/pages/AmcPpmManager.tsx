import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AmcContract } from '../types';
import { 
  Wrench, 
  Search, 
  Plus, 
  Calendar, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  ShieldCheck, 
  Building2, 
  X, 
  RefreshCw, 
  ClipboardCheck,
  Zap,
  TrendingUp
} from 'lucide-react';

export const AmcPpmManager: React.FC = () => {
  const { token } = useAuth();
  const [contracts, setContracts] = useState<AmcContract[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isPpmModalOpen, setIsPpmModalOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<AmcContract | null>(null);

  // Form State for new AMC
  const [formData, setFormData] = useState({
    instituteName: 'Apex Diagnostic & Scans',
    city: 'Madurai',
    equipmentMake: 'Allengers',
    equipmentModel: 'MARS 50 Fixed X-Ray',
    equipmentSerialNo: 'AL-500-2023',
    contractType: 'COMPREHENSIVE_AMC' as const,
    annualValue: 85000,
    ppmFrequency: 'QUARTERLY' as const
  });

  // PPM checklist state
  const [ppmChecklist, setPpmChecklist] = useState({
    collimatorOk: true,
    tubeLeakageOk: true,
    cableInsulationOk: true,
    groundEarthOk: true,
    exposureInterlockOk: true,
    counterweightCableOk: true,
    remarks: 'Routine quarterly preventive maintenance completed. Collimator field aligned, HT cable cleaned & silicon greased.'
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchContracts = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/amc-contracts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setContracts(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, [token]);

  const handleCreateAmc = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/amc-contracts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Annual Maintenance Contract registered successfully!' });
        fetchContracts();
        setIsNewModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to create contract' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleLogPpm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContract) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/amc-contracts/${selectedContract.id}/ppm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(ppmChecklist)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'PPM Inspection signed off & next cycle scheduled in 90 days!' });
        fetchContracts();
        setIsPpmModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to log inspection' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredContracts = contracts.filter(c => {
    if (filterType !== 'ALL' && c.contractType !== filterType) return false;
    if (search) {
      const q = search.toLowerCase();
      return c.instituteName.toLowerCase().includes(q) ||
             c.contractNo.toLowerCase().includes(q) ||
             c.equipmentModel.toLowerCase().includes(q) ||
             c.equipmentMake.toLowerCase().includes(q) ||
             c.assignedEngineer.toLowerCase().includes(q);
    }
    return true;
  });

  const totalPortfolioValue = contracts.reduce((acc, c) => acc + (c.annualValue || 0), 0);
  const activeContractsCount = contracts.filter(c => c.status === 'ACTIVE').length;
  const expiringCount = contracts.filter(c => c.status === 'EXPIRING_SOON').length;

  return (
    <div id="amc-ppm-manager-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-emerald-800 text-emerald-200 text-xs font-semibold border border-emerald-700">
                HOSPITAL RADIOLOGY SERVICES & ASSET CARE
              </span>
              <span className="text-xs text-emerald-300">Preventive Maintenance Lifecycle</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">AMC & Preventive Maintenance (PPM) Manager</h1>
            <p className="text-xs text-emerald-200 mt-1 max-w-2xl">
              Comprehensive & Non-Comprehensive hospital maintenance contracts, scheduled quarterly PPM checklists, collimator & generator safety validation, and warranty SLA monitoring.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchContracts}
              className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-800/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Records"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              id="btn-enrol-amc-contract"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 text-emerald-950 hover:bg-emerald-300 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Enrol AMC Contract</span>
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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-gray-500">Active AMC Portfolio</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1">{activeContractsCount}</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Enrolled radiology suites</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-emerald-600">Total Contract Value</div>
          <div className="text-2xl font-extrabold text-emerald-800 mt-1">₹{(totalPortfolioValue / 100000).toFixed(2)} L</div>
          <div className="text-[11px] text-gray-500 font-medium mt-0.5">Annual recurring service revenue</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-amber-600">Expiring Soon (&lt; 60 Days)</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{expiringCount}</div>
          <div className="text-[11px] text-amber-600 font-medium mt-0.5">Renewal quotes required</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-blue-600">Quarterly PPM Frequency</div>
          <div className="text-2xl font-extrabold text-blue-800 mt-1">90 Days</div>
          <div className="text-[11px] text-blue-600 font-medium mt-0.5">Automated visit scheduling</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hospital, contract number, equipment model, or lead engineer..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-gray-600">Type:</span>
          {['ALL', 'COMPREHENSIVE_AMC', 'NON_COMPREHENSIVE_AMC'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === t
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Contracts List */}
      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-700 mb-2" />
          <p className="text-xs font-semibold">Loading AMC & PPM contracts...</p>
        </div>
      ) : filteredContracts.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <Wrench className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No AMC Contracts Found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredContracts.map((c) => {
            const visitProgress = Math.round((c.completedVisits / Math.max(1, c.totalVisits)) * 100);
            return (
              <div
                key={c.id}
                className="bg-white rounded-xl border border-gray-200 hover:border-emerald-400 hover:shadow-xs transition-all p-5 space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-emerald-950 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                      {c.contractNo}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      c.contractType === 'COMPREHENSIVE_AMC'
                        ? 'bg-purple-100 text-purple-900 border-purple-300'
                        : 'bg-blue-100 text-blue-900 border-blue-300'
                    }`}>
                      {c.contractType.replace(/_/g, ' ')}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      c.status === 'ACTIVE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {c.status}
                    </span>
                  </div>

                  <div className="text-xs font-extrabold text-emerald-900">
                    Annual: ₹{c.annualValue.toLocaleString('en-IN')} / year
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-gray-900">{c.instituteName}</h3>
                    <p className="text-xs text-gray-500 font-medium">{c.city} ({c.district || 'Tamil Nadu'})</p>
                    <p className="text-xs text-gray-700 font-semibold pt-1">
                      {c.equipmentMake} — {c.equipmentModel}
                    </p>
                    <p className="text-[11px] font-mono text-gray-500">S/N: {c.equipmentSerialNo}</p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-gray-600">Contract Tenure:</div>
                    <div className="text-xs font-bold text-gray-800">
                      {c.startDate} to {c.endDate}
                    </div>
                    <div className="text-xs text-gray-600 pt-1">Next Scheduled PPM:</div>
                    <div className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{c.nextPpmDate}</span>
                    </div>
                    <div className="text-[11px] text-gray-500">Assigned: {c.assignedEngineer}</div>
                  </div>

                  <div className="space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                        <span>PPM Visits: {c.completedVisits} / {c.totalVisits}</span>
                        <span>{visitProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${visitProgress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => {
                          setSelectedContract(c);
                          setIsPpmModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>Log PPM Inspection</span>
                      </button>
                    </div>
                  </div>
                </div>

                {c.recentInspections && c.recentInspections.length > 0 && (
                  <div className="pt-2 border-t border-gray-100 bg-gray-50 p-2.5 rounded-lg text-xs space-y-1">
                    <span className="font-bold text-gray-700">Latest Completed Inspection ({c.recentInspections[0].date}):</span>
                    <p className="text-gray-600 italic">"{c.recentInspections[0].remarks}" — {c.recentInspections[0].engineer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New AMC Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Enrol New AMC / CMC Contract</h3>
              <button onClick={() => setIsNewModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAmc} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Center / Hospital Name *</label>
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
                  <label className="block font-semibold text-gray-700 mb-1">Equipment Make</label>
                  <input
                    type="text"
                    value={formData.equipmentMake}
                    onChange={(e) => setFormData({ ...formData, equipmentMake: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Equipment Model *</label>
                  <input
                    type="text"
                    required
                    value={formData.equipmentModel}
                    onChange={(e) => setFormData({ ...formData, equipmentModel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Serial Number</label>
                  <input
                    type="text"
                    value={formData.equipmentSerialNo}
                    onChange={(e) => setFormData({ ...formData, equipmentSerialNo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Contract Type</label>
                  <select
                    value={formData.contractType}
                    onChange={(e) => setFormData({ ...formData, contractType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="COMPREHENSIVE_AMC">Comprehensive AMC (Parts + Labor)</option>
                    <option value="NON_COMPREHENSIVE_AMC">Non-Comprehensive AMC (Labor Only)</option>
                    <option value="PREVENTIVE_MAINTENANCE_ONLY">Preventive Maintenance Only (PPM)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Annual Value (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.annualValue}
                    onChange={(e) => setFormData({ ...formData, annualValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">PPM Frequency</label>
                  <select
                    value={formData.ppmFrequency}
                    onChange={(e) => setFormData({ ...formData, ppmFrequency: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="QUARTERLY">Quarterly (4 Visits / Year)</option>
                    <option value="HALF_YEARLY">Half-Yearly (2 Visits / Year)</option>
                  </select>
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
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Registering...' : 'Confirm AMC Enrollment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log PPM Inspection Checklist Modal */}
      {isPpmModalOpen && selectedContract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Periodic Preventive Maintenance (PPM) Signoff</h3>
                <p className="text-xs text-gray-500 font-mono">{selectedContract.contractNo} — {selectedContract.equipmentModel}</p>
              </div>
              <button onClick={() => setIsPpmModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLogPpm} className="space-y-3 text-xs">
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl space-y-2">
                <span className="font-bold text-emerald-950 block">Standard AERB/OEM Engineering Checklist:</span>
                
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ppmChecklist.collimatorOk}
                    onChange={(e) => setPpmChecklist({ ...ppmChecklist, collimatorOk: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-gray-800 font-medium">Collimator optical lamp & radiation field alignment verified</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ppmChecklist.tubeLeakageOk}
                    onChange={(e) => setPpmChecklist({ ...ppmChecklist, tubeLeakageOk: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-gray-800 font-medium">X-ray tube housing oil seal & expansion bellows inspection OK</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ppmChecklist.cableInsulationOk}
                    onChange={(e) => setPpmChecklist({ ...ppmChecklist, cableInsulationOk: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-gray-800 font-medium">High voltage HT cable insulation cleaned and silicon compound applied</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ppmChecklist.groundEarthOk}
                    onChange={(e) => setPpmChecklist({ ...ppmChecklist, groundEarthOk: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-gray-800 font-medium">Earth grounding resistance verified (&lt; 2.0 Ohms)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ppmChecklist.exposureInterlockOk}
                    onChange={(e) => setPpmChecklist({ ...ppmChecklist, exposureInterlockOk: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-gray-800 font-medium">Emergency stop push buttons & door interlocks trip properly</span>
                </label>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Service Remarks & Replaced Wearable Parts</label>
                <textarea
                  rows={3}
                  value={ppmChecklist.remarks}
                  onChange={(e) => setPpmChecklist({ ...ppmChecklist, remarks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsPpmModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Submitting...' : 'Signoff PPM & Schedule Next Cycle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
