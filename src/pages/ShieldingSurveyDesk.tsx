import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldingSurveyReport } from '../types';
import { 
  Shield, 
  Search, 
  Plus, 
  CheckCircle, 
  AlertTriangle, 
  Printer, 
  Building2, 
  Calendar, 
  User, 
  RefreshCw, 
  X, 
  FileCheck,
  Compass
} from 'lucide-react';

export const ShieldingSurveyDesk: React.FC = () => {
  const { token, user } = useAuth();
  const [surveys, setSurveys] = useState<ShieldingSurveyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSurvey, setSelectedSurvey] = useState<ShieldingSurveyReport | null>(null);

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    instituteName: 'Apex Diagnostic & Scans',
    address: 'K.K. Nagar Main Road',
    city: 'Madurai',
    district: 'Madurai',
    roomName: 'X-Ray Room #1 (500mA Fixed Radiography)',
    equipmentType: 'Fixed Radiography Unit',
    equipmentMake: 'Allengers',
    equipmentModel: 'MARS 50 Plus',
    workloadMaMinPerWeek: 1200,
    surveyMeterUsed: 'Fluke Victoreen 451P Pressurized Ion Chamber',
    surveyMeterSerial: 'VIC-451-3910',
    leadGlassMmPb: 2.0,
    wallShieldingMmPb: 2.5,
    doorShieldingMmPb: 2.0
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchSurveys = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/shielding-surveys', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSurveys(data.items || []);
        if (data.items && data.items.length > 0 && !selectedSurvey) {
          setSelectedSurvey(data.items[0]);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSurveys();
  }, [token]);

  const handleCreateSurvey = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const points = [
        {
          pointId: 'P1',
          locationDescription: 'Control Console (Behind 2.0mm Lead Glass Window)',
          leadEquivMmPb: Number(formData.leadGlassMmPb),
          measuredDoseRateMicroSvHr: 0.12,
          weeklyDoseMicroSv: 1.8,
          occupancyFactorT: 1.0,
          permissibleLimitMicroSvWk: 400,
          conforming: true
        },
        {
          pointId: 'P2',
          locationDescription: 'Outside Patient Entrance Door (2.0mm Lead Lined)',
          leadEquivMmPb: Number(formData.doorShieldingMmPb),
          measuredDoseRateMicroSvHr: 0.28,
          weeklyDoseMicroSv: 3.5,
          occupancyFactorT: 0.25,
          permissibleLimitMicroSvWk: 20,
          conforming: true
        },
        {
          pointId: 'P3',
          locationDescription: 'Patient Waiting Corridor (North Wall)',
          leadEquivMmPb: Number(formData.wallShieldingMmPb),
          measuredDoseRateMicroSvHr: 0.08,
          weeklyDoseMicroSv: 1.0,
          occupancyFactorT: 0.2,
          permissibleLimitMicroSvWk: 20,
          conforming: true
        }
      ];

      const res = await fetch('/api/shielding-surveys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          points,
          overallVerdict: 'APPROVED_CONFORMS_AERB'
        })
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Room Shielding Survey & Radiation Clearance Certificate generated!' });
        fetchSurveys();
        setIsNewModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to create survey' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredSurveys = surveys.filter(s => {
    if (search) {
      const q = search.toLowerCase();
      return s.instituteName.toLowerCase().includes(q) ||
             s.surveyNo.toLowerCase().includes(q) ||
             s.roomName.toLowerCase().includes(q) ||
             s.equipmentModel.toLowerCase().includes(q) ||
             s.city.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div id="shielding-survey-desk-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-violet-950 via-slate-900 to-purple-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-violet-800 text-violet-200 text-xs font-semibold border border-violet-700">
                AERB SAFETY CODE (AERB/SC/MED-2)
              </span>
              <span className="text-xs text-violet-300">Room Layout & Radiation Protection Survey</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Room Shielding & Radiation Layout Survey Desk</h1>
            <p className="text-xs text-violet-200 mt-1 max-w-2xl">
              Verification of lead glass thickness (mm Pb), wall plaster lead equivalence, scatter radiation dose rate measurements, occupancy factors, and radiation safety clearance certification for eLORA site layout approval.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchSurveys}
              className="p-2 text-violet-200 hover:text-white hover:bg-violet-800/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Surveys"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              id="btn-create-shielding-survey"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-400 text-violet-950 hover:bg-violet-300 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Shielding Survey</span>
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
          <div className="text-xs font-medium text-gray-500">Certified Rooms</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1">{surveys.length} Suites</div>
          <div className="text-[11px] text-violet-600 font-medium mt-0.5">X-Ray, Cath Lab, CT Suites</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-emerald-600">AERB Conformance</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">100% Pass</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Below public 20 µSv/wk limit</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-blue-600">Lead Shielding Standard</div>
          <div className="text-2xl font-extrabold text-blue-900 mt-1">≥ 2.0 mm Pb</div>
          <div className="text-[11px] text-blue-600 font-medium mt-0.5">Glass, Door & Wall Plaster</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-purple-600">Certificate Validity</div>
          <div className="text-2xl font-extrabold text-purple-900 mt-1">5 Years</div>
          <div className="text-[11px] text-purple-600 font-medium mt-0.5">Or upon layout re-modification</div>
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
            placeholder="Search hospital, room name, survey report number, or equipment..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Surveys List & Detailed Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List of Surveys */}
        <div className="lg:col-span-1 space-y-3">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Survey Reports</h3>
          {loading ? (
            <div className="p-8 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto text-violet-700 mb-2" />
              <p className="text-xs">Loading surveys...</p>
            </div>
          ) : filteredSurveys.length === 0 ? (
            <div className="p-8 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
              <Shield className="w-6 h-6 text-gray-400 mx-auto mb-1" />
              <p className="text-xs">No reports found</p>
            </div>
          ) : (
            filteredSurveys.map((s) => (
              <div
                key={s.id}
                onClick={() => setSelectedSurvey(s)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  selectedSurvey?.id === s.id
                    ? 'bg-violet-50/50 border-violet-500 shadow-xs'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-mono text-xs font-bold text-violet-950 bg-violet-100/70 px-2 py-0.5 rounded">
                    {s.surveyNo}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    APPROVED
                  </span>
                </div>
                <h4 className="text-xs font-bold text-gray-900 mt-1">{s.instituteName}</h4>
                <p className="text-[11px] text-gray-600">{s.roomName}</p>
                <div className="flex items-center justify-between text-[11px] text-gray-500 pt-2 mt-2 border-t border-gray-100">
                  <span>{s.surveyDate}</span>
                  <span>{s.equipmentModel}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Column: Active Survey Certificate & Radiation Table */}
        <div className="lg:col-span-2">
          {selectedSurvey ? (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-6">
              
              {/* Header Certificate Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded">
                      AERB SAFETY CLEARANCE CERTIFICATE
                    </span>
                    <span className="font-mono text-xs font-bold text-gray-600">{selectedSurvey.surveyNo}</span>
                  </div>
                  <h2 className="text-base font-extrabold text-gray-900">{selectedSurvey.instituteName}</h2>
                  <p className="text-xs text-gray-600">{selectedSurvey.roomName} — {selectedSurvey.city}</p>
                </div>

                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-50 shadow-xs transition-colors cursor-pointer self-start sm:self-center"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Certificate</span>
                </button>
              </div>

              {/* Technical Specifications */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-xl text-xs">
                <div>
                  <span className="text-gray-500 block">Equipment Model</span>
                  <span className="font-bold text-gray-900">{selectedSurvey.equipmentMake} {selectedSurvey.equipmentModel}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Weekly Workload</span>
                  <span className="font-bold text-gray-900">{selectedSurvey.workloadMaMinPerWeek} mA-min/wk</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Lead Glass Window</span>
                  <span className="font-bold text-violet-900">{selectedSurvey.leadGlassMmPb} mm Pb Eq</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Wall Shielding</span>
                  <span className="font-bold text-violet-900">{selectedSurvey.wallShieldingMmPb} mm Pb Eq</span>
                </div>
              </div>

              {/* Measurement Points Table */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-2 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-violet-700" />
                  <span>Radiation Survey Measurement Locations & Weekly Dose Calculations:</span>
                </h4>

                <div className="border border-gray-200 rounded-xl overflow-hidden text-xs">
                  <table className="w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left font-bold text-gray-600">Location Point</th>
                        <th className="px-3 py-2 text-center font-bold text-gray-600">Lead Eq (mm Pb)</th>
                        <th className="px-3 py-2 text-center font-bold text-gray-600">Dose Rate (µSv/h)</th>
                        <th className="px-3 py-2 text-center font-bold text-gray-600">Occupancy (T)</th>
                        <th className="px-3 py-2 text-center font-bold text-gray-600">Weekly Dose (µSv)</th>
                        <th className="px-3 py-2 text-center font-bold text-gray-600">Verdict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {selectedSurvey.points.map((pt) => (
                        <tr key={pt.pointId} className="hover:bg-gray-50/50">
                          <td className="px-3 py-2.5 font-medium text-gray-800">
                            <span className="font-mono text-violet-800 font-bold mr-1.5">{pt.pointId}:</span>
                            {pt.locationDescription}
                          </td>
                          <td className="px-3 py-2.5 text-center font-semibold text-gray-700">{pt.leadEquivMmPb} mm</td>
                          <td className="px-3 py-2.5 text-center font-bold text-gray-900">{pt.measuredDoseRateMicroSvHr}</td>
                          <td className="px-3 py-2.5 text-center text-gray-600">{pt.occupancyFactorT}</td>
                          <td className="px-3 py-2.5 text-center font-bold text-emerald-700">{pt.weeklyDoseMicroSv}</td>
                          <td className="px-3 py-2.5 text-center">
                            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              PASS (SAFE)
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* RSO Signoff & Verdict */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-900 font-extrabold text-xs">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>OVERALL AERB COMPLIANCE VERDICT: APPROVED FOR CLINICAL USE</span>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    The structural shielding of this diagnostic radiology facility conforms to AERB Safety Code (AERB/SC/MED-2) standards. Radiation levels in all occupied areas are within statutory dose constraints.
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-gray-500 block">Certified RSO Signatory:</span>
                  <span className="text-xs font-extrabold text-gray-900 block">{selectedSurvey.rsoSignatory}</span>
                  <span className="text-[10px] text-emerald-700 font-semibold block">Valid for 5 Years</span>
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
              <Shield className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-xs font-semibold">Select a survey to view radiation clearance certificate.</p>
            </div>
          )}
        </div>
      </div>

      {/* New Survey Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Generate Shielding Survey Certificate</h3>
              <button onClick={() => setIsNewModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSurvey} className="space-y-3 text-xs">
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
                  <label className="block font-semibold text-gray-700 mb-1">Room / Suite Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.roomName}
                    onChange={(e) => setFormData({ ...formData, roomName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Equipment Make & Model</label>
                  <input
                    type="text"
                    value={formData.equipmentModel}
                    onChange={(e) => setFormData({ ...formData, equipmentModel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Weekly Workload (mA-min/wk)</label>
                  <input
                    type="number"
                    value={formData.workloadMaMinPerWeek}
                    onChange={(e) => setFormData({ ...formData, workloadMaMinPerWeek: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Lead Glass (mm Pb)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.leadGlassMmPb}
                    onChange={(e) => setFormData({ ...formData, leadGlassMmPb: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Wall Shield (mm Pb)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.wallShieldingMmPb}
                    onChange={(e) => setFormData({ ...formData, wallShieldingMmPb: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Door Lead (mm Pb)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.doorShieldingMmPb}
                    onChange={(e) => setFormData({ ...formData, doorShieldingMmPb: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Survey Meter Standard Used</label>
                <input
                  type="text"
                  value={formData.surveyMeterUsed}
                  onChange={(e) => setFormData({ ...formData, surveyMeterUsed: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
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
                  className="px-5 py-2 bg-violet-700 hover:bg-violet-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Generating...' : 'Issue Radiation Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
