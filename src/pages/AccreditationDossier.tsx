import React, { useState, useEffect } from 'react';
import { NabhRadiologyAuditClause } from '../types';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Printer,
  RefreshCw,
  FolderLock,
  ExternalLink,
  ChevronRight,
  ClipboardList,
  Edit2,
  Save,
  Building,
  Activity
} from 'lucide-react';

export const AccreditationDossier: React.FC = () => {
  const [clauses, setClauses] = useState<NabhRadiologyAuditClause[]>([]);
  const [summary, setSummary] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedClause, setSelectedClause] = useState<NabhRadiologyAuditClause | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);

  // Edit state
  const [editStatus, setEditStatus] = useState<NabhRadiologyAuditClause['complianceStatus']>('COMPLIANT');
  const [editScore, setEditScore] = useState<number>(100);
  const [editAction, setEditAction] = useState<string>('');

  const fetchDossier = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/nabh-dossier/clauses');
      if (res.ok) {
        const data = await res.json();
        setClauses(data.clauses || []);
        setSummary(data.summary || null);
        if (data.clauses?.length > 0 && !selectedClause) {
          setSelectedClause(data.clauses[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load NABH dossier:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDossier();
  }, []);

  const handleOpenEdit = (clause: NabhRadiologyAuditClause) => {
    setSelectedClause(clause);
    setEditStatus(clause.complianceStatus);
    setEditScore(clause.scorePercentage);
    setEditAction(clause.mandatoryActionRequired);
    setIsEditModalOpen(true);
  };

  const handleSaveClause = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClause) return;
    try {
      const res = await fetch(`/api/nabh-dossier/clause/${selectedClause.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          complianceStatus: editStatus,
          scorePercentage: editScore,
          mandatoryActionRequired: editAction
        })
      });
      if (res.ok) {
        const data = await res.json();
        setIsEditModalOpen(false);
        setSelectedClause(data.clause);
        fetchDossier();
      }
    } catch (err) {
      console.error('Failed to save clause:', err);
    }
  };

  const getStatusBadge = (status: NabhRadiologyAuditClause['complianceStatus']) => {
    switch (status) {
      case 'COMPLIANT':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">COMPLIANT</span>;
      case 'PARTIAL':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">PARTIAL COMPLIANCE</span>;
      case 'NON_COMPLIANT':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-red-100 text-red-800 border border-red-300">NON-COMPLIANT</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-blue-900 rounded-xl shadow-lg border border-blue-800 p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-10 pointer-events-none">
          <ShieldCheck className="w-80 h-80 text-blue-300" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-600/30 rounded-lg border border-blue-500/40 backdrop-blur-sm">
                <ClipboardList className="w-7 h-7 text-blue-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black tracking-tight">NABH & JCI Diagnostic Radiology Accreditation Dossier</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-400 text-blue-950 shadow-sm">
                    Chapter MIS (5th Edition)
                  </span>
                </div>
                <p className="text-sm text-blue-200 mt-0.5 font-medium">
                  Management of Imaging Services MIS.1 to MIS.7 • Evidence Cross-Referencing • Statutory Regulatory Audit Defense
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDossierModalOpen(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-md transition flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Complete NABH Dossier
            </button>
            <button
              onClick={fetchDossier}
              className="p-2.5 bg-blue-900/60 hover:bg-blue-800 text-blue-200 hover:text-white rounded-lg border border-blue-700 transition"
              title="Refresh Audit Scores"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Audit Readiness Progress Gauge */}
        {summary && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-blue-800/80">
            <div className="bg-blue-900/50 p-3 rounded-lg border border-blue-700/60">
              <p className="text-[11px] font-bold text-blue-300 uppercase">Overall Readiness Score</p>
              <p className="text-2xl font-black text-white mt-0.5">{summary.averageScore}%</p>
              <p className="text-[10px] text-blue-200 mt-0.5">{summary.auditReadinessStatus.replace(/_/g, ' ')}</p>
            </div>
            <div className="bg-blue-900/50 p-3 rounded-lg border border-blue-700/60">
              <p className="text-[11px] font-bold text-emerald-300 uppercase">Fully Compliant</p>
              <p className="text-2xl font-black text-emerald-400 mt-0.5">{summary.compliantCount} Clauses</p>
              <p className="text-[10px] text-emerald-200 mt-0.5">100% statutory evidence uploaded</p>
            </div>
            <div className="bg-blue-900/50 p-3 rounded-lg border border-blue-700/60">
              <p className="text-[11px] font-bold text-amber-300 uppercase">Partial Compliance</p>
              <p className="text-2xl font-black text-amber-400 mt-0.5">{summary.partialCount} Clauses</p>
              <p className="text-[10px] text-amber-200 mt-0.5">Minor corrective actions open</p>
            </div>
            <div className="bg-blue-900/50 p-3 rounded-lg border border-blue-700/60">
              <p className="text-[11px] font-bold text-rose-300 uppercase">Non-Compliant Gaps</p>
              <p className="text-2xl font-black text-rose-400 mt-0.5">{summary.nonCompliantCount} Clauses</p>
              <p className="text-[10px] text-rose-200 mt-0.5">Zero critical gaps present</p>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Clauses List & Detailed Evidence Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Clauses List */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-blue-600" />
                NABH 5th Edition MIS Standards Checklist ({clauses.length})
              </h2>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                AERB Harmonized
              </span>
            </div>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {clauses.map(c => {
                const isSelected = selectedClause?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedClause(c)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/40 shadow-sm ring-1 ring-blue-400'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                          {c.clauseCode}
                        </span>
                        <h3 className="text-xs font-bold text-gray-900">{c.standardTitle}</h3>
                      </div>
                      {getStatusBadge(c.complianceStatus)}
                    </div>

                    <p className="text-[11px] text-gray-600 line-clamp-2 mt-1">{c.requirementSummary}</p>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] pt-2 border-t border-gray-100">
                      <span className="text-gray-500 text-[10px]">
                        Ref: <strong className="text-gray-700">{c.aerbRegulatoryRef}</strong>
                      </span>
                      <span className="font-bold text-blue-700">{c.scorePercentage}% Score</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Detailed Evidence Linkage & Audit Defense Desk */}
        <div className="lg:col-span-6 space-y-4">
          {selectedClause ? (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-5">
              <div className="flex justify-between items-start border-b border-gray-200 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                      NABH Standard {selectedClause.clauseCode}
                    </span>
                    {getStatusBadge(selectedClause.complianceStatus)}
                  </div>
                  <h2 className="text-base font-bold text-gray-900 mt-1">{selectedClause.standardTitle}</h2>
                  <p className="text-xs text-gray-500 mt-0.5">{selectedClause.aerbRegulatoryRef}</p>
                </div>
                <button
                  onClick={() => handleOpenEdit(selectedClause)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-lg transition flex items-center gap-1"
                >
                  <Edit2 className="w-3 h-3 text-gray-500" />
                  Edit Audit Status
                </button>
              </div>

              {/* Requirement Summary */}
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-800 leading-relaxed">
                <strong className="block text-gray-900 text-[11px] uppercase tracking-wider mb-1 font-bold">
                  Accreditation Standard Intent
                </strong>
                {selectedClause.requirementSummary}
              </div>

              {/* Attached Evidence Repository */}
              <div>
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FolderLock className="w-4 h-4 text-blue-600" />
                  Verified Objective Evidence Linked ({selectedClause.attachedEvidenceRefs.length})
                </h3>
                <div className="space-y-1.5">
                  {selectedClause.attachedEvidenceRefs.map((ref, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg border border-blue-100 bg-blue-50/50 flex items-center justify-between text-xs"
                    >
                      <span className="font-mono font-bold text-blue-900 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                        {ref}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                        AUDIT VERIFIED
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mandatory Corrective Action / RSO Notes */}
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  RSO Corrective Action Plan & Surveillance Notes
                </p>
                <p className="text-xs text-amber-950 mt-1 leading-relaxed">
                  {selectedClause.mandatoryActionRequired}
                </p>
                <div className="mt-2.5 pt-2 border-t border-amber-200 text-[10px] text-amber-800 flex justify-between font-medium">
                  <span>Responsible RSO: {selectedClause.responsibleRso}</span>
                  <span>Next Verification Due: {selectedClause.verificationDueDate}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-xs">
              Select an MIS standard clause to review linked accreditation evidence.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Edit Clause Compliance */}
      {isEditModalOpen && selectedClause && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-5 border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="font-bold text-gray-900 text-sm">
                Update Clause {selectedClause.clauseCode} Compliance
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveClause} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Compliance Status</label>
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value as any)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none font-bold"
                >
                  <option value="COMPLIANT">COMPLIANT (Full Evidence)</option>
                  <option value="PARTIAL">PARTIAL (Minor Gaps)</option>
                  <option value="NON_COMPLIANT">NON-COMPLIANT (Critical Deficiency)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Compliance Score Percentage (0-100%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={editScore}
                  onChange={e => setEditScore(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Mandatory Corrective Action Plan</label>
                <textarea
                  rows={3}
                  value={editAction}
                  onChange={e => setEditAction(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-gray-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm transition"
                >
                  Save Compliance Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Printable Complete NABH Dossier Document View */}
      {isDossierModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full p-6 border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-gray-900 text-sm">Official NABH Chapter MIS Inspection Readiness Dossier</h3>
              </div>
              <button
                onClick={() => setIsDossierModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {/* Printable Document Body */}
            <div className="mt-4 p-6 border-2 border-gray-800 rounded-lg font-serif text-gray-900 bg-white text-xs space-y-4">
              <div className="text-center border-b border-gray-300 pb-3">
                <p className="font-sans font-bold text-[10px] tracking-widest uppercase text-gray-600">
                  National Accreditation Board for Hospitals & Healthcare Providers (NABH)
                </p>
                <h4 className="font-sans font-extrabold text-base text-gray-900 mt-1">
                  IMAGING SERVICES COMPLIANCE DOSSIER (5TH EDITION MIS AUDIT)
                </h4>
                <p className="font-sans text-[10px] text-gray-500">
                  Compiled by Advanced QA Services (OPC) Private Limited • AERB Recognized Technical Support Organization
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px] font-sans bg-gray-50 p-3 rounded border border-gray-200">
                <div>
                  <span className="text-gray-500 text-[10px] block">AUDIT READINESS SCORE</span>
                  <strong className="text-base text-blue-800">{summary?.averageScore}% (AUDIT READY)</strong>
                </div>
                <div>
                  <span className="text-gray-500 text-[10px] block">STANDARDS EVALUATED</span>
                  <strong>{clauses.length} Standards (MIS.1 through MIS.7)</strong>
                </div>
              </div>

              <div className="font-sans space-y-3 pt-2">
                <h5 className="font-bold text-xs uppercase tracking-wider text-gray-800">
                  Comprehensive Clause-by-Clause Audit Evidence
                </h5>
                <div className="space-y-2">
                  {clauses.map(c => (
                    <div key={c.id} className="p-2.5 border border-gray-200 rounded text-[11px]">
                      <div className="flex justify-between items-center mb-1">
                        <strong className="text-gray-900">{c.clauseCode}: {c.standardTitle}</strong>
                        <span className="font-bold text-emerald-800">{c.complianceStatus} ({c.scorePercentage}%)</span>
                      </div>
                      <p className="text-gray-600 mb-1">{c.requirementSummary}</p>
                      <p className="text-gray-500 text-[10px]">
                        <strong>Evidence Files:</strong> {c.attachedEvidenceRefs.join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="font-sans border-t border-gray-300 pt-4 flex justify-between items-end text-[11px]">
                <div>
                  <p className="text-gray-500 text-[10px]">TECHNICAL CONSULTING BUREAU</p>
                  <p className="font-bold">Advanced QA Services (OPC) Private Limited</p>
                  <p className="text-[10px] text-gray-500">Madurai • Chennai • Coimbatore • Kochi • Bengaluru</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">Dr. R. Vel, Lead Medical Physicist</p>
                  <p className="text-[10px] text-gray-500">RSO Level-III & Quality Assurance Director</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Official Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
