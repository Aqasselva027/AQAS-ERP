import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AerbAccreditationDossier, StaffCompetencyProfile } from '../types';
import {
  Award,
  ShieldCheck,
  FileCheck2,
  Users,
  CheckCircle2,
  AlertCircle,
  Plus,
  Send,
  Calendar,
  Building2,
  BookOpen,
  MapPin,
  Clock,
  Radio,
  X,
  FileText
} from 'lucide-react';

export const AerbAccreditationHub: React.FC = () => {
  const { token, user } = useAuth();
  const [dossier, setDossier] = useState<AerbAccreditationDossier | null>(null);
  const [staffList, setStaffList] = useState<StaffCompetencyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [filingStatus, setFilingStatus] = useState<'IDLE' | 'FILING' | 'SUCCESS'>('IDLE');

  const [staffForm, setStaffForm] = useState({
    name: '',
    designation: '',
    qualification: '',
    aerbApprovalNo: '',
    rsoLevel: 'FIELD_QA_ENGINEER' as any,
    annualDoseMsv: 0.25,
    lastRefresherCourse: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dossierRes, staffRes] = await Promise.all([
        fetch('/api/aerb-accreditation/dossier', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/aerb-accreditation/staff-competency', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (dossierRes.ok) {
        const d = await dossierRes.json();
        setDossier(d.item);
      }
      if (staffRes.ok) {
        const s = await staffRes.json();
        setStaffList(s.items || []);
      }
    } catch (err) {
      console.error('Failed to load AERB accreditation records', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/aerb-accreditation/staff-competency', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(staffForm)
      });
      if (res.ok) {
        setIsStaffModalOpen(false);
        fetchData();
        setStaffForm({
          name: '',
          designation: '',
          qualification: '',
          aerbApprovalNo: '',
          rsoLevel: 'FIELD_QA_ENGINEER',
          annualDoseMsv: 0.25,
          lastRefresherCourse: ''
        });
      }
    } catch (err) {
      console.error('Failed to add staff competency profile', err);
    }
  };

  const handleFileAnnualReturn = async () => {
    try {
      setFilingStatus('FILING');
      const res = await fetch('/api/aerb-accreditation/annual-return-sign', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setFilingStatus('SUCCESS');
        fetchData();
        setTimeout(() => setFilingStatus('IDLE'), 4000);
      }
    } catch (err) {
      console.error('Error filing annual return', err);
      setFilingStatus('IDLE');
    }
  };

  const isoRequirements = [
    { id: 'ISO-01', title: 'Calibration Traceability to National Standard (BARC)', status: 'COMPLIANT', ref: 'Clause 6.5' },
    { id: 'ISO-02', title: 'Measurement Uncertainty Budgeting for Dose & kVp', status: 'COMPLIANT', ref: 'Clause 7.6' },
    { id: 'ISO-03', title: 'Documented Standard Operating Procedures (SOPs)', status: 'COMPLIANT', ref: 'Clause 7.2' },
    { id: 'ISO-04', title: 'Environmental Control in Calibration Laboratory (22±2°C, 50% RH)', status: 'COMPLIANT', ref: 'Clause 6.3' },
    { id: 'ISO-05', title: 'Proficiency Testing / Inter-Laboratory Comparison (BARC RSSD)', status: 'COMPLIANT', ref: 'Clause 7.7' },
    { id: 'ISO-06', title: 'Personnel Competency Assessment & Annual Retraining', status: 'COMPLIANT', ref: 'Clause 6.2' },
    { id: 'ISO-07', title: 'Client Complaint & Root Cause Analysis Procedure', status: 'COMPLIANT', ref: 'Clause 7.9' },
    { id: 'ISO-08', title: 'Internal Audit & Annual Quality Management Review', status: 'COMPLIANT', ref: 'Clause 8.8' }
  ];

  return (
    <div id="aerb-accreditation-hub-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 shrink-0">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">AERB Recognition & Quality Manual Hub</h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                AERB / RSD / QA-ORG-082
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              AQAS Agency Accreditation compliance, statutory Annual Returns to AERB Southern Regional Regulatory Centre, ISO/IEC 17025:2017 readiness, and Medical Physicist personnel competencies.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="file-annual-return-btn"
            onClick={handleFileAnnualReturn}
            disabled={filingStatus === 'FILING'}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-xs transition-all cursor-pointer ${
              filingStatus === 'SUCCESS'
                ? 'bg-emerald-700 text-white'
                : 'bg-teal-800 text-white hover:bg-teal-900'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>
              {filingStatus === 'FILING'
                ? 'Submitting to AERB...'
                : filingStatus === 'SUCCESS'
                ? 'Annual Return Filed!'
                : 'File AERB Annual Return'}
            </span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-800 border-t-transparent mb-3" />
          <p className="text-sm font-medium text-gray-600">Loading statutory accreditation records...</p>
        </div>
      ) : dossier ? (
        <>
          {/* Recognition Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-gray-500 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider">AERB Recognition Certificate</span>
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="font-mono text-sm font-bold text-teal-900 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 inline-block mb-2">
                  {dossier.accreditationNo}
                </div>
                <div className="text-xs text-gray-600 space-y-1 mt-2">
                  <p><span className="font-semibold text-gray-800">Agency: </span>{dossier.agencyName}</p>
                  <p><span className="font-semibold text-gray-800">Recognition Validity: </span>{dossier.validFrom} to {dossier.validTo}</p>
                  <p><span className="font-semibold text-gray-800">Lead Radiation Officer: </span>{dossier.leadRadiationOfficer}</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Active & Authorized
                </span>
                <span className="text-gray-400">Renewal in 2028</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-gray-500 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider">ISO/IEC 17025 Readiness</span>
                  <BookOpen className="w-5 h-5 text-teal-800" />
                </div>
                <div className="text-3xl font-black text-gray-900">
                  {dossier.iso17025ReadinessScore}%
                </div>
                <p className="text-xs text-teal-800 font-medium mt-1">
                  General requirements for testing & calibration laboratories
                </p>
                <div className="text-xs text-gray-500 mt-3 space-y-1">
                  <p><span className="font-semibold text-gray-700">BARC PT Round: </span>{dossier.lastBARCPTRoundResult.replace(/_/g, ' ')}</p>
                  <p><span className="font-semibold text-gray-700">Equipment Calibrated: </span>{dossier.totalQACertifiedPastYear} Diagnostic Units</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500 flex items-center justify-between">
                <span>Annual Audit: <strong>Passed</strong></span>
                <span className="text-emerald-700 font-bold">NABL Ready</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-gray-500 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider">Authorized State Jurisdiction</span>
                  <MapPin className="w-5 h-5 text-teal-800" />
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {dossier.jurisdictionStates.map((state, idx) => (
                    <span key={idx} className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-800 border border-gray-200">
                      {state}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-gray-600">
                  Authorized for Diagnostic X-ray Quality Assurance, C-Arm, Cath Lab, Dental CBCT, Mammography, and CT Scanners.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500 flex items-center justify-between">
                <span>Annual Return: <strong className="text-emerald-700">{dossier.annualReturnStatus.replace(/_/g, ' ')}</strong></span>
                <span>{dossier.annualReturnSubmissionDate}</span>
              </div>
            </div>
          </div>

          {/* Staff Competency Matrix */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-teal-800" />
                  <span>Medical Physicist & Technical Personnel Competency Matrix</span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  AERB-approved personnel, BARC DipRP qualifications, RSO Level-III certifications, and annual TLD dosimetry records.
                </p>
              </div>
              <button
                id="add-staff-btn"
                onClick={() => setIsStaffModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-bold hover:bg-teal-100 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Personnel Profile</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
                <thead className="bg-gray-50 font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Employee ID & Name</th>
                    <th className="py-3 px-4">Designation</th>
                    <th className="py-3 px-4">Educational Qualification</th>
                    <th className="py-3 px-4">AERB Approval #</th>
                    <th className="py-3 px-4">RSO Tier</th>
                    <th className="py-3 px-4">Annual Dose (mSv)</th>
                    <th className="py-3 px-4">Last Refresher CME</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {staffList.map(staff => (
                    <tr key={staff.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-gray-900">{staff.name}</div>
                        <div className="text-[10px] text-gray-500 font-mono">{staff.empId}</div>
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-700">{staff.designation}</td>
                      <td className="py-3 px-4 text-gray-600">{staff.qualification}</td>
                      <td className="py-3 px-4 font-mono font-bold text-teal-900">{staff.aerbApprovalNo}</td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                          {staff.rsoLevel.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-gray-800">
                        {staff.annualDoseMsv} mSv
                        <span className="text-[10px] text-gray-400 block font-normal">&lt; 20 mSv Limit</span>
                      </td>
                      <td className="py-3 px-4 text-gray-500">{staff.lastRefresherCourse}</td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" /> Certified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ISO/IEC 17025 Quality Manual Requirements */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-1">
              <BookOpen className="w-5 h-5 text-teal-800" />
              <span>ISO/IEC 17025:2017 & AERB Quality Manual Audit Verification</span>
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Core statutory clauses audited for technical competence and valid test results under AERB recognition criteria.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {isoRequirements.map(req => (
                <div key={req.id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-teal-800 uppercase font-mono mr-2">{req.ref}</span>
                    <span className="text-xs font-bold text-gray-800">{req.title}</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0 ml-2">
                    Verified
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {/* Add Staff Modal */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Add Technical Personnel Profile</h3>
              <button
                onClick={() => setIsStaffModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. K. Ramesh"
                  value={staffForm.name}
                  onChange={e => setStaffForm({ ...staffForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Designation *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Medical Physicist / QA Engineer"
                  value={staffForm.designation}
                  onChange={e => setStaffForm({ ...staffForm, designation: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Educational Qualification *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. M.Sc Medical Physics, DipRP (BARC)"
                  value={staffForm.qualification}
                  onChange={e => setStaffForm({ ...staffForm, qualification: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">AERB Approval No.</label>
                  <input
                    type="text"
                    placeholder="e.g. AERB/RSD/MP/2024/092"
                    value={staffForm.aerbApprovalNo}
                    onChange={e => setStaffForm({ ...staffForm, aerbApprovalNo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">RSO Certification Tier</label>
                  <select
                    value={staffForm.rsoLevel}
                    onChange={e => setStaffForm({ ...staffForm, rsoLevel: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  >
                    <option value="RSO_LEVEL_III_MEDICAL">RSO Level-III (Medical)</option>
                    <option value="RSO_LEVEL_I_DIAGNOSTIC">RSO Level-I (Diagnostic)</option>
                    <option value="FIELD_QA_ENGINEER">Field QA Engineer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Annual Dose (mSv)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={staffForm.annualDoseMsv}
                    onChange={e => setStaffForm({ ...staffForm, annualDoseMsv: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Last CME / Refresher Date</label>
                  <input
                    type="text"
                    placeholder="e.g. 2026-01-15 (AMPI CME)"
                    value={staffForm.lastRefresherCourse}
                    onChange={e => setStaffForm({ ...staffForm, lastRefresherCourse: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsStaffModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
