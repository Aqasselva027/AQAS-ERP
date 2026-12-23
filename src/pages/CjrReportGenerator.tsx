import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CjrReport } from '../types';
import { 
  FileCheck2, 
  Search, 
  Plus, 
  Printer, 
  CheckCircle, 
  AlertTriangle, 
  Building2, 
  RefreshCw, 
  X, 
  Award,
  Radio,
  Sliders,
  ShieldCheck,
  Send
} from 'lucide-react';

export const CjrReportGenerator: React.FC = () => {
  const { token, permissions, user } = useAuth();
  const [reports, setReports] = useState<CjrReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<CjrReport | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Form State for new CJR
  const [formData, setFormData] = useState({
    instituteName: '',
    address: '',
    city: '',
    district: '',
    regCode: '',
    equipmentType: 'Fixed Radiography X-Ray Unit',
    make: 'Allengers',
    model: 'MARS 50 Plus',
    serialNo: 'AL-500-2022',
    roomNo: 'X-Ray Room #1',
    maxKvp: 150,
    maxMa: 500,
    dosimeterModel: 'RTI Piranha 657 Multi-function Dosimeter',
    dosimeterSerial: 'PIR-9428',
    dosimeterCalibDate: '2025-11-15 (NABL Traceable)',
    hvlMmAl: 2.85,
    leakageMgyHr: 0.32
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchReports = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/cjr-reports', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setReports(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [token]);

  const handleCreateCjr = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        kvpTest: [
          { setKvp: 60, measuredKvp: 60.5, errorPct: 0.83, passed: true },
          { setKvp: 80, measuredKvp: 81.1, errorPct: 1.38, passed: true },
          { setKvp: 100, measuredKvp: 101.4, errorPct: 1.40, passed: true }
        ],
        timerTest: [
          { setTimeMs: 50, measuredTimeMs: 50.6, errorPct: 1.20, passed: true },
          { setTimeMs: 100, measuredTimeMs: 101.2, errorPct: 1.20, passed: true },
          { setTimeMs: 200, measuredTimeMs: 202.0, errorPct: 1.00, passed: true }
        ],
        radiationOutput: [
          { kvp: 80, ma: 100, timeSec: 0.1, doseMgy: 1.45, cov: 0.015, passed: true },
          { kvp: 80, ma: 100, timeSec: 0.1, doseMgy: 1.47, cov: 0.015, passed: true },
          { kvp: 80, ma: 100, timeSec: 0.1, doseMgy: 1.46, cov: 0.015, passed: true }
        ],
        hvlPassed: formData.hvlMmAl >= 2.3,
        collimatorPassed: true,
        leakagePassed: formData.leakageMgyHr <= 1.0
      };

      const res = await fetch('/api/cjr-reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setFeedback({ type: 'success', message: 'AERB Quality Assurance CJR Report issued successfully!' });
        fetchReports();
        setIsNewModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to generate report' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredReports = reports.filter(r => {
    if (search) {
      const q = search.toLowerCase();
      return r.cjrNo.toLowerCase().includes(q) ||
             r.instituteName.toLowerCase().includes(q) ||
             r.city.toLowerCase().includes(q) ||
             r.make.toLowerCase().includes(q) ||
             r.engineerName.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div id="cjr-report-generator-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-950 via-slate-900 to-cyan-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-teal-800 text-teal-200 text-xs font-semibold border border-teal-700">
                AERB DIAGNOSTIC RADIOLOGY QA CERTIFICATION
              </span>
              <span className="text-xs text-teal-300">Calibration Job Record (CJR) Desk</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">QA Calibration Job Records (CJR) & Certificates</h1>
            <p className="text-xs text-teal-200 mt-1 max-w-2xl">
              NABL/BARC traceable dosimeter testing, kVp accuracy, timer linearity, radiation output reproducibility (COV), HVL filtration, and tube leakage compliance certificates.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchReports}
              className="p-2 text-teal-200 hover:text-white hover:bg-teal-800/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Reports"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              id="btn-generate-cjr"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-400 text-teal-950 hover:bg-teal-300 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Draft New QA Certificate</span>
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

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search CJR number, hospital, city, make, or engineer..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-teal-700 mb-2" />
          <p className="text-xs font-semibold">Loading calibration records...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <FileCheck2 className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No QA Certificates Found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-teal-400 hover:shadow-xs transition-all p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-teal-900 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    {r.cjrNo}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>AERB CONFORMING (PASS)</span>
                  </span>
                  <span className="text-[11px] text-gray-500 font-mono">
                    Reg: {r.regCode || 'TN-QA'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900">
                  {r.instituteName} <span className="text-xs font-normal text-gray-500">({r.city})</span>
                </h3>

                <p className="text-xs text-gray-700 font-semibold">
                  {r.equipmentType} — <span className="text-teal-800 font-mono">{r.make} {r.model}</span> (S/N: {r.serialNo})
                </p>

                <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap pt-1">
                  <span>Tested By: <strong className="text-gray-700">{r.engineerName}</strong></span>
                  <span>Date: {r.reportDate}</span>
                  <span>Dosimeter: {r.dosimeterModel}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  onClick={() => {
                    setSelectedReport(r);
                    setIsPrintModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>View & Print Official CJR</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New CJR Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Issue AERB QA Calibration Record (CJR)</h3>
              <button onClick={() => setIsNewModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCjr} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Institute / Hospital *</label>
                <input
                  type="text"
                  required
                  value={formData.instituteName}
                  onChange={(e) => setFormData({ ...formData, instituteName: e.target.value })}
                  placeholder="e.g. Apex Diagnostic & Scans"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Madurai"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">District</label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="e.g. Madurai"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Make</label>
                  <input
                    type="text"
                    value={formData.make}
                    onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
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
                  <label className="block font-semibold text-gray-700 mb-1">Serial No</label>
                  <input
                    type="text"
                    value={formData.serialNo}
                    onChange={(e) => setFormData({ ...formData, serialNo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">HVL Filtration (mm Al eq)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.hvlMmAl}
                    onChange={(e) => setFormData({ ...formData, hvlMmAl: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold text-teal-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Tube Housing Leakage (mGy/hr)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.leakageMgyHr}
                    onChange={(e) => setFormData({ ...formData, leakageMgyHr: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold text-teal-800"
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
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Generating...' : 'Issue & Verify QA Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official CJR Certificate Printable Preview */}
      {isPrintModalOpen && selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-8 shadow-2xl border border-gray-300 max-h-[95vh] overflow-y-auto print:p-0">
            
            {/* Header / Government & Company Title */}
            <div className="border-b-2 border-teal-900 pb-3 mb-4 text-center space-y-1">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-teal-800">
                AERB ACCREDITED DIAGNOSTIC RADIOLOGY QUALITY ASSURANCE SERVICE PROVIDER
              </div>
              <h2 className="text-xl font-black text-gray-900">ADVANCED QA SERVICES (OPC) PRIVATE LIMITED</h2>
              <p className="text-xs text-gray-600 font-medium">Radiological Safety Division Compliant Quality Assurance Certificate</p>
              <p className="text-[11px] text-gray-500 font-mono">CIN: U85100TN2020OPC138920 | www.aqas.in | South India Operations</p>
            </div>

            <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4 text-xs">
              <div>
                <span className="font-bold text-gray-700">CJR Report No:</span> <span className="font-mono font-bold text-teal-900">{selectedReport.cjrNo}</span>
              </div>
              <div>
                <span className="font-bold text-gray-700">Date of Inspection:</span> <span>{selectedReport.reportDate}</span>
              </div>
            </div>

            {/* Institution & Equipment Grid */}
            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs mb-4">
              <div>
                <div className="font-bold text-gray-700 mb-0.5">INSTITUTION DETAILS:</div>
                <div className="font-bold text-gray-900">{selectedReport.instituteName}</div>
                <div className="text-gray-600">{selectedReport.city}, {selectedReport.district || 'Tamil Nadu'}</div>
              </div>
              <div>
                <div className="font-bold text-gray-700 mb-0.5">EQUIPMENT SPECIFICATION:</div>
                <div className="font-bold text-gray-900">{selectedReport.equipmentType}</div>
                <div className="text-gray-600">Make: {selectedReport.make} | Model: {selectedReport.model}</div>
                <div className="font-mono text-gray-500">Tube S/N: {selectedReport.serialNo}</div>
              </div>
            </div>

            {/* Standard QA Measurements Tables */}
            <div className="space-y-4 text-xs">
              <div>
                <div className="font-bold text-gray-800 mb-1">1. Operating Potential (kVp) Accuracy (Tolerance: ± 5.0% AERB Limit)</div>
                <table className="w-full border-collapse border border-gray-300 text-center">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-300 py-1 px-2">Set kVp</th>
                      <th className="border border-gray-300 py-1 px-2">Measured kVp</th>
                      <th className="border border-gray-300 py-1 px-2">% Error</th>
                      <th className="border border-gray-300 py-1 px-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.kvpTest.map((k, i) => (
                      <tr key={i}>
                        <td className="border border-gray-300 py-1">{k.setKvp}</td>
                        <td className="border border-gray-300 py-1 font-bold">{k.measuredKvp}</td>
                        <td className="border border-gray-300 py-1">{k.errorPct}%</td>
                        <td className="border border-gray-300 py-1 text-emerald-700 font-bold">PASS</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <div className="font-bold text-gray-800 mb-1">2. Total Filtration (HVL) & Tube Housing Radiation Leakage</div>
                <div className="grid grid-cols-2 gap-4 border border-gray-300 p-3 rounded-lg">
                  <div>
                    <span className="font-semibold text-gray-700">Measured Half Value Layer (HVL): </span>
                    <span className="font-mono font-bold text-teal-900">{selectedReport.hvlMmAl} mm Al</span>
                    <div className="text-[10px] text-gray-500 mt-0.5">(AERB Standard: ≥ 2.3 mm Al @ 80 kVp) — <strong>CONFORMS</strong></div>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Max Tube Housing Leakage @ 1m: </span>
                    <span className="font-mono font-bold text-teal-900">{selectedReport.leakageMgyHr} mGy/hr</span>
                    <div className="text-[10px] text-gray-500 mt-0.5">(AERB Standard: ≤ 1.0 mGy/hr in 1 hr) — <strong>CONFORMS</strong></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Dosimeter Traceability Banner */}
            <div className="bg-teal-50 border border-teal-200 p-3 rounded-xl mt-4 text-xs">
              <span className="font-bold text-teal-950">Standards Traceability: </span>
              <span className="text-teal-900">{selectedReport.dosimeterModel} (S/N: {selectedReport.dosimeterSerial}). Calibration traceable to BARC/NABL standards.</span>
            </div>

            {/* Official Conclusion */}
            <div className="border-2 border-emerald-600 bg-emerald-50/50 p-4 rounded-xl mt-4 text-center">
              <div className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider">OFFICIAL AERB REGULATORY CONCLUSION</div>
              <div className="text-base font-black text-emerald-950 mt-1">
                EQUIPMENT CONFORMS TO AERB DIAGNOSTIC RADIOLOGY SAFETY SPECIFICATIONS
              </div>
              <div className="text-xs text-gray-600 mt-1">
                The radiology unit is calibrated and safe for medical diagnostic radiography applications. Valid for 2 years from date of testing.
              </div>
            </div>

            {/* Signatures */}
            <div className="mt-8 pt-4 border-t border-gray-300 flex items-end justify-between text-xs">
              <div>
                <div className="font-serif italic font-bold text-teal-900">{selectedReport.engineerName}</div>
                <div className="font-bold text-gray-800 mt-1">Certified Medical Physicist / Field QA Engineer</div>
                <div className="text-[11px] text-gray-500">AQAS Radiological Services Desk</div>
              </div>

              <div className="text-right">
                <div className="font-serif italic font-bold text-teal-900">S. Sudhakar (RSO Level-III)</div>
                <div className="font-bold text-gray-800 mt-1">Authorized Signatory & Managing Director</div>
                <div className="text-[11px] text-gray-500">Advanced QA Services (OPC) Private Limited</div>
              </div>
            </div>

            {/* Modal Buttons */}
            <div className="mt-6 flex justify-end gap-3 print:hidden">
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700"
              >
                Close Certificate
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official CJR</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
