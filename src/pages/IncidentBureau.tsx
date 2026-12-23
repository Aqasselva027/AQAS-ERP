import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { RadiationIncident, IncidentStatus, IncidentSeverity } from '../types';
import {
  AlertTriangle,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  FileText,
  ShieldAlert,
  Activity,
  UserCheck,
  Building2,
  Calendar,
  Layers,
  HelpCircle,
  FileCheck2,
  Radio
} from 'lucide-react';

export const IncidentBureau: React.FC = () => {
  const { token, user } = useAuth();
  const [incidents, setIncidents] = useState<RadiationIncident[]>([]);
  const [stats, setStats] = useState({ total: 0, open: 0, critical: 0, med4Filed: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedIncident, setSelectedIncident] = useState<RadiationIncident | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddCapaModal, setShowAddCapaModal] = useState(false);

  // New incident form state
  const [formData, setFormData] = useState({
    hospitalName: 'Meenakshi Mission Hospital & Research Centre',
    city: 'Madurai',
    equipmentType: 'Cath Lab (Interventional Fluoroscopy)',
    incidentDate: new Date().toISOString().split('T')[0],
    incidentType: 'EXCESSIVE_TLD_EXPOSURE',
    severity: 'CRITICAL_REPORTABLE' as IncidentSeverity,
    workerOrPatientName: 'Radiation Technologist',
    tldBadgeNo: 'TLD-CATH-08',
    measuredDoseMsv: 12.5,
    description: 'Quarterly TLD dose exceeded 10 mSv investigation trigger; inquiry initiated under AERB Safety Directive.',
    manFactor: 'Staff remained inside room during long-frame cine-fluoroscopy runs.',
    machineFactor: 'C-arm collimation shutters not narrowed to anatomical area of interest.',
    methodFactor: 'No procedural dose alerts configured on console.',
    environmentFactor: 'High daily patient volume with emergency trauma.',
    rootCauseSummary: 'Operator proximity to scatter field without ceiling-mounted lead glass protection.'
  });

  // CAPA Form
  const [capaForm, setCapaForm] = useState({
    action: '',
    responsiblePerson: 'Hospital RSO',
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  });

  const fetchIncidents = async () => {
    try {
      const res = await fetch('/api/incidents', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setIncidents(data.items || []);
        setStats(data.stats || { total: 0, open: 0, critical: 0, med4Filed: 0 });
        if (data.items?.length > 0 && !selectedIncident) {
          setSelectedIncident(data.items[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, [token]);

  const handleUpdateStatus = async (id: string, newStatus: IncidentStatus) => {
    try {
      const res = await fetch(`/api/incidents/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchIncidents();
        if (selectedIncident?.id === id) {
          setSelectedIncident({ ...selectedIncident, status: newStatus });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleMed4 = async (id: string) => {
    if (!selectedIncident) return;
    const nextVal = !selectedIncident.formMed4Submitted;
    const refNo = nextVal ? `AERB/RSD/TN/2026/F4-${Date.now().toString().slice(-4)}` : undefined;

    try {
      const res = await fetch(`/api/incidents/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ formMed4Submitted: nextVal, aerbReferenceNo: refNo })
      });
      if (res.ok) {
        fetchIncidents();
        setSelectedIncident({
          ...selectedIncident,
          formMed4Submitted: nextVal,
          aerbReferenceNo: refNo
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCapa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident) return;

    try {
      const res = await fetch(`/api/incidents/${selectedIncident.id}/capa`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(capaForm)
      });
      if (res.ok) {
        setShowAddCapaModal(false);
        setCapaForm({
          action: '',
          responsiblePerson: 'Hospital RSO',
          dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
        });
        fetchIncidents();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          hospitalName: formData.hospitalName,
          city: formData.city,
          equipmentType: formData.equipmentType,
          incidentDate: formData.incidentDate,
          incidentType: formData.incidentType,
          severity: formData.severity,
          workerOrPatientName: formData.workerOrPatientName,
          tldBadgeNo: formData.tldBadgeNo,
          measuredDoseMsv: Number(formData.measuredDoseMsv),
          description: formData.description,
          rcaDetails: {
            manFactor: formData.manFactor,
            machineFactor: formData.machineFactor,
            methodFactor: formData.methodFactor,
            environmentFactor: formData.environmentFactor,
            rootCauseSummary: formData.rootCauseSummary
          },
          capaActions: [
            {
              id: 'CAPA-INIT-1',
              action: 'Initial safety de-escalation and technologist interview conducted by Hospital RSO.',
              responsiblePerson: 'Hospital RSO',
              dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
              status: 'COMPLETED'
            }
          ]
        })
      });
      if (res.ok) {
        setShowCreateModal(false);
        fetchIncidents();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = incidents.filter((i) => {
    const matchSearch =
      i.incidentNo.toLowerCase().includes(search.toLowerCase()) ||
      i.hospitalName.toLowerCase().includes(search.toLowerCase()) ||
      i.workerOrPatientName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || i.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div id="incident-investigation-bureau" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300">
                Phase 7 • Radiation Safety & Statutory Reporting
              </span>
              <span className="text-xs text-gray-500 font-medium">AERB Form MED-4 Incident & Excessive Dose Bureau</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-1.5 flex items-center gap-2.5">
              <ShieldAlert className="w-7 h-7 text-rose-700" />
              Incident & Radiation Overexposure Investigation Bureau
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-3xl">
              Statutory investigation of excessive TLD exposures (&gt;10 mSv trigger), equipment runaway events, 5-Why root cause analysis (RCA), CAPA enforcement, and official AERB Form MED-4 dossier generation.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-rose-800 hover:bg-rose-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            File Incident Investigation
          </button>
        </div>

        {/* Bureau KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Total Registered Incidents</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{stats.total}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Active Investigations</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-amber-600">{stats.open}</span>
              <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">In Progress</span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Critical / Reportable Cases</p>
            <p className="text-2xl font-black text-rose-700 mt-1">{stats.critical}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">AERB Form MED-4 Filed</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-teal-800">{stats.med4Filed}</span>
              <span className="text-[11px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded">Compliant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Incident Register & Dossier Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Incidents List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search incident #, hospital, person..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-xl outline-hidden focus:ring-2 focus:ring-rose-700"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-rose-700 outline-hidden"
              >
                <option value="ALL">All Status</option>
                <option value="OPEN_INVESTIGATION">Investigating</option>
                <option value="SUBMITTED_TO_AERB">AERB Notified</option>
                <option value="CLOSED_VERIFIED">Closed</option>
              </select>
            </div>

            <div className="space-y-2.5">
              {filtered.map((inc) => {
                const isSelected = selectedIncident?.id === inc.id;
                return (
                  <div
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-rose-50/50 border-rose-400 shadow-xs'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-rose-900">{inc.incidentNo}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          inc.severity === 'CRITICAL_REPORTABLE'
                            ? 'bg-rose-100 text-rose-800'
                            : inc.severity === 'MODERATE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {inc.severity.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-gray-900 mt-1.5">{inc.hospitalName}</h3>
                    <p className="text-[11px] text-gray-600 mt-0.5">
                      {inc.workerOrPatientName} • <span className="font-semibold text-rose-700">{inc.measuredDoseMsv} mSv</span>
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 text-[11px] text-gray-500">
                      <span>Date: {inc.incidentDate}</span>
                      <span className="font-medium text-gray-700">{inc.status.replace(/_/g, ' ')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Investigation Dossier & Form MED-4 (7 cols) */}
        <div className="lg:col-span-7">
          {selectedIncident ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
              
              {/* Action Toolbar */}
              <div className="flex items-center justify-between pb-5 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-rose-900">{selectedIncident.incidentNo}</span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      selectedIncident.status === 'CLOSED_VERIFIED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedIncident.status === 'SUBMITTED_TO_AERB'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {selectedIncident.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleMed4(selectedIncident.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1.5 transition-colors ${
                      selectedIncident.formMed4Submitted
                        ? 'bg-teal-50 border-teal-300 text-teal-800'
                        : 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
                    }`}
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    {selectedIncident.formMed4Submitted ? 'Form MED-4 Submitted' : 'Submit Form MED-4 to AERB'}
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="p-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                    title="Print Incident Dossier"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Case Summary Card */}
              <div className="mt-5 p-4 border border-gray-200 rounded-xl bg-slate-50/50">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Healthcare Institution</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedIncident.hospitalName}</p>
                    <p className="text-gray-500">{selectedIncident.city}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Involved Person</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedIncident.workerOrPatientName}</p>
                    <p className="text-gray-500">Badge: {selectedIncident.tldBadgeNo || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Measured Dose</span>
                    <p className="font-bold text-rose-800 text-base mt-0.5">{selectedIncident.measuredDoseMsv} mSv</p>
                    <p className="text-[10px] text-gray-400">Quarterly Trigger: 10 mSv</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">AERB Reference</span>
                    <p className="font-mono text-xs text-gray-700 mt-0.5">
                      {selectedIncident.aerbReferenceNo || 'Pending Submission'}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-200 text-xs">
                  <p className="font-bold text-gray-700">Incident Narrative:</p>
                  <p className="text-gray-600 mt-0.5 leading-relaxed">{selectedIncident.description}</p>
                </div>
              </div>

              {/* 4-Quadrant Root Cause Analysis (RCA) Grid */}
              <div className="mt-6">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide flex items-center gap-1.5 mb-3">
                  <Layers className="w-4 h-4 text-rose-700" />
                  Statutory 4-M Root Cause Analysis (Fishbone Breakdown)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 border border-gray-200 rounded-xl bg-white">
                    <p className="font-bold text-rose-900 text-[11px] uppercase flex items-center gap-1">
                      <span>•</span> Man (Personnel & Operational Behavior)
                    </p>
                    <p className="text-gray-600 mt-1 text-[11px] leading-relaxed">
                      {selectedIncident.rcaDetails.manFactor}
                    </p>
                  </div>

                  <div className="p-3 border border-gray-200 rounded-xl bg-white">
                    <p className="font-bold text-rose-900 text-[11px] uppercase flex items-center gap-1">
                      <span>•</span> Machine (X-Ray Equipment & Hardware)
                    </p>
                    <p className="text-gray-600 mt-1 text-[11px] leading-relaxed">
                      {selectedIncident.rcaDetails.machineFactor}
                    </p>
                  </div>

                  <div className="p-3 border border-gray-200 rounded-xl bg-white">
                    <p className="font-bold text-rose-900 text-[11px] uppercase flex items-center gap-1">
                      <span>•</span> Method (Protocol & Safety Checklists)
                    </p>
                    <p className="text-gray-600 mt-1 text-[11px] leading-relaxed">
                      {selectedIncident.rcaDetails.methodFactor}
                    </p>
                  </div>

                  <div className="p-3 border border-gray-200 rounded-xl bg-white">
                    <p className="font-bold text-rose-900 text-[11px] uppercase flex items-center gap-1">
                      <span>•</span> Environment (Workload, Shielding & Layout)
                    </p>
                    <p className="text-gray-600 mt-1 text-[11px] leading-relaxed">
                      {selectedIncident.rcaDetails.environmentFactor}
                    </p>
                  </div>
                </div>

                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                  <span className="font-bold">Investigator Root Cause Synthesis: </span>
                  {selectedIncident.rcaDetails.rootCauseSummary}
                </div>
              </div>

              {/* CAPA Action Plan Table */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-700" />
                    Corrective & Preventive Action (CAPA) Plan
                  </h3>
                  <button
                    onClick={() => setShowAddCapaModal(true)}
                    className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-[11px] font-semibold rounded-lg flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Add Action
                  </button>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold">
                      <tr>
                        <th className="p-2.5">Corrective Measure</th>
                        <th className="p-2.5">Responsible Lead</th>
                        <th className="p-2.5">Target Date</th>
                        <th className="p-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedIncident.capaActions.map((capa) => (
                        <tr key={capa.id}>
                          <td className="p-2.5 font-medium text-gray-800">{capa.action}</td>
                          <td className="p-2.5 text-gray-600">{capa.responsiblePerson}</td>
                          <td className="p-2.5 text-gray-500 font-mono text-[11px]">{capa.dueDate}</td>
                          <td className="p-2.5 text-center">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                capa.status === 'COMPLETED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {capa.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* AERB Form MED-4 Official Print Voucher */}
              <div className="mt-6 p-4 border border-gray-200 rounded-xl bg-slate-50 text-xs">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-3">
                  <span className="font-bold text-gray-800 uppercase tracking-wide text-[11px]">
                    Statutory Filing: AERB Form MED-4 (Accident & Excessive Radiation Exposure)
                  </span>
                  <span className="font-mono text-[10px] text-gray-500">Atomic Energy (Radiation Protection) Rules 2004</span>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  This electronic dossier contains complete technical records conforming to AERB requirements for reporting occupational overexposures exceeding 10 mSv single-monitoring period. Verified by AQAS Lead Medical Physicist.
                </p>
                <div className="mt-3 flex gap-2">
                  {selectedIncident.status !== 'CLOSED_VERIFIED' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedIncident.id, 'CLOSED_VERIFIED')}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Close Investigation & Archive
                    </button>
                  )}
                  {selectedIncident.status === 'OPEN_INVESTIGATION' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedIncident.id, 'SUBMITTED_TO_AERB')}
                      className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Mark Submitted to AERB
                    </button>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-200 rounded-2xl">
              Select an incident investigation on the left to view comprehensive dossier.
            </div>
          )}
        </div>
      </div>

      {/* Modal: File New Incident Investigation */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-xl w-full shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-gray-900 mb-1">File Radiation Incident / Overexposure Inquiry</h3>
            <p className="text-xs text-gray-500 mb-4">Initiate structured AERB Form MED-4 investigation workflow.</p>

            <form onSubmit={handleCreateIncident} className="space-y-4">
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Equipment Modality</label>
                  <input
                    type="text"
                    value={formData.equipmentType}
                    onChange={(e) => setFormData({ ...formData, equipmentType: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Incident Date</label>
                  <input
                    type="date"
                    value={formData.incidentDate}
                    onChange={(e) => setFormData({ ...formData, incidentDate: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Incident Type</label>
                  <select
                    value={formData.incidentType}
                    onChange={(e) => setFormData({ ...formData, incidentType: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="EXCESSIVE_TLD_EXPOSURE">Excessive TLD Exposure</option>
                    <option value="BADGE_LEFT_IN_ROOM">Badge Left in Room</option>
                    <option value="TUBE_RUNAWAY_EXPOSURE">Tube Runaway Exposure</option>
                    <option value="INTERLOCK_BYPASS">Interlock Bypass</option>
                    <option value="RADIATION_LEAKAGE_ANOMALY">Radiation Leakage Anomaly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Dose (mSv)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.measuredDoseMsv}
                    onChange={(e) => setFormData({ ...formData, measuredDoseMsv: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Worker / Patient Name</label>
                  <input
                    type="text"
                    value={formData.workerOrPatientName}
                    onChange={(e) => setFormData({ ...formData, workerOrPatientName: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">TLD Badge No</label>
                  <input
                    type="text"
                    value={formData.tldBadgeNo}
                    onChange={(e) => setFormData({ ...formData, tldBadgeNo: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Incident Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                />
              </div>

              {/* RCA Details */}
              <div className="pt-2 border-t border-gray-100">
                <label className="block text-xs font-bold text-gray-800 mb-2">Preliminary 4-M Root Cause Breakdown</label>
                <div className="space-y-2 text-xs">
                  <input
                    type="text"
                    placeholder="Man (operator/staff action)..."
                    value={formData.manFactor}
                    onChange={(e) => setFormData({ ...formData, manFactor: e.target.value })}
                    className="w-full px-2.5 py-1 text-xs border border-gray-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Machine (hardware / generator condition)..."
                    value={formData.machineFactor}
                    onChange={(e) => setFormData({ ...formData, machineFactor: e.target.value })}
                    className="w-full px-2.5 py-1 text-xs border border-gray-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Method (protocol or SOP bypass)..."
                    value={formData.methodFactor}
                    onChange={(e) => setFormData({ ...formData, methodFactor: e.target.value })}
                    className="w-full px-2.5 py-1 text-xs border border-gray-300 rounded-lg"
                  />
                </div>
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
                  className="px-4 py-1.5 bg-rose-800 text-white text-xs font-semibold rounded-xl hover:bg-rose-900"
                >
                  Register Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add CAPA Action */}
      {showAddCapaModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-base font-bold text-gray-900 mb-1">Add Corrective & Preventive Action (CAPA)</h3>
            <p className="text-xs text-gray-500 mb-4">Assign mandatory action item with compliance due date.</p>

            <form onSubmit={handleAddCapa} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Corrective Action Measure</label>
                <textarea
                  rows={3}
                  value={capaForm.action}
                  onChange={(e) => setCapaForm({ ...capaForm, action: e.target.value })}
                  placeholder="Describe required remediation..."
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Responsible Lead</label>
                  <input
                    type="text"
                    value={capaForm.responsiblePerson}
                    onChange={(e) => setCapaForm({ ...capaForm, responsiblePerson: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={capaForm.dueDate}
                    onChange={(e) => setCapaForm({ ...capaForm, dueDate: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddCapaModal(false)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-800 text-white text-xs font-semibold rounded-xl hover:bg-teal-900"
                >
                  Save CAPA
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
