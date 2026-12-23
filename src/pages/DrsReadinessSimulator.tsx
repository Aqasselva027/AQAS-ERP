import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { DrsInspectionAudit } from '../types';
import {
  ShieldCheck,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Printer,
  FileCheck2,
  Building2,
  MapPin,
  Calendar,
  Layers,
  Award,
  BookOpen,
  Eye,
  Radio
} from 'lucide-react';

export const DrsReadinessSimulator: React.FC = () => {
  const { token, user } = useAuth();
  const [audits, setAudits] = useState<DrsInspectionAudit[]>([]);
  const [search, setSearch] = useState('');
  const [agencyFilter, setAgencyFilter] = useState('ALL');
  const [selectedAudit, setSelectedAudit] = useState<DrsInspectionAudit | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Audit Form
  const [formData, setFormData] = useState({
    hospitalName: 'Devadoss Multi Speciality Hospital',
    city: 'Madurai',
    stateAgency: 'TAMIL_NADU_DRS' as 'TAMIL_NADU_DRS' | 'KERALA_KDRS' | 'KARNATAKA_DRS' | 'AERB_RRC_SOUTHERN',
    leadInspectorName: 'Dr. R. Vel (Lead Medical Physicist)',
    hospitalRsoName: 'Dr. S. Devadoss'
  });

  const fetchAudits = async () => {
    try {
      const res = await fetch('/api/drs-audits', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAudits(data.items || []);
        if (data.items?.length > 0 && !selectedAudit) {
          setSelectedAudit(data.items[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAudits();
  }, [token]);

  const handleToggleItemStatus = async (
    auditId: string,
    itemId: string,
    newStatus: 'COMPLIANT' | 'GAP_FOUND' | 'NOT_APPLICABLE'
  ) => {
    try {
      const res = await fetch(`/api/drs-audits/${auditId}/checklist-item`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ itemId, status: newStatus })
      });
      if (res.ok) {
        const data = await res.json();
        fetchAudits();
        if (selectedAudit?.id === auditId) {
          setSelectedAudit(data.item);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/drs-audits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowCreateModal(false);
        fetchAudits();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAudits = audits.filter((a) => {
    const matchSearch =
      a.auditNo.toLowerCase().includes(search.toLowerCase()) ||
      a.hospitalName.toLowerCase().includes(search.toLowerCase()) ||
      a.city.toLowerCase().includes(search.toLowerCase());
    const matchAgency = agencyFilter === 'ALL' || a.stateAgency === agencyFilter;
    return matchSearch && matchAgency;
  });

  return (
    <div id="drs-readiness-simulator" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                Phase 7 • State Regulatory Enforcement
              </span>
              <span className="text-xs text-gray-500 font-medium">Directorate of Radiation Safety (DRS) Inspection Suite</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-1.5 flex items-center gap-2.5">
              <ShieldCheck className="w-7 h-7 text-emerald-800" />
              DRS State Inspection Simulator & Regulatory Audit Dossier
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-3xl">
              Simulate on-site inspections conducted by Tamil Nadu DRS (Chennai), Kerala KDRS, and AERB Southern Region. Audit 10 statutory points, track compliance gaps, and generate official audit dossiers.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            New DRS Audit Simulation
          </button>
        </div>

        {/* DRS Compliance Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Hospitals Audited</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{audits.length} Healthcare Centers</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Average DRS Readiness Index</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-emerald-700">
                {audits.length > 0
                  ? Math.round(audits.reduce((acc, a) => acc + a.readinessScorePct, 0) / audits.length)
                  : 100}
                %
              </span>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                DRS Inspection Ready
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Enforcement Jurisdictions</p>
            <p className="text-xs font-semibold text-gray-700 mt-2">
              TN DRS (DPH Chennai) • KDRS (Trivandrum) • AERB RRC-SR
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Audits List & Interactive Inspection Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Audits List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search hospital, audit #, city..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <select
                value={agencyFilter}
                onChange={(e) => setAgencyFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-emerald-700 outline-hidden"
              >
                <option value="ALL">All Agencies</option>
                <option value="TAMIL_NADU_DRS">Tamil Nadu DRS</option>
                <option value="KERALA_KDRS">Kerala KDRS</option>
                <option value="AERB_RRC_SOUTHERN">AERB RRC-SR</option>
              </select>
            </div>

            <div className="space-y-2.5">
              {filteredAudits.map((a) => {
                const isSelected = selectedAudit?.id === a.id;
                return (
                  <div
                    key={a.id}
                    onClick={() => setSelectedAudit(a)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-50/50 border-emerald-400 shadow-xs'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-emerald-900">{a.auditNo}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          a.verdict === 'READY_FOR_DRS'
                            ? 'bg-emerald-100 text-emerald-800'
                            : a.verdict === 'CONDITIONAL_GAPS_EXIST'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {a.readinessScorePct}% • {a.verdict.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-gray-900 mt-1.5">{a.hospitalName}</h3>
                    <p className="text-[11px] text-gray-600 mt-0.5">
                      {a.stateAgency.replace(/_/g, ' ')} • <span className="text-gray-500">{a.city}</span>
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 text-[11px] text-gray-500">
                      <span>RSO: {a.hospitalRsoName}</span>
                      <span>{a.auditDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Statutory Checklist & Compliance Dossier (7 cols) */}
        <div className="lg:col-span-7">
          {selectedAudit ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
              
              {/* Top Action Bar */}
              <div className="flex items-center justify-between pb-5 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-900">{selectedAudit.auditNo}</span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      selectedAudit.readinessScorePct >= 90
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    DRS Readiness: {selectedAudit.readinessScorePct}%
                  </span>
                </div>

                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Inspection Dossier
                </button>
              </div>

              {/* Institution Header Card */}
              <div className="mt-5 p-4 border border-gray-200 rounded-xl bg-slate-50/50">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Healthcare Institution</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedAudit.hospitalName}</p>
                    <p className="text-gray-500">{selectedAudit.city}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Target DRS Agency</span>
                    <p className="font-bold text-emerald-800 mt-0.5">{selectedAudit.stateAgency.replace(/_/g, ' ')}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Hospital RSO</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedAudit.hospitalRsoName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Audit Verdict</span>
                    <p
                      className={`font-bold mt-0.5 ${
                        selectedAudit.verdict === 'READY_FOR_DRS' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {selectedAudit.verdict.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive 10-Point Statutory Checklist */}
              <div className="mt-6">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide flex items-center gap-1.5 mb-3">
                  <FileCheck2 className="w-4 h-4 text-emerald-800" />
                  Statutory Inspection Checklist (Click to Toggle Compliance)
                </h3>

                <div className="space-y-2.5">
                  {selectedAudit.checklist.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3 border rounded-xl transition-all ${
                        item.status === 'COMPLIANT'
                          ? 'bg-white border-gray-200'
                          : item.status === 'GAP_FOUND'
                          ? 'bg-rose-50/50 border-rose-300'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">
                              {item.category}
                            </span>
                            <span className="text-[10px] font-semibold text-emerald-800">{item.aerbReference}</span>
                          </div>
                          <p className="text-xs font-bold text-gray-900 mt-1">{item.question}</p>
                          <p className="text-[11px] text-gray-600 mt-0.5">
                            <span className="font-medium text-gray-700">Evidence: </span>
                            {item.evidenceDoc}
                          </p>
                          {item.remarks && (
                            <p className="text-[11px] text-gray-500 italic mt-0.5">Note: {item.remarks}</p>
                          )}
                        </div>

                        {/* Interactive Status Toggle Buttons */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleToggleItemStatus(selectedAudit.id, item.id, 'COMPLIANT')}
                            className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-colors ${
                              item.status === 'COMPLIANT'
                                ? 'bg-emerald-700 text-white border-emerald-700'
                                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            Pass
                          </button>
                          <button
                            onClick={() => handleToggleItemStatus(selectedAudit.id, item.id, 'GAP_FOUND')}
                            className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-colors ${
                              item.status === 'GAP_FOUND'
                                ? 'bg-rose-700 text-white border-rose-700'
                                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            Gap
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Printable DRS Regulatory Compliance Binder */}
              <div className="mt-6 p-4 border border-gray-200 rounded-xl bg-slate-50 text-xs">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-2">
                  <span className="font-bold text-gray-800 uppercase tracking-wide text-[11px]">
                    DRS Inspection Readiness Dossier Certificate
                  </span>
                  <span className="font-mono text-[10px] text-gray-500">Form DRS-CERT-2026</span>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  This simulated regulatory readiness audit has been verified by an AERB-accredited medical physicist. Prior to scheduled or surprise inspection by the Directorate of Radiation Safety, ensure all referenced physical records (eLORA licenses, TLD ledgers, QA certificates, and RSO orders) are compiled into the master inspection folder.
                </p>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-200 rounded-2xl">
              Select a DRS inspection audit on the left to review statutory checklist.
            </div>
          )}
        </div>
      </div>

      {/* Modal: New DRS Audit Simulation */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">Initiate DRS Inspection Simulation</h3>
            <p className="text-xs text-gray-500 mb-4">Launch mock regulatory readiness audit for hospital.</p>

            <form onSubmit={handleCreateAudit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Healthcare Institution</label>
                <input
                  type="text"
                  value={formData.hospitalName}
                  onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Enforcement Agency</label>
                  <select
                    value={formData.stateAgency}
                    onChange={(e) => setFormData({ ...formData, stateAgency: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="TAMIL_NADU_DRS">Tamil Nadu DRS (Chennai)</option>
                    <option value="KERALA_KDRS">Kerala KDRS (Trivandrum)</option>
                    <option value="KARNATAKA_DRS">Karnataka DRS</option>
                    <option value="AERB_RRC_SOUTHERN">AERB RRC Southern Region</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Hospital Nominated RSO</label>
                <input
                  type="text"
                  value={formData.hospitalRsoName}
                  onChange={(e) => setFormData({ ...formData, hospitalRsoName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-800 text-white text-xs font-semibold rounded-xl hover:bg-emerald-900"
                >
                  Start Simulation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
