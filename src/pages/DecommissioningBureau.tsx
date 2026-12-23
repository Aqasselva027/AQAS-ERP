import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { DecommissioningRecord } from '../types';
import {
  Trash2,
  ShieldAlert,
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  Plus,
  Printer,
  Calendar,
  Building2,
  Radio,
  Clock,
  X,
  FileText,
  Flame,
  Award
} from 'lucide-react';

export const DecommissioningBureau: React.FC = () => {
  const { token, user } = useAuth();
  const [records, setRecords] = useState<DecommissioningRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewingCertificate, setViewingCertificate] = useState<DecommissioningRecord | null>(null);

  const [createForm, setCreateForm] = useState({
    hospitalName: 'Devadoss Multi-Speciality Hospital, Madurai',
    city: 'Madurai',
    equipmentModel: 'Wipro GE CT/e Single Slice CT Scanner',
    equipmentType: 'Computed Tomography Scanner',
    serialNumber: 'GE-CTE-1998-042',
    tubeInsertSerialNumber: 'Varian GS-2072 / 99120',
    installedYear: 2004,
    notes: 'Tube vacuum destruction and mineral transformer oil disposal required.'
  });

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/decommissioning/records', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRecords(data.items || []);
      }
    } catch (err) {
      console.error('Failed to load decommissioning records', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/decommissioning/records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(createForm)
      });
      if (res.ok) {
        setIsCreateModalOpen(false);
        fetchRecords();
      }
    } catch (err) {
      console.error('Error creating record', err);
    }
  };

  const handleToggleStep = async (recordId: string, stepName: string, currentValue: boolean) => {
    try {
      const res = await fetch(`/api/decommissioning/records/${recordId}/step`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ step: stepName, value: !currentValue })
      });
      if (res.ok) {
        fetchRecords();
      }
    } catch (err) {
      console.error('Error toggling step', err);
    }
  };

  const completedCount = records.filter(r => r.status === 'COMPLETED_SAFE_SCRAP').length;

  return (
    <div id="decommissioning-bureau-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-800 shrink-0">
            <Trash2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Decommissioning & Radiation Source Disposal Bureau</h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300">
                AERB Form MED-6 Protocol
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Mandatory statutory protocols for safe retirement, vacuum tube puncture destruction, transformer oil hazardous disposal, lead recycling certification, and eLORA de-registration.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="initiate-decomm-btn"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Initiate Decommissioning Docket</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Dockets</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-black text-gray-900">{records.length - completedCount}</div>
          <p className="text-xs text-amber-700 font-medium mt-1">Pending physical destruction</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Certified Safe Scrap</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-700">{completedCount}</div>
          <p className="text-xs text-emerald-700 font-medium mt-1">Full certificates issued</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">eLORA De-Registrations</span>
            <FileCheck2 className="w-5 h-5 text-teal-700" />
          </div>
          <div className="text-3xl font-black text-teal-800">
            {records.filter(r => r.stepEloraDecommissionNoticeFiled).length}
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">Notices filed with AERB</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Lead Recycled Certified</span>
            <ShieldAlert className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-3xl font-black text-indigo-700">
            {records.filter(r => r.stepLeadRecycledCertified).length}
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">Authorized green salvage</p>
        </div>
      </div>

      {/* Main Records List */}
      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-800 border-t-transparent mb-3" />
            <p className="text-sm font-medium text-gray-600">Loading decommissioning dockets...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {records.map(rec => {
              const completedSteps = [
                rec.stepTubeEnvelopePunctured,
                rec.stepOilDrainedAndDisposed,
                rec.stepLeadRecycledCertified,
                rec.stepEloraDecommissionNoticeFiled
              ].filter(Boolean).length;

              return (
                <div
                  key={rec.id}
                  className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                            {rec.caseNumber}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              rec.status === 'COMPLETED_SAFE_SCRAP'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {rec.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mt-1">{rec.equipmentModel}</h3>
                        <p className="text-xs text-gray-500">
                          {rec.hospitalName} • {rec.city} • Installed {rec.installedYear} (Decommissioned: {rec.decommissionDate})
                        </p>
                      </div>

                      <div className="text-right">
                        {rec.safeScrapCertificateNo ? (
                          <div>
                            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Certificate Issued</span>
                            <span className="font-mono font-bold text-xs text-gray-900">{rec.safeScrapCertificateNo}</span>
                            <button
                              onClick={() => setViewingCertificate(rec)}
                              className="mt-1 px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-lg hover:bg-emerald-100 flex items-center gap-1 cursor-pointer"
                            >
                              <FileCheck2 className="w-3.5 h-3.5" />
                              <span>View Certificate</span>
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs text-gray-500">
                            Checklist Progress: <strong>{completedSteps}/4 complete</strong>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Machine Specs */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs text-gray-700 mb-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-gray-400 block">Machine Serial #</span>
                        <span className="font-mono font-bold">{rec.serialNumber}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-gray-400 block">Tube Insert Serial #</span>
                        <span className="font-mono font-bold">{rec.tubeInsertSerialNumber}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-gray-400 block">Supervising Physicist</span>
                        <span className="font-semibold text-gray-900">{rec.assignedPhysicist}</span>
                      </div>
                    </div>

                    {/* Statutory Checklist */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                        AERB Form MED-6 Mandatory Destruction Steps:
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => handleToggleStep(rec.id, 'stepTubeEnvelopePunctured', rec.stepTubeEnvelopePunctured)}
                          className={`p-3 rounded-xl border text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                            rec.stepTubeEnvelopePunctured
                              ? 'bg-emerald-50/60 border-emerald-300'
                              : 'bg-white border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-gray-900 flex items-center gap-1.5">
                              <span>1. Tube Vacuum Destruction</span>
                            </div>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              X-ray tube glass envelope mechanically punctured; cathode & anode rendered permanently inoperable.
                            </p>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              rec.stepTubeEnvelopePunctured ? 'bg-emerald-600 text-white' : 'border border-gray-300'
                            }`}
                          >
                            {rec.stepTubeEnvelopePunctured && <CheckCircle2 className="w-4 h-4" />}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStep(rec.id, 'stepOilDrainedAndDisposed', rec.stepOilDrainedAndDisposed)}
                          className={`p-3 rounded-xl border text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                            rec.stepOilDrainedAndDisposed
                              ? 'bg-emerald-50/60 border-emerald-300'
                              : 'bg-white border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-gray-900 flex items-center gap-1.5">
                              <span>2. Dielectric Oil Safe Disposal</span>
                            </div>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              Transformer insulating oil safely drained into sealed barrels & transferred to authorized hazardous recycler.
                            </p>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              rec.stepOilDrainedAndDisposed ? 'bg-emerald-600 text-white' : 'border border-gray-300'
                            }`}
                          >
                            {rec.stepOilDrainedAndDisposed && <CheckCircle2 className="w-4 h-4" />}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStep(rec.id, 'stepLeadRecycledCertified', rec.stepLeadRecycledCertified)}
                          className={`p-3 rounded-xl border text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                            rec.stepLeadRecycledCertified
                              ? 'bg-emerald-50/60 border-emerald-300'
                              : 'bg-white border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-gray-900 flex items-center gap-1.5">
                              <span>3. Lead Shielding Recycling</span>
                            </div>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              Collimator and housing lead shielding salvaged with PCB/AERB certified recycler documentation.
                            </p>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              rec.stepLeadRecycledCertified ? 'bg-emerald-600 text-white' : 'border border-gray-300'
                            }`}
                          >
                            {rec.stepLeadRecycledCertified && <CheckCircle2 className="w-4 h-4" />}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStep(rec.id, 'stepEloraDecommissionNoticeFiled', rec.stepEloraDecommissionNoticeFiled)}
                          className={`p-3 rounded-xl border text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                            rec.stepEloraDecommissionNoticeFiled
                              ? 'bg-emerald-50/60 border-emerald-300'
                              : 'bg-white border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-gray-900 flex items-center gap-1.5">
                              <span>4. eLORA Decommissioning Filing</span>
                            </div>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              Form MED-6 Decommissioning & Safe Disposal intimation submitted on AERB eLORA regulatory portal.
                            </p>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              rec.stepEloraDecommissionNoticeFiled ? 'bg-emerald-600 text-white' : 'border border-gray-300'
                            }`}
                          >
                            {rec.stepEloraDecommissionNoticeFiled && <CheckCircle2 className="w-4 h-4" />}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-gray-50 rounded-xl text-xs text-gray-600 border border-gray-100">
                      <strong>Docket Notes: </strong>{rec.notes}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Docket Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Initiate Decommissioning Docket</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRecord} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Hospital / Medical Center *</label>
                <input
                  type="text"
                  required
                  value={createForm.hospitalName}
                  onChange={e => setCreateForm({ ...createForm, hospitalName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">City / Location</label>
                  <input
                    type="text"
                    value={createForm.city}
                    onChange={e => setCreateForm({ ...createForm, city: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Installed Year</label>
                  <input
                    type="number"
                    value={createForm.installedYear}
                    onChange={e => setCreateForm({ ...createForm, installedYear: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Equipment Model *</label>
                  <input
                    type="text"
                    required
                    value={createForm.equipmentModel}
                    onChange={e => setCreateForm({ ...createForm, equipmentModel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Equipment Type</label>
                  <input
                    type="text"
                    value={createForm.equipmentType}
                    onChange={e => setCreateForm({ ...createForm, equipmentType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Machine Serial Number</label>
                  <input
                    type="text"
                    value={createForm.serialNumber}
                    onChange={e => setCreateForm({ ...createForm, serialNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tube Insert Serial #</label>
                  <input
                    type="text"
                    value={createForm.tubeInsertSerialNumber}
                    onChange={e => setCreateForm({ ...createForm, tubeInsertSerialNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Technical Disposal Notes</label>
                <textarea
                  rows={3}
                  value={createForm.notes}
                  onChange={e => setCreateForm({ ...createForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden text-[11px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Register Docket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Safe Scrap Certificate Modal */}
      {viewingCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl border-4 border-double border-teal-900 relative">
            <button
              onClick={() => setViewingCertificate(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Certificate Header */}
            <div className="text-center">
              <div className="inline-block p-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 mb-2">
                <Award className="w-8 h-8 mx-auto" />
              </div>

              <div className="font-serif tracking-wide text-xs text-teal-900 uppercase font-bold">
                Advanced QA Services (OPC) Private Limited
              </div>
              <div className="text-[11px] text-gray-500">
                AERB-Recognized Service Agency • South India Regulatory Directorate
              </div>

              <div className="my-6">
                <h2 className="text-2xl font-serif font-black text-gray-900 uppercase tracking-widest border-b border-teal-800 pb-2 inline-block">
                  Certificate of Safe Decommissioning & Scrap Disposal
                </h2>
                <div className="text-[11px] font-mono text-gray-500 mt-1">
                  Issued under AERB Safety Code (AERB/SC/MED-2) & Form MED-6
                </div>
              </div>

              <div className="text-left bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs space-y-2 mb-6">
                <p><span className="text-gray-500">Hospital Institute: </span><strong className="text-gray-900">{viewingCertificate.hospitalName}, {viewingCertificate.city}</strong></p>
                <p><span className="text-gray-500">Equipment Model: </span><strong className="text-gray-900">{viewingCertificate.equipmentModel} ({viewingCertificate.equipmentType})</strong></p>
                <p><span className="text-gray-500">Machine Serial Number: </span><span className="font-mono font-bold text-gray-800">{viewingCertificate.serialNumber}</span></p>
                <p><span className="text-gray-500">X-Ray Tube Insert Serial: </span><span className="font-mono font-bold text-gray-800">{viewingCertificate.tubeInsertSerialNumber}</span></p>
                <p><span className="text-gray-500">Decommission Date: </span><strong>{viewingCertificate.decommissionDate}</strong></p>
              </div>

              <p className="text-xs text-gray-700 leading-relaxed text-justify">
                This is to officially certify that the aforementioned diagnostic X-ray installation has been permanently dismantled and decommissioned in full accordance with statutory AERB guidelines. The X-ray tube vacuum envelope has been mechanically punctured and destroyed; the dielectric transformer oil has been safely removed as hazardous waste; and the shielding lead has been directed to authorized recycling channels. The equipment is permanently inoperable and safe for financial asset write-off and physical scrap clearance.
              </p>

              <div className="mt-8 pt-6 border-t border-gray-200 grid grid-cols-3 gap-4 text-center text-xs">
                <div>
                  <div className="font-mono text-[10px] text-gray-500">{viewingCertificate.safeScrapCertificateNo}</div>
                  <div className="font-bold text-gray-700 mt-0.5">Clearance Certificate #</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-gray-500">{viewingCertificate.caseNumber}</div>
                  <div className="font-bold text-gray-700 mt-0.5">AERB MED-6 Docket Ref</div>
                </div>
                <div>
                  <div className="font-serif italic font-bold text-teal-900 text-xs">{viewingCertificate.assignedPhysicist}</div>
                  <div className="font-bold text-gray-700 mt-0.5">Supervising Medical Physicist</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-gray-100">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-teal-800 text-white text-xs font-bold hover:bg-teal-900 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Scrap Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
