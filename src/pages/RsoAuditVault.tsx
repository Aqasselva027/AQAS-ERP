import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { RsoAuditInspection, LeadApronRecord } from '../types';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  FileCheck,
  Search,
  Filter,
  Eye,
  Printer,
  Calendar,
  Building,
  UserCheck,
  Layers,
  Sparkles,
  ClipboardList
} from 'lucide-react';

export const RsoAuditVault: React.FC = () => {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'audits' | 'aprons' | 'new-audit'>('audits');
  
  // Audits state
  const [audits, setAudits] = useState<RsoAuditInspection[]>([]);
  const [avgReadiness, setAvgReadiness] = useState<number>(94);
  const [selectedAudit, setSelectedAudit] = useState<RsoAuditInspection | null>(null);

  // Aprons state
  const [aprons, setAprons] = useState<LeadApronRecord[]>([]);
  const [apronStats, setApronStats] = useState({ total: 0, active: 0, condemned: 0, monitorPinhole: 0 });
  const [apronSearch, setApronSearch] = useState('');
  const [apronFilterDept, setApronFilterDept] = useState('ALL');
  const [showNewApronModal, setShowNewApronModal] = useState(false);

  // New Apron Form state
  const [newApronData, setNewApronData] = useState({
    instituteName: 'Apex Diagnostic & Scans',
    city: 'Madurai',
    apronCode: '',
    type: 'FULL_WRAP_APRON',
    leadEquivalenceMmPb: 0.5,
    department: 'CT_ROOM',
    fluoroCheckVerdict: 'PASS_INTACT',
    defectAreaMm2: 0,
    notes: ''
  });

  // New Audit Form state
  const [newAuditHospital, setNewAuditHospital] = useState('Apex Diagnostic & Scans');
  const [newAuditRso, setNewAuditRso] = useState('Dr. S. Senthilkumar');
  const [checklistAnswers, setChecklistAnswers] = useState<Record<number, { status: 'COMPLIANT' | 'NON_COMPLIANT' | 'NOT_APPLICABLE'; remarks: string }>>({
    0: { status: 'COMPLIANT', remarks: 'Valid license displayed.' },
    1: { status: 'COMPLIANT', remarks: 'Warning light functional.' },
    2: { status: 'COMPLIANT', remarks: 'Bilingual signboards present.' },
    3: { status: 'COMPLIANT', remarks: 'Lead glass verified.' },
    4: { status: 'COMPLIANT', remarks: 'TLD badges worn by all staff.' },
    5: { status: 'COMPLIANT', remarks: 'Proper wall hangers deployed.' },
    6: { status: 'COMPLIANT', remarks: 'Door interlock terminates exposure.' },
    7: { status: 'COMPLIANT', remarks: 'Periodic QA current.' },
  });

  const defaultChecklistItems = [
    { category: 'REGULATORY DISPLAY', item: 'AERB Operating License framed in console room', standard: 'AERB/SC/MED-2 § 4.1' },
    { category: 'WARNING SIGNAGE', item: 'Red warning light above entrance coupled with exposure switch', standard: 'AERB/SC/MED-2 § 5.2' },
    { category: 'WARNING SIGNAGE', item: 'Caution: Radiation Area & Pregnancy Warning (Tamil & English)', standard: 'AERB/SC/MED-2 § 5.3' },
    { category: 'LEAD SHIELDING', item: 'Lead glass viewing window integrity (min 2.0 mm Pb eq at 140 kVp)', standard: 'AERB/SC/MED-2 § 6.1' },
    { category: 'PERSONNEL MONITORING', item: 'TLD badges worn correctly at chest level under lead apron', standard: 'BARC Radiation Monitoring Protocol' },
    { category: 'PROTECTIVE GEAR', item: 'Lead aprons hung on dedicated chrome wall racks (never folded)', standard: 'IEC 61331-3 Care Guidelines' },
    { category: 'SAFETY INTERLOCKS', item: 'Door interlock terminates radiation if door is opened during beam-on', standard: 'AERB/SC/MED-2 § 5.4' },
    { category: 'QA VALIDITY', item: 'Valid Periodic Quality Assurance Certificate (< 24 months)', standard: 'AERB Periodic Testing Norms' }
  ];

  const fetchData = async () => {
    try {
      const [auditsRes, apronsRes] = await Promise.all([
        fetch('/api/rso-audits', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/lead-aprons', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (auditsRes.ok) {
        const data = await auditsRes.json();
        setAudits(data.items || []);
        setAvgReadiness(data.avgReadiness || 94);
        if (data.items?.length > 0 && !selectedAudit) {
          setSelectedAudit(data.items[0]);
        }
      }

      if (apronsRes.ok) {
        const data = await apronsRes.json();
        setAprons(data.items || []);
        setApronStats(data.stats || { total: 0, active: 0, condemned: 0, monitorPinhole: 0 });
      }
    } catch (err) {
      console.error('Failed to load RSO audit vault data', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleCreateApron = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/lead-aprons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newApronData)
      });
      if (res.ok) {
        setShowNewApronModal(false);
        setNewApronData({
          instituteName: 'Apex Diagnostic & Scans',
          city: 'Madurai',
          apronCode: '',
          type: 'FULL_WRAP_APRON',
          leadEquivalenceMmPb: 0.5,
          department: 'CT_ROOM',
          fluoroCheckVerdict: 'PASS_INTACT',
          defectAreaMm2: 0,
          notes: ''
        });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    const compiledChecklist = defaultChecklistItems.map((item, idx) => ({
      ...item,
      status: checklistAnswers[idx]?.status || 'COMPLIANT',
      remarks: checklistAnswers[idx]?.remarks || 'Verified during audit inspection.'
    }));

    try {
      const res = await fetch('/api/rso-audits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          instituteName: newAuditHospital,
          leadRsoName: newAuditRso,
          checklist: compiledChecklist
        })
      });

      if (res.ok) {
        const result = await res.json();
        setActiveTab('audits');
        fetchData();
        setSelectedAudit(result.item);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAprons = aprons.filter(a => {
    const matchSearch =
      a.apronCode.toLowerCase().includes(apronSearch.toLowerCase()) ||
      a.instituteName.toLowerCase().includes(apronSearch.toLowerCase());
    const matchDept = apronFilterDept === 'ALL' || a.department === apronFilterDept;
    return matchSearch && matchDept;
  });

  return (
    <div id="rso-audit-vault" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* Top Header Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                Phase 6 • Regulatory Mastery
              </span>
              <span className="text-xs text-gray-500 font-medium">AERB Safety Code MED-2 / IEC 61331-3</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-1.5 flex items-center gap-2.5">
              <ShieldAlert className="w-7 h-7 text-teal-700" />
              RSO Regulatory Audit & Inspection Vault
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-3xl">
              Centralized statutory audit readiness engine, official AERB Form MED-1/2 inspection protocols, personal protective equipment (PRPE) fluoroscopy integrity tracking, and corrective action (CAPA) closure.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('new-audit')}
              className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <ClipboardList className="w-4 h-4" />
              New Safety Audit
            </button>
            <button
              onClick={() => setShowNewApronModal(true)}
              className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4 text-teal-700" />
              Register Lead Apron
            </button>
          </div>
        </div>

        {/* High-level KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Average Inspection Score</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-teal-800">{avgReadiness}%</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                AERB Conforming
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Active Lead Aprons / PRPE</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-gray-900">{apronStats.active}</span>
              <span className="text-xs text-gray-500">of {apronStats.total} total</span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Under Pinhole Monitoring</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-amber-600">{apronStats.monitorPinhole}</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                &lt; 15 mm²
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Condemned / Decommissioned</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-rose-600">{apronStats.condemned}</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                Cracked Shield
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 mb-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('audits')}
          className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'audits'
              ? 'border-teal-700 text-teal-800'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          AERB Inspection Audits ({audits.length})
        </button>
        <button
          onClick={() => setActiveTab('aprons')}
          className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'aprons'
              ? 'border-teal-700 text-teal-800'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          Lead Apron & Protective Gear Registry ({aprons.length})
        </button>
        <button
          onClick={() => setActiveTab('new-audit')}
          className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'new-audit'
              ? 'border-teal-700 text-teal-800'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Plus className="w-4 h-4" />
          Conduct Safety Audit
        </button>
      </div>

      {/* TAB 1: AUDITS & INSPECTION READINESS */}
      {activeTab === 'audits' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Audit List */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Historical Inspection Records</h2>
            {audits.map((a) => {
              const isSelected = selectedAudit?.id === a.id;
              return (
                <div
                  key={a.id}
                  onClick={() => setSelectedAudit(a)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-teal-50/50 border-teal-400 shadow-xs'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-teal-800">{a.inspectionNo}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        a.verdict === 'FULLY_COMPLIANT'
                          ? 'bg-emerald-100 text-emerald-800'
                          : a.verdict === 'NEEDS_CAPA'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {a.verdict === 'FULLY_COMPLIANT' ? 'PASS 100%' : a.verdict.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-gray-900 mt-2">{a.instituteName}</h3>
                  <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {a.auditDate}
                    </span>
                    <div className="flex items-center gap-1 font-bold text-teal-900">
                      Score: {a.overallScorePct}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Detailed Inspection Audit Viewer */}
          <div className="lg:col-span-2">
            {selectedAudit ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
                {/* Header info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-gray-200 gap-4">
                  <div>
                    <span className="text-xs font-mono text-teal-800 font-bold">{selectedAudit.inspectionNo}</span>
                    <h2 className="text-xl font-black text-gray-900 mt-0.5">{selectedAudit.instituteName}</h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Audited by: <span className="font-semibold text-gray-700">{selectedAudit.auditorName}</span> • Lead RSO: <span className="font-semibold text-gray-700">{selectedAudit.leadRsoName}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Compliance Index</p>
                      <p className="text-2xl font-black text-teal-800">{selectedAudit.overallScorePct}%</p>
                    </div>
                    <button
                      onClick={() => window.print()}
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                      title="Print Audit Dossier"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Audit Checklist Table */}
                <div className="mt-6">
                  <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-teal-700" />
                    AERB Safety Code Inspection Checklist Items
                  </h3>

                  <div className="overflow-x-auto border border-gray-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold">
                        <tr>
                          <th className="p-3">Safety Parameter</th>
                          <th className="p-3">AERB Standard</th>
                          <th className="p-3 text-center">Status</th>
                          <th className="p-3">Observations / Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedAudit.checklist.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/60">
                            <td className="p-3">
                              <span className="text-[10px] font-bold text-gray-400 block">{item.category}</span>
                              <span className="font-semibold text-gray-800">{item.item}</span>
                            </td>
                            <td className="p-3 font-mono text-[11px] text-gray-500">{item.standard}</td>
                            <td className="p-3 text-center">
                              {item.status === 'COMPLIANT' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                  <CheckCircle2 className="w-3 h-3" /> Conforms
                                </span>
                              ) : item.status === 'NON_COMPLIANT' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                                  <XCircle className="w-3 h-3" /> Defect
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px]">N/A</span>
                              )}
                            </td>
                            <td className="p-3 text-gray-600 italic">{item.remarks}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Corrective and Preventive Action (CAPA) Tracker */}
                <div className="mt-6 pt-5 border-t border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Corrective and Preventive Action (CAPA) Resolution Tracker
                  </h3>

                  {selectedAudit.capaItems && selectedAudit.capaItems.length > 0 ? (
                    <div className="space-y-2">
                      {selectedAudit.capaItems.map((c) => (
                        <div key={c.id} className="p-3.5 bg-amber-50/50 border border-amber-200 rounded-xl flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-amber-900">{c.id}</span>
                              <span className="text-xs font-bold text-gray-900">{c.issue}</span>
                            </div>
                            <p className="text-xs text-gray-600 mt-1">Action: {c.correctiveAction}</p>
                          </div>
                          <div className="text-right">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                c.status === 'RESOLVED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-200 text-amber-900'
                              }`}
                            >
                              {c.status}
                            </span>
                            <p className="text-[10px] text-gray-500 mt-1">Target: {c.targetDate}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Zero outstanding non-conformances. Facility possesses clean AERB safety clearance.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-gray-500 bg-white border border-gray-200 rounded-xl">
                Select an inspection audit on the left to review details.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: LEAD APRON & PRPE INTEGRITY SCANNER */}
      {activeTab === 'aprons' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search apron code, hospital..."
                  value={apronSearch}
                  onChange={(e) => setApronSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <select
                value={apronFilterDept}
                onChange={(e) => setApronFilterDept(e.target.value)}
                className="px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-700 outline-hidden"
              >
                <option value="ALL">All Rooms / Dep</option>
                <option value="CT_ROOM">CT Room</option>
                <option value="C_ARM_OT">C-Arm OT</option>
                <option value="CATH_LAB">Cath Lab</option>
                <option value="X_RAY">X-Ray</option>
              </select>
            </div>

            <div className="text-xs text-gray-500">
              Condemnation limit: <span className="font-bold text-gray-800">≥ 15 mm² defect area (IEC 61331-3)</span>
            </div>
          </div>

          {/* Apron Registry Table */}
          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold">
                <tr>
                  <th className="p-3">Apron Code</th>
                  <th className="p-3">Hospital & Location</th>
                  <th className="p-3">Type & Rating</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Fluoro Screening Verdict</th>
                  <th className="p-3 text-center">Defect Area</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3">Last Checked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAprons.map((apron) => (
                  <tr key={apron.id} className="hover:bg-slate-50/60">
                    <td className="p-3 font-mono font-bold text-teal-800">{apron.apronCode}</td>
                    <td className="p-3">
                      <span className="font-bold text-gray-900 block">{apron.instituteName}</span>
                      <span className="text-[11px] text-gray-500">{apron.city}</span>
                    </td>
                    <td className="p-3">
                      <span className="font-medium text-gray-800 block">{apron.type.replace(/_/g, ' ')}</span>
                      <span className="text-[11px] text-teal-700 font-semibold">{apron.leadEquivalenceMmPb} mm Pb eq</span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[11px] font-medium">
                        {apron.department.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3">
                      {apron.fluoroCheckVerdict === 'PASS_INTACT' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Intact / Homogeneous
                        </span>
                      ) : apron.fluoroCheckVerdict === 'MINOR_PINHOLE_MONITOR' ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5" /> Pinhole (&lt;15mm²)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                          <XCircle className="w-3.5 h-3.5" /> Cracked (Condemned)
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center font-mono">
                      {apron.defectAreaMm2 > 0 ? (
                        <span className={`font-bold ${apron.defectAreaMm2 >= 15 ? 'text-rose-600' : 'text-amber-600'}`}>
                          {apron.defectAreaMm2} mm²
                        </span>
                      ) : (
                        <span className="text-gray-400">0 mm²</span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          apron.status === 'IN_ACTIVE_USE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : apron.status === 'QUARANTINED'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {apron.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-gray-500 text-[11px]">{apron.lastInspectionDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CONDUCT NEW AUDIT */}
      {activeTab === 'new-audit' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs max-w-4xl mx-auto">
          <h2 className="text-lg font-bold text-gray-900 mb-1">AERB Statutory Safety Inspection Questionnaire</h2>
          <p className="text-xs text-gray-500 mb-6">
            Execute inspection following AERB Safety Code (AERB/SC/MED-2 Rev. 1). Scores compute automatically with instant CAPA logging.
          </p>

          <form onSubmit={handleCreateAudit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Medical Facility</label>
                <input
                  type="text"
                  value={newAuditHospital}
                  onChange={(e) => setNewAuditHospital(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-700 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Lead RSO / Nominated Officer</label>
                <input
                  type="text"
                  value={newAuditRso}
                  onChange={(e) => setNewAuditRso(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-700 outline-hidden"
                  required
                />
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl divide-y divide-gray-100">
              {defaultChecklistItems.map((item, idx) => (
                <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <span className="text-[10px] font-bold text-teal-800 uppercase">{item.category}</span>
                    <p className="text-xs font-bold text-gray-900">{item.item}</p>
                    <p className="text-[11px] text-gray-500 font-mono">{item.standard}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={checklistAnswers[idx]?.status || 'COMPLIANT'}
                      onChange={(e) =>
                        setChecklistAnswers({
                          ...checklistAnswers,
                          [idx]: {
                            ...checklistAnswers[idx],
                            status: e.target.value as any
                          }
                        })
                      }
                      className="px-2.5 py-1 text-xs border border-gray-300 rounded-lg bg-white"
                    >
                      <option value="COMPLIANT">Conforms (Pass)</option>
                      <option value="NON_COMPLIANT">Non-Conforming (Fail)</option>
                      <option value="NOT_APPLICABLE">N/A</option>
                    </select>

                    <input
                      type="text"
                      placeholder="Remarks / Finding..."
                      value={checklistAnswers[idx]?.remarks || ''}
                      onChange={(e) =>
                        setChecklistAnswers({
                          ...checklistAnswers,
                          [idx]: {
                            ...checklistAnswers[idx],
                            remarks: e.target.value
                          }
                        })
                      }
                      className="px-2.5 py-1 text-xs border border-gray-300 rounded-lg w-48"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setActiveTab('audits')}
                className="px-4 py-2 border border-gray-300 text-gray-700 text-xs font-semibold rounded-xl hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
              >
                Submit & Issue Audit Score
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Register Lead Apron */}
      {showNewApronModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">Register Lead Apron / Shielding Gear</h3>
            <p className="text-xs text-gray-500 mb-4">Record personal protective equipment under IEC 61331-3 fluoroscopic testing.</p>

            <form onSubmit={handleCreateApron} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Hospital Name</label>
                <input
                  type="text"
                  value={newApronData.instituteName}
                  onChange={(e) => setNewApronData({ ...newApronData, instituteName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Apron Code / Tag ID</label>
                  <input
                    type="text"
                    placeholder="e.g. APX-CT-04"
                    value={newApronData.apronCode}
                    onChange={(e) => setNewApronData({ ...newApronData, apronCode: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Department</label>
                  <select
                    value={newApronData.department}
                    onChange={(e) => setNewApronData({ ...newApronData, department: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="CT_ROOM">CT Room</option>
                    <option value="C_ARM_OT">C-Arm OT</option>
                    <option value="CATH_LAB">Cath Lab</option>
                    <option value="X_RAY">X-Ray</option>
                    <option value="MAMMO">Mammography</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Equipment Type</label>
                  <select
                    value={newApronData.type}
                    onChange={(e) => setNewApronData({ ...newApronData, type: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="FULL_WRAP_APRON">Full Wrap Apron</option>
                    <option value="FRONTAL_APRON">Frontal Apron</option>
                    <option value="THYROID_COLLAR">Thyroid Collar</option>
                    <option value="GONADAL_SHIELD">Gonadal Shield</option>
                    <option value="LEAD_GLASSES">Lead Glasses</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Lead Equiv (mm Pb)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={newApronData.leadEquivalenceMmPb}
                    onChange={(e) => setNewApronData({ ...newApronData, leadEquivalenceMmPb: parseFloat(e.target.value) })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Fluoroscopy Result</label>
                  <select
                    value={newApronData.fluoroCheckVerdict}
                    onChange={(e) => setNewApronData({ ...newApronData, fluoroCheckVerdict: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="PASS_INTACT">Pass Intact (No defect)</option>
                    <option value="MINOR_PINHOLE_MONITOR">Minor Pinhole (&lt;15mm²)</option>
                    <option value="CONDEMNED_CRACKED">Cracked / Tear (Condemned)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Defect Area (mm²)</label>
                  <input
                    type="number"
                    value={newApronData.defectAreaMm2}
                    onChange={(e) => setNewApronData({ ...newApronData, defectAreaMm2: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNewApronModal(false)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-800 text-white text-xs font-semibold rounded-xl hover:bg-teal-900"
                >
                  Register Apron
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
