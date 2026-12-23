import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CalibrationStandard } from '../types';
import { 
  Radio, 
  Search, 
  Plus, 
  AlertTriangle, 
  CheckCircle, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  Award, 
  User, 
  RefreshCw, 
  X, 
  CheckSquare, 
  Cpu
} from 'lucide-react';

export const DosimetryLabDesk: React.FC = () => {
  const { token } = useAuth();
  const [tools, setTools] = useState<CalibrationStandard[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Modal
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    instrumentName: 'RTI Piranha 657 Multi-function Dosimeter',
    model: 'Piranha 657',
    serialNo: '',
    manufacturer: 'RTI Group' as const,
    calibratedBy: 'PTW Freiburg Germany' as const,
    certificateNo: '',
    validUntil: '',
    assignedEngineer: 'Sudhakar S (Lead QA)',
    location: 'Madurai Field Kit #1'
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchTools = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/calibration-standards', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTools(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTools();
  }, [token]);

  const handleCreateTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/calibration-standards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Calibration standard instrument registered successfully!' });
        fetchTools();
        setIsNewModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to register instrument' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredTools = tools.filter(t => {
    if (filterStatus !== 'ALL' && t.status !== filterStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      return t.instrumentName.toLowerCase().includes(q) ||
             t.serialNo.toLowerCase().includes(q) ||
             t.certificateNo.toLowerCase().includes(q) ||
             t.assignedEngineer.toLowerCase().includes(q) ||
             t.manufacturer.toLowerCase().includes(q);
    }
    return true;
  });

  const totalTools = tools.length;
  const activeCalibratedCount = tools.filter(t => t.status === 'CALIBRATED_ACTIVE' && t.daysRemaining > 0).length;
  const dueRecalibrationCount = tools.filter(t => t.daysRemaining <= 60 || t.status === 'DUE_FOR_CALIBRATION').length;

  return (
    <div id="dosimetry-lab-desk-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-blue-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-blue-800 text-blue-200 text-xs font-semibold border border-blue-700">
                NABL / BARC METROLOGICAL TRACEABILITY
              </span>
              <span className="text-xs text-blue-300">QA Diagnostic Radiation Standards</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Dosimetry & QA Test Instruments Calibration Lab</h1>
            <p className="text-xs text-blue-200 mt-1 max-w-2xl">
              Centralized fleet manager for AQAS's radiation measurement standards (RTI Piranha, Radcal 10X6, Fluke Victoreen 451P), calibration certificates validity tracking, and AERB CJR dosimeter traceability.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchTools}
              className="p-2 text-blue-200 hover:text-white hover:bg-blue-800/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Records"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              id="btn-register-calibration-standard"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-400 text-blue-950 hover:bg-blue-300 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Register Instrument</span>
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

      {/* Recalibration Warning Banner */}
      {dueRecalibrationCount > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3 text-amber-900 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-amber-950">
              Regulatory Metrology Notice: {dueRecalibrationCount} Instrument(s) Require Recalibration
            </h4>
            <p className="text-amber-800">
              AERB Safety Code mandates that diagnostic dosimeters and survey meters must possess a valid calibration certificate from a designated Secondary Standards Dosimetry Laboratory (SSDL) or NABL-accredited facility. Reports generated with expired calibration certificates cannot be submitted for eLORA licensing.
            </p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-gray-500">Fleet Inventory</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1">{totalTools} Standards</div>
          <div className="text-[11px] text-blue-600 font-medium mt-0.5">Dosimeters, Chambers, Surveyors</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-emerald-600">Calibrated & Field Ready</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{activeCalibratedCount}</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Within 2-year calibration window</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-amber-600">Recalibration Due / Expired</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{dueRecalibrationCount}</div>
          <div className="text-[11px] text-amber-700 font-medium mt-0.5">Dispatch to BARC/PTW</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-purple-600">Metrology Accreditation</div>
          <div className="text-2xl font-extrabold text-purple-900 mt-1">100% SSDL</div>
          <div className="text-[11px] text-purple-700 font-medium mt-0.5">BARC & PTW Freiburg Traceable</div>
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
            placeholder="Search instrument name, serial number, certificate, or assigned engineer..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-gray-600">Status:</span>
          {['ALL', 'CALIBRATED_ACTIVE', 'DUE_FOR_CALIBRATION'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterStatus === st
                  ? 'bg-blue-800 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Tool List */}
      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-700 mb-2" />
          <p className="text-xs font-semibold">Loading test equipment fleet...</p>
        </div>
      ) : filteredTools.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <Radio className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No Instruments Found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTools.map((tool) => {
            const isDue = tool.daysRemaining <= 60 || tool.status === 'DUE_FOR_CALIBRATION';
            return (
              <div
                key={tool.id}
                className="bg-white rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-xs transition-all p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        S/N: {tool.serialNo}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                        {tool.manufacturer}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        isDue
                          ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      }`}>
                        {tool.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-gray-900">{tool.instrumentName}</h3>
                    <p className="text-xs text-gray-500 font-medium">{tool.model}</p>
                  </div>
                </div>

                <div className="bg-gray-50 p-2.5 rounded-lg text-xs space-y-1">
                  <div className="flex items-center justify-between text-gray-700">
                    <span className="font-semibold">Calibrated By:</span>
                    <span className="font-medium text-blue-900">{tool.calibratedBy}</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-700">
                    <span className="font-semibold">Certificate No:</span>
                    <span className="font-mono text-[11px] text-gray-800">{tool.certificateNo}</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-700">
                    <span className="font-semibold">Valid Until:</span>
                    <span className={`font-bold ${isDue ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {tool.validUntil} ({tool.daysRemaining} days remaining)
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-gray-600 block mb-1">Measurement Capabilities:</span>
                  <div className="flex flex-wrap gap-1">
                    {tool.measurementCapabilities.map((cap, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    <span>Custodian: {tool.assignedEngineer}</span>
                  </span>
                  <span className="text-[11px] text-gray-500 font-medium">{tool.location}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Register Tool Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Register Calibration Standard</h3>
              <button onClick={() => setIsNewModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTool} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Instrument Name *</label>
                <input
                  type="text"
                  required
                  value={formData.instrumentName}
                  onChange={(e) => setFormData({ ...formData, instrumentName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Model</label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Serial Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.serialNo}
                    onChange={(e) => setFormData({ ...formData, serialNo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Manufacturer</label>
                  <select
                    value={formData.manufacturer}
                    onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="RTI Group">RTI Group (Sweden)</option>
                    <option value="Radcal Corporation">Radcal Corporation (USA)</option>
                    <option value="Fluke Biomedical">Fluke Biomedical (Victoreen)</option>
                    <option value="Unfors RaySafe">Unfors RaySafe</option>
                    <option value="PTW Freiburg">PTW Freiburg (Germany)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Calibration Agency</label>
                  <select
                    value={formData.calibratedBy}
                    onChange={(e) => setFormData({ ...formData, calibratedBy: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="BARC Mumbai">BARC Mumbai (SSDL)</option>
                    <option value="PTW Freiburg Germany">PTW Freiburg (DAkkS Lab)</option>
                    <option value="NABL Accredited Lab">NABL Accredited Lab (India)</option>
                    <option value="OEM Factory Calibrated">OEM Factory Calibrated</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Certificate Number</label>
                  <input
                    type="text"
                    placeholder="e.g. BARC/RSSD/2026/041"
                    value={formData.certificateNo}
                    onChange={(e) => setFormData({ ...formData, certificateNo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Calibration Expiry Date</label>
                  <input
                    type="date"
                    value={formData.validUntil}
                    onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Assigned Engineer</label>
                  <input
                    type="text"
                    value={formData.assignedEngineer}
                    onChange={(e) => setFormData({ ...formData, assignedEngineer: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Storage Location / Kit</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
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
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Registering...' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
