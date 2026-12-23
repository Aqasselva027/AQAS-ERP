import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { EloraApplication } from '../types';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Plus, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  FileText, 
  Building2, 
  Calendar, 
  User, 
  RefreshCw, 
  ExternalLink, 
  Edit, 
  X,
  MapPin,
  Award
} from 'lucide-react';

export const EloraRegulatoryDesk: React.FC = () => {
  const { token, permissions, user } = useAuth();
  const [applications, setApplications] = useState<EloraApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [selectedType, setSelectedType] = useState('');

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<EloraApplication | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    instituteName: '',
    city: '',
    eloraId: '',
    applicationType: 'LICENSE_RENEWAL' as any,
    leadPerson: 'Gayathri',
    remarks: ''
  });

  const [updateData, setUpdateData] = useState({
    stage: 'UNDER_AERB_REVIEW' as any,
    licenseNumber: '',
    approvalDate: '',
    expiryDate: '',
    remarks: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchApplications = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/elora', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setApplications(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [token]);

  const filteredApps = applications.filter(app => {
    if (search) {
      const q = search.toLowerCase();
      const match = app.instituteName.toLowerCase().includes(q) ||
                    app.eloraId.toLowerCase().includes(q) ||
                    app.city.toLowerCase().includes(q) ||
                    app.applicationNo.toLowerCase().includes(q) ||
                    (app.licenseNumber || '').toLowerCase().includes(q);
      if (!match) return false;
    }
    if (selectedStage && app.stage !== selectedStage) return false;
    if (selectedType && app.applicationType !== selectedType) return false;
    return true;
  });

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/elora', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'eLORA regulatory application created successfully!' });
        fetchApplications();
        setIsNewModalOpen(false);
        setFormData({
          instituteName: '',
          city: '',
          eloraId: '',
          applicationType: 'LICENSE_RENEWAL',
          leadPerson: 'Gayathri',
          remarks: ''
        });
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to create application' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleOpenUpdate = (app: EloraApplication) => {
    setSelectedApp(app);
    setUpdateData({
      stage: app.stage,
      licenseNumber: app.licenseNumber || '',
      approvalDate: app.approvalDate || new Date().toISOString().split('T')[0],
      expiryDate: app.expiryDate || new Date(Date.now() + 5 * 365 * 86400000).toISOString().split('T')[0],
      remarks: app.remarks || ''
    });
    setIsUpdateModalOpen(true);
  };

  const handleUpdateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/elora/${selectedApp.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: `Application ${selectedApp.applicationNo} updated!` });
        fetchApplications();
        setIsUpdateModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to update' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const getStageBadge = (stage: string) => {
    switch (stage) {
      case 'LICENSE_ISSUED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'UNDER_AERB_REVIEW':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'QUERY_RAISED':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'QUERY_REPLIED':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'SUBMITTED':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const formatAppType = (type: string) => {
    switch (type) {
      case 'LICENSE_RENEWAL': return 'Periodic License Renewal (5 Yr)';
      case 'LICENSE_TO_OPERATE': return 'License for Operation';
      case 'SITE_LAYOUT_APPROVAL': return 'Room Layout & Shielding Approval';
      case 'PROCUREMENT_NOC': return 'Equipment Procurement NOC';
      case 'RSO_APPROVAL': return 'RSO Safety Officer Approval';
      case 'PRE_COMMISSIONING_QA': return 'Pre-Commissioning QA Survey';
      case 'DECOMMISSIONING': return 'De-commissioning of X-Ray';
      default: return type.replace(/_/g, ' ');
    }
  };

  return (
    <div id="elora-regulatory-desk-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-teal-800 text-teal-200 text-xs font-semibold border border-teal-700">
                AERB eLORA REGULATORY COMPLIANCE DESK
              </span>
              <span className="text-xs text-teal-300">Lead: Gayathri • South India Coverage</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Atomic Energy Regulatory Board (eLORA) Desk</h1>
            <p className="text-xs text-teal-200 mt-1 max-w-2xl">
              End-to-end regulatory licensing, site layout lead-shielding approvals, procurement NOC, periodic 5-year operating renewals, and RSO certifications.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchApplications}
              className="p-2 text-teal-200 hover:text-white hover:bg-teal-700/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Regulatory Pipeline"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {permissions?.elora?.edit && (
              <button
                id="btn-new-elora-app"
                onClick={() => setIsNewModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-400 text-teal-950 hover:bg-teal-300 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New eLORA Filing</span>
              </button>
            )}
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

      {/* Quick Summary Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-gray-500">Total Filings</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1">{applications.length}</div>
          <div className="text-[11px] text-teal-700 font-medium mt-0.5">Active regulatory dossiers</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-blue-600">Under AERB Review</div>
          <div className="text-2xl font-extrabold text-blue-900 mt-1">
            {applications.filter(a => a.stage === 'UNDER_AERB_REVIEW' || a.stage === 'SUBMITTED').length}
          </div>
          <div className="text-[11px] text-blue-600 font-medium mt-0.5">Pending safety approval</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-rose-600">Queries to Reply</div>
          <div className="text-2xl font-extrabold text-rose-900 mt-1">
            {applications.filter(a => a.stage === 'QUERY_RAISED').length}
          </div>
          <div className="text-[11px] text-rose-600 font-medium mt-0.5">Action required by desk</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-emerald-600">Licenses Issued</div>
          <div className="text-2xl font-extrabold text-emerald-900 mt-1">
            {applications.filter(a => a.stage === 'LICENSE_ISSUED').length}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Valid & compliant</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search institute name, eLORA Institute ID, Application #, or License #..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800 focus:ring-1 focus:ring-teal-600 focus:outline-none"
          >
            <option value="">All Stages</option>
            <option value="DRAFTING">DRAFTING</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="UNDER_AERB_REVIEW">UNDER AERB REVIEW</option>
            <option value="QUERY_RAISED">QUERY RAISED</option>
            <option value="QUERY_REPLIED">QUERY REPLIED</option>
            <option value="LICENSE_ISSUED">LICENSE ISSUED</option>
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800 focus:ring-1 focus:ring-teal-600 focus:outline-none max-w-[180px] truncate"
          >
            <option value="">All Application Types</option>
            <option value="LICENSE_RENEWAL">License Renewal</option>
            <option value="LICENSE_TO_OPERATE">License to Operate</option>
            <option value="SITE_LAYOUT_APPROVAL">Site Layout Approval</option>
            <option value="PROCUREMENT_NOC">Procurement NOC</option>
            <option value="RSO_APPROVAL">RSO Approval</option>
          </select>
        </div>
      </div>

      {/* Regulatory Application Cards */}
      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-teal-700 mb-2" />
          <p className="text-xs font-semibold">Loading eLORA applications...</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <ShieldCheck className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No eLORA applications match your criteria</p>
          <p className="text-xs text-gray-500 mt-1">Try resetting the filters or create a new filing.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-teal-400 hover:shadow-xs transition-all p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-teal-900 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    {app.eloraId}
                  </span>
                  <span className="font-mono text-[11px] text-gray-500">
                    App #{app.applicationNo}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStageBadge(app.stage)}`}>
                    {app.stage.replace(/_/g, ' ')}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <span>{app.instituteName}</span>
                  <span className="text-xs font-normal text-gray-500">({app.city})</span>
                </h3>

                <div className="text-xs text-gray-700 font-semibold flex items-center gap-1.5">
                  <span className="text-teal-800 bg-teal-50/80 px-2 py-0.5 rounded font-mono text-[11px]">
                    {formatAppType(app.applicationType)}
                  </span>
                  {app.licenseNumber && (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-mono text-[11px] border border-emerald-200 flex items-center gap-1">
                      <Award className="w-3 h-3" />
                      <span>Lic: {app.licenseNumber}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-500 italic pt-0.5">
                  "{app.remarks || 'Documentation under processing'}"
                </p>

                <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap pt-1">
                  <span className="flex items-center gap-1 font-semibold text-gray-700">
                    <User className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Lead: {app.leadPerson}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>Submitted: {app.submissionDate}</span>
                  </span>
                  {app.expiryDate && (
                    <span className="flex items-center gap-1 text-amber-700 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Expires: {app.expiryDate}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  onClick={() => handleOpenUpdate(app)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs border border-teal-200 transition-colors cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Update Stage</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New eLORA Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Initiate New eLORA Filing</h3>
              <button onClick={() => setIsNewModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateApplication} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Hospital / Diagnostic Center Name *</label>
                <input
                  type="text"
                  required
                  value={formData.instituteName}
                  onChange={(e) => setFormData({ ...formData, instituteName: e.target.value })}
                  placeholder="e.g. Royal Care Super Speciality Hospital"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City / Town</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Coimbatore"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">eLORA Institution ID *</label>
                  <input
                    type="text"
                    required
                    value={formData.eloraId}
                    onChange={(e) => setFormData({ ...formData, eloraId: e.target.value })}
                    placeholder="e.g. TN-CBE-04918"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Application Type *</label>
                <select
                  value={formData.applicationType}
                  onChange={(e) => setFormData({ ...formData, applicationType: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="LICENSE_RENEWAL">Periodic License Renewal (5 Years)</option>
                  <option value="LICENSE_TO_OPERATE">License for Operation</option>
                  <option value="SITE_LAYOUT_APPROVAL">Site Layout & Lead Shielding Approval</option>
                  <option value="PROCUREMENT_NOC">Equipment Procurement NOC</option>
                  <option value="RSO_APPROVAL">RSO Safety Officer Approval</option>
                  <option value="PRE_COMMISSIONING_QA">Pre-Commissioning QA Survey</option>
                  <option value="DECOMMISSIONING">De-commissioning of X-Ray Unit</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Lead Coordinator</label>
                <select
                  value={formData.leadPerson}
                  onChange={(e) => setFormData({ ...formData, leadPerson: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="Gayathri">Gayathri (eLORA Lead)</option>
                  <option value="Sujithra">Sujithra (QA / Docs)</option>
                  <option value="Akshaya">Akshaya (Operations Admin)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Remarks / Filing Notes</label>
                <textarea
                  rows={3}
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="e.g. Room plan drafted with 2mm lead equivalent door and barium plaster walls."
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
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Creating...' : 'Submit Dossier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Stage Modal */}
      {isUpdateModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Update Regulatory Stage</h3>
                <p className="text-xs text-gray-500">{selectedApp.instituteName} ({selectedApp.eloraId})</p>
              </div>
              <button onClick={() => setIsUpdateModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateApplication} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">AERB Regulatory Stage</label>
                <select
                  value={updateData.stage}
                  onChange={(e) => setUpdateData({ ...updateData, stage: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white font-semibold"
                >
                  <option value="DRAFTING">DRAFTING</option>
                  <option value="SUBMITTED">SUBMITTED (Awaiting initial review)</option>
                  <option value="UNDER_AERB_REVIEW">UNDER AERB REVIEW</option>
                  <option value="QUERY_RAISED">QUERY RAISED (Clarification required)</option>
                  <option value="QUERY_REPLIED">QUERY REPLIED (Dossier resubmitted)</option>
                  <option value="LICENSE_ISSUED">LICENSE ISSUED (Approved)</option>
                  <option value="EXPIRED">EXPIRED</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">AERB License / Approval Number</label>
                <input
                  type="text"
                  value={updateData.licenseNumber}
                  onChange={(e) => setUpdateData({ ...updateData, licenseNumber: e.target.value })}
                  placeholder="e.g. AERB/RSD/TN-98421/2026"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Approval Date</label>
                  <input
                    type="date"
                    value={updateData.approvalDate}
                    onChange={(e) => setUpdateData({ ...updateData, approvalDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">License Expiry Date</label>
                  <input
                    type="date"
                    value={updateData.expiryDate}
                    onChange={(e) => setUpdateData({ ...updateData, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Status Remarks</label>
                <textarea
                  rows={3}
                  value={updateData.remarks}
                  onChange={(e) => setUpdateData({ ...updateData, remarks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Saving...' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
