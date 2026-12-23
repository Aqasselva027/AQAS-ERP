import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FieldToolkitItem } from '../types';
import {
  Wrench,
  Plus,
  Search,
  CheckCircle2,
  Lock,
  Unlock,
  AlertTriangle,
  BatteryCharging,
  Radio,
  MapPin,
  Calendar,
  ShieldAlert,
  Building2,
  Sparkles,
  RefreshCw,
  QrCode
} from 'lucide-react';

export const ToolkitSafetyLockout: React.FC = () => {
  const { token, user } = useAuth();
  const [tools, setTools] = useState<FieldToolkitItem[]>([]);
  const [stats, setStats] = useState({ total: 0, activeInField: 0, lockedDueToCalibration: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTool, setSelectedTool] = useState<FieldToolkitItem | null>(null);
  const [showRecalModal, setShowRecalModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Recalibration form
  const [recalForm, setRecalForm] = useState({
    calibrationAgency: 'BARC / NABL Primary Standards Lab',
    calibrationDate: new Date().toISOString().split('T')[0],
    calibrationDueDate: new Date(Date.now() + 730 * 86400000).toISOString().split('T')[0],
    calibrationCertificateNo: `CAL-BARC-2026-${Date.now().toString().slice(-4)}`
  });

  // Add tool form
  const [addForm, setAddForm] = useState({
    toolCode: 'AQAS-DET-05',
    name: 'PTW Freiburg Semiflex Ionization Chamber',
    manufacturer: 'PTW Freiburg',
    model: 'Semiflex 0.125 cm³ 31010',
    serialNo: 'PTW-31010-8841',
    category: 'ION_CHAMBER' as const,
    assignedEngineer: 'Sudhakar S',
    currentLocation: 'Madurai Base Camp',
    calibrationAgency: 'BARC RSSD Mumbai',
    calibrationDate: new Date().toISOString().split('T')[0],
    calibrationDueDate: new Date(Date.now() + 730 * 86400000).toISOString().split('T')[0],
    calibrationCertificateNo: 'CAL-BARC-2026-PTW-01'
  });

  const fetchToolkit = async () => {
    try {
      const res = await fetch('/api/toolkit', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTools(data.items || []);
        setStats(data.stats || { total: 0, activeInField: 0, lockedDueToCalibration: 0 });
        if (data.items?.length > 0 && !selectedTool) {
          setSelectedTool(data.items[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchToolkit();
  }, [token]);

  const handleRecalibrate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTool) return;

    try {
      const res = await fetch(`/api/toolkit/${selectedTool.id}/recalibrate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(recalForm)
      });
      if (res.ok) {
        setShowRecalModal(false);
        fetchToolkit();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/toolkit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(addForm)
      });
      if (res.ok) {
        setShowAddModal(false);
        fetchToolkit();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTools = tools.filter((t) => {
    const matchSearch =
      t.toolCode.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.assignedEngineer.toLowerCase().includes(search.toLowerCase()) ||
      t.serialNo.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'LOCKED' && t.isLockedDueToCalibration) ||
      (statusFilter === 'READY' && !t.isLockedDueToCalibration);
    return matchSearch && matchStatus;
  });

  return (
    <div id="toolkit-safety-lockout" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900 border border-cyan-300">
                Phase 7 • Metrology & Instrumentation
              </span>
              <span className="text-xs text-gray-500 font-medium">AERB Mandatory Calibration Traceability</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-1.5 flex items-center gap-2.5">
              <Wrench className="w-7 h-7 text-cyan-800" />
              Field Dosimetry Toolkit & Safety Calibration Lockout Hub
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-3xl">
              Strict AERB calibration tracking (2-year validity cycle). Automatic system lockout prevents field engineers from issuing legally binding QA certificates if sensor calibration has expired.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-cyan-800 hover:bg-cyan-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            Enroll Dosimetry Instrument
          </button>
        </div>

        {/* Toolkit Metrology KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Total Standard Instruments</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{stats.total} Detectors</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Ready & Calibrated in Field</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-emerald-700">{stats.activeInField}</span>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Traceable to BARC
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">System Safety Lockouts (Expired)</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-rose-700">{stats.lockedDueToCalibration}</span>
              <span className="text-xs font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded">
                QA Blocked
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Tools Inventory & Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Tools List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search tool code, name, serial..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-xl outline-hidden focus:ring-2 focus:ring-cyan-700"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-cyan-700 outline-hidden"
              >
                <option value="ALL">All Tools</option>
                <option value="READY">Calibrated</option>
                <option value="LOCKED">Locked Out</option>
              </select>
            </div>

            <div className="space-y-2.5">
              {filteredTools.map((tool) => {
                const isSelected = selectedTool?.id === tool.id;
                return (
                  <div
                    key={tool.id}
                    onClick={() => setSelectedTool(tool)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-cyan-50/50 border-cyan-400 shadow-xs'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-cyan-900">{tool.toolCode}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          tool.isLockedDueToCalibration
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {tool.isLockedDueToCalibration ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        {tool.isLockedDueToCalibration ? 'LOCKED OUT' : 'READY IN FIELD'}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-gray-900 mt-1.5">{tool.name}</h3>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {tool.manufacturer} • <span className="font-mono text-gray-700">S/N: {tool.serialNo}</span>
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 text-[11px]">
                      <span className="text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        {tool.assignedEngineer}
                      </span>
                      <span
                        className={`font-semibold ${
                          tool.isLockedDueToCalibration ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        Due: {tool.calibrationDueDate}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Instrument Metrology & Lockout Detail (7 cols) */}
        <div className="lg:col-span-7">
          {selectedTool ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
              
              {/* Header Action Bar */}
              <div className="flex items-center justify-between pb-5 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-cyan-900">{selectedTool.toolCode}</span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                      selectedTool.isLockedDueToCalibration
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {selectedTool.isLockedDueToCalibration ? <Lock className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    {selectedTool.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <button
                  onClick={() => setShowRecalModal(true)}
                  className="px-3 py-1.5 bg-cyan-800 hover:bg-cyan-900 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Renew Calibration Certificate
                </button>
              </div>

              {/* Safety Lockout Alert Banner (if locked) */}
              {selectedTool.isLockedDueToCalibration && (
                <div className="mt-5 p-4 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-900 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">AERB Quality Assurance Lockout Enforced</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed">
                      The calibration validity period for this radiation measurement sensor has expired (Due date: {selectedTool.calibrationDueDate}). Per AERB Regulatory Directive & ISO/IEC 17025, this instrument is electronically locked. Diagnostic QA reports cannot be issued using this sensor until an accredited calibration certificate is uploaded.
                    </p>
                  </div>
                </div>
              )}

              {/* Specification Card */}
              <div className="mt-5 p-5 border border-gray-200 rounded-xl bg-slate-50/50">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-3">
                  Technical Specifications & Assignment
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Instrument Category</span>
                    <p className="font-bold text-gray-800 mt-0.5">{selectedTool.category.replace(/_/g, ' ')}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Manufacturer & Model</span>
                    <p className="font-bold text-gray-800 mt-0.5">{selectedTool.manufacturer}</p>
                    <p className="text-[11px] text-gray-500">{selectedTool.model}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Serial Number</span>
                    <p className="font-mono font-bold text-gray-800 mt-0.5">{selectedTool.serialNo}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Assigned Engineer</span>
                    <p className="font-bold text-gray-800 mt-0.5">{selectedTool.assignedEngineer}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Current Station</span>
                    <p className="font-bold text-gray-800 mt-0.5">{selectedTool.currentLocation}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Battery Health</span>
                    <p className="font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                      <BatteryCharging className="w-4 h-4 text-emerald-600" />
                      {selectedTool.batteryHealthPct}% Optimal
                    </p>
                  </div>
                </div>
              </div>

              {/* Calibration Traceability Dossier */}
              <div className="mt-5 p-5 border border-gray-200 rounded-xl bg-white">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-3">
                  AERB & NABL Calibration Traceability
                </h3>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Primary Calibration Agency</span>
                    <p className="font-bold text-cyan-900 mt-0.5">{selectedTool.calibrationAgency}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Certificate Number</span>
                    <p className="font-mono font-bold text-gray-800 mt-0.5">{selectedTool.calibrationCertificateNo}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Last Calibration Date</span>
                    <p className="font-semibold text-gray-700 mt-0.5">{selectedTool.calibrationDate}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Next Calibration Due</span>
                    <p
                      className={`font-bold mt-0.5 ${
                        selectedTool.isLockedDueToCalibration ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      {selectedTool.calibrationDueDate}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 text-xs">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Check-Source Daily Verification:</span>
                  <p className="text-gray-700 mt-0.5 font-medium">{selectedTool.lastCheckSourceReading}</p>
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-200 rounded-2xl">
              Select an instrument on the left to view metrology & calibration status.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Renew Calibration Certificate */}
      {showRecalModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">Renew Calibration & Unlock Instrument</h3>
            <p className="text-xs text-gray-500 mb-4">Enter updated NABL/BARC calibration certificate details.</p>

            <form onSubmit={handleRecalibrate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Calibration Agency</label>
                <input
                  type="text"
                  value={recalForm.calibrationAgency}
                  onChange={(e) => setRecalForm({ ...recalForm, calibrationAgency: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Certificate Number</label>
                <input
                  type="text"
                  value={recalForm.calibrationCertificateNo}
                  onChange={(e) => setRecalForm({ ...recalForm, calibrationCertificateNo: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Calibration Date</label>
                  <input
                    type="date"
                    value={recalForm.calibrationDate}
                    onChange={(e) => setRecalForm({ ...recalForm, calibrationDate: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Next Due Date (2 Yrs)</label>
                  <input
                    type="date"
                    value={recalForm.calibrationDueDate}
                    onChange={(e) => setRecalForm({ ...recalForm, calibrationDueDate: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRecalModal(false)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-cyan-800 text-white text-xs font-semibold rounded-xl hover:bg-cyan-900"
                >
                  Submit & Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Enroll New Instrument */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">Enroll Standard QA Instrument</h3>
            <p className="text-xs text-gray-500 mb-4">Register new radiation detector or multi-function meter.</p>

            <form onSubmit={handleAddTool} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Tool Code</label>
                  <input
                    type="text"
                    value={addForm.toolCode}
                    onChange={(e) => setAddForm({ ...addForm, toolCode: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={addForm.category}
                    onChange={(e) => setAddForm({ ...addForm, category: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="MULTIMETER">QA Multi-Meter</option>
                    <option value="SURVEY_METER">Survey Meter</option>
                    <option value="ION_CHAMBER">Ion Chamber</option>
                    <option value="KVP_DIVIDER">kVp Divider</option>
                    <option value="APRON_TESTER">Apron Tester</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Instrument Name</label>
                <input
                  type="text"
                  value={addForm.name}
                  onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Manufacturer</label>
                  <input
                    type="text"
                    value={addForm.manufacturer}
                    onChange={(e) => setAddForm({ ...addForm, manufacturer: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Serial Number</label>
                  <input
                    type="text"
                    value={addForm.serialNo}
                    onChange={(e) => setAddForm({ ...addForm, serialNo: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Assigned Engineer</label>
                  <input
                    type="text"
                    value={addForm.assignedEngineer}
                    onChange={(e) => setAddForm({ ...addForm, assignedEngineer: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Current Location</label>
                  <input
                    type="text"
                    value={addForm.currentLocation}
                    onChange={(e) => setAddForm({ ...addForm, currentLocation: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-cyan-800 text-white text-xs font-semibold rounded-xl hover:bg-cyan-900"
                >
                  Enroll Instrument
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
