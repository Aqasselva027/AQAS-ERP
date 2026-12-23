import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PublicVerifiedCertificate } from '../types';
import {
  ShieldCheck,
  QrCode,
  Search,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Clock,
  Calendar,
  Building2,
  Radio,
  Lock,
  ExternalLink,
  Plus,
  Eye,
  X,
  Copy,
  Check
} from 'lucide-react';

export const CertificateVerificationVault: React.FC = () => {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'vault' | 'verify'>('verify');
  const [certificates, setCertificates] = useState<PublicVerifiedCertificate[]>([]);
  const [loading, setLoading] = useState(true);

  // Public Verification State
  const [searchQuery, setSearchQuery] = useState('AQAS/QA-CERT/2026/TN-084');
  const [verificationResult, setVerificationResult] = useState<{
    verified: boolean;
    certificate?: PublicVerifiedCertificate;
    error?: string;
  } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  // New Issue Modal
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [issueForm, setIssueForm] = useState({
    hospitalName: 'Devadoss Multi-Speciality Hospital, Madurai',
    equipmentModel: 'Allengers MARS 50 Fixed Radiography Unit',
    serialNumber: 'SN-ALLENG-8812',
    modality: 'FIXED_XRAY' as any,
    leadPhysicist: 'Dr. R. Vel, M.Sc, DipRP (BARC) [RSO-III]',
    calibratedToolsText: 'RaySafe X2 R/F Sensor (Cal: BARC/2025/1102)\nRaySafe Light Sensor\nAluminium 99.9% Filters (HVL Set)',
    overallResult: 'COMPLIANT_PASS' as any,
    aerbEloraRef: 'AERB/RSD/QA-REP/2026/DEV-XR01'
  });

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/certificate-vault/certificates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCertificates(data.items || []);
      }
    } catch (err) {
      console.error('Failed to load certificates', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
    handleVerify('AQAS/QA-CERT/2026/TN-084');
  }, []);

  const handleVerify = async (queryToUse?: string) => {
    const q = queryToUse || searchQuery;
    if (!q.trim()) return;
    try {
      setVerifying(true);
      const encoded = encodeURIComponent(q.trim());
      const res = await fetch(`/api/certificate-vault/verify/${encoded}`);
      if (res.ok) {
        const data = await res.json();
        setVerificationResult(data);
      } else {
        const err = await res.json();
        setVerificationResult({ verified: false, error: err.error || 'Certificate not found' });
      }
    } catch (err) {
      setVerificationResult({ verified: false, error: 'Network error verifying certificate' });
    } finally {
      setVerifying(false);
    }
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const tools = issueForm.calibratedToolsText.split('\n').filter(t => t.trim().length > 0);
      const res = await fetch('/api/certificate-vault/issue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          hospitalName: issueForm.hospitalName,
          equipmentModel: issueForm.equipmentModel,
          serialNumber: issueForm.serialNumber,
          modality: issueForm.modality,
          leadPhysicist: issueForm.leadPhysicist,
          calibratedToolsUsed: tools,
          overallResult: issueForm.overallResult,
          aerbEloraRef: issueForm.aerbEloraRef
        })
      });
      if (res.ok) {
        setIsIssueModalOpen(false);
        fetchCertificates();
      }
    } catch (err) {
      console.error('Failed to issue certificate', err);
    }
  };

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2500);
  };

  return (
    <div id="certificate-verification-vault-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 shrink-0">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Cryptographic QA Certificate Trust Vault</h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                AERB Public Trust Engine
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Anti-tamper cryptographic verification of diagnostic radiology QA reports. Hospitals, NABH auditors, and AERB/DRS inspectors can authenticate test validity via SHA-256 hash or certificate number.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="issue-crypt-cert-btn"
            onClick={() => setIsIssueModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Authenticated Certificate</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-gray-200 mb-6 gap-6">
        <button
          onClick={() => setActiveTab('verify')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'verify'
              ? 'border-teal-800 text-teal-900'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Public Authenticity Verification Portal</span>
        </button>

        <button
          onClick={() => setActiveTab('vault')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'vault'
              ? 'border-teal-800 text-teal-900'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Published Certificates Ledger ({certificates.length})</span>
        </button>
      </div>

      {/* Tab 1: Public Verification Portal */}
      {activeTab === 'verify' && (
        <div className="space-y-6">
          {/* Verification Search Box */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
            <h3 className="text-base font-bold text-gray-900 mb-1">Verify Diagnostic Radiology QA Certificate</h3>
            <p className="text-xs text-gray-500 mb-4">
              Enter Certificate No. (e.g. <code>AQAS/QA-CERT/2026/TN-084</code>) or 64-character SHA-256 cryptographic digest.
            </p>

            <form
              onSubmit={e => {
                e.preventDefault();
                handleVerify();
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. AQAS/QA-CERT/2026/TN-084"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <button
                type="submit"
                disabled={verifying}
                className="px-6 py-2.5 rounded-xl bg-teal-800 text-white text-xs font-bold hover:bg-teal-900 transition-colors shadow-xs cursor-pointer shrink-0"
              >
                {verifying ? 'Querying Trust Ledger...' : 'Authenticate Certificate'}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-gray-500">
              <span>Try quick sample:</span>
              {certificates.slice(0, 3).map(c => (
                <button
                  key={c.id}
                  onClick={() => {
                    setSearchQuery(c.certificateNumber);
                    handleVerify(c.certificateNumber);
                  }}
                  className="text-teal-800 font-mono font-bold hover:underline cursor-pointer"
                >
                  {c.certificateNumber}
                </button>
              ))}
            </div>
          </div>

          {/* Verification Result Card */}
          {verificationResult && (
            <div>
              {verificationResult.verified && verificationResult.certificate ? (
                <div className="bg-white border-2 border-emerald-500/80 rounded-2xl p-6 shadow-sm">
                  {/* Status Banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                            Cryptographically Authenticated & Valid
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300">
                            AERB Compliant
                          </span>
                        </div>
                        <h2 className="text-xl font-black text-gray-900 mt-0.5 font-mono">
                          {verificationResult.certificate.certificateNumber}
                        </h2>
                      </div>
                    </div>

                    <div className="text-right text-xs">
                      <div className="text-gray-500">Audit Verifications:</div>
                      <div className="font-extrabold text-teal-900 text-base">
                        {verificationResult.certificate.validationHits} checks logged
                      </div>
                      <div className="text-[10px] text-gray-400">Last: {verificationResult.certificate.lastVerifiedAt}</div>
                    </div>
                  </div>

                  {/* SHA-256 Digest */}
                  <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="font-bold text-gray-600 shrink-0">SHA-256:</span>
                      <span className="font-mono text-[11px] text-gray-700 truncate">{verificationResult.certificate.sha256Hash}</span>
                    </div>
                    <button
                      onClick={() => copyHash(verificationResult.certificate!.sha256Hash)}
                      className="text-gray-500 hover:text-teal-800 flex items-center gap-1 font-semibold text-[11px] shrink-0 cursor-pointer"
                    >
                      {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedHash ? 'Copied' : 'Copy Hash'}</span>
                    </button>
                  </div>

                  {/* Machine & Medical Physics Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div className="space-y-3 text-xs">
                      <h4 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-1">
                        Diagnostic Installation Details
                      </h4>
                      <p><span className="text-gray-500">Hospital Institute: </span><strong className="text-gray-900">{verificationResult.certificate.hospitalName}</strong></p>
                      <p><span className="text-gray-500">Equipment Model: </span><strong className="text-gray-900">{verificationResult.certificate.equipmentModel}</strong></p>
                      <p><span className="text-gray-500">Machine Serial Number: </span><span className="font-mono font-bold text-gray-800">{verificationResult.certificate.serialNumber}</span></p>
                      <p><span className="text-gray-500">Diagnostic Modality: </span><span className="font-bold text-teal-900">{verificationResult.certificate.modality.replace(/_/g, ' ')}</span></p>
                      <p><span className="text-gray-500">AERB eLORA Filing Reference: </span><span className="font-mono text-gray-700">{verificationResult.certificate.aerbEloraRef}</span></p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <h4 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-1">
                        Quality Assurance & Statutory Authority
                      </h4>
                      <p><span className="text-gray-500">Tested On: </span><strong>{verificationResult.certificate.testedDate}</strong></p>
                      <p><span className="text-gray-500">QA Validity Expiry: </span><strong className="text-emerald-800">{verificationResult.certificate.expiryDate}</strong> (2 Years)</p>
                      <p><span className="text-gray-500">Lead Medical Physicist: </span><strong>{verificationResult.certificate.leadPhysicist}</strong></p>
                      <p><span className="text-gray-500">RSO Approval No: </span><span className="font-mono font-bold text-gray-800">{verificationResult.certificate.rsoApprovalNo}</span></p>

                      <div>
                        <span className="text-gray-500 block mb-1">Calibrated Standards Used (BARC Traceable):</span>
                        <div className="space-y-0.5">
                          {verificationResult.certificate.calibratedToolsUsed.map((tool, idx) => (
                            <div key={idx} className="bg-gray-100 px-2 py-0.5 rounded-md text-[11px] font-mono text-gray-700">
                              • {tool}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* QR Verification Seal */}
                  <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-teal-800" />
                      <span>URL: <span className="font-mono text-gray-700">{verificationResult.certificate.qrVerificationUrl}</span></span>
                    </div>
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Authentic State-Recognized Report
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-xs">
                  <AlertCircle className="w-10 h-10 text-rose-600 mx-auto mb-2" />
                  <h3 className="text-base font-bold text-rose-900">Certificate Authentication Failed</h3>
                  <p className="text-rose-700 mt-1 max-w-md mx-auto">
                    {verificationResult.error || 'The requested certificate identifier does not match any authentic QA test reports issued by AQAS.'}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-2">
                    Please verify the Certificate Number or contact the AQAS Regulatory Affairs desk at regulatory@aqas.in.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Certificate Vault Ledger */}
      {activeTab === 'vault' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Registered QA Reports Ledger</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                All cryptographically signed certificates issued under AQAS AERB Agency Recognition.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
              <thead className="bg-gray-50 font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Certificate # & Hash</th>
                  <th className="py-3 px-4">Hospital & Location</th>
                  <th className="py-3 px-4">Modality & Model</th>
                  <th className="py-3 px-4">Test Date</th>
                  <th className="py-3 px-4">Valid Until</th>
                  <th className="py-3 px-4">Audit Hits</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {certificates.map(cert => (
                  <tr key={cert.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-teal-800">{cert.certificateNumber}</div>
                      <div className="font-mono text-[10px] text-gray-400 truncate max-w-xs">{cert.sha256Hash}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-gray-800">
                      {cert.hospitalName}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900">{cert.equipmentModel}</div>
                      <div className="text-[10px] text-gray-500">{cert.modality.replace(/_/g, ' ')} • {cert.serialNumber}</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600">{cert.testedDate}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-800">{cert.expiryDate}</td>
                    <td className="py-3.5 px-4 font-bold text-gray-700">{cert.validationHits} hits</td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => {
                          setSearchQuery(cert.certificateNumber);
                          setActiveTab('verify');
                          handleVerify(cert.certificateNumber);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-bold hover:bg-teal-100 flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Publish Certificate Modal */}
      {isIssueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Publish Cryptographic QA Certificate</h3>
              <button
                onClick={() => setIsIssueModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleIssueCertificate} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Hospital Name *</label>
                <input
                  type="text"
                  required
                  value={issueForm.hospitalName}
                  onChange={e => setIssueForm({ ...issueForm, hospitalName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Equipment Model *</label>
                  <input
                    type="text"
                    required
                    value={issueForm.equipmentModel}
                    onChange={e => setIssueForm({ ...issueForm, equipmentModel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Serial Number</label>
                  <input
                    type="text"
                    value={issueForm.serialNumber}
                    onChange={e => setIssueForm({ ...issueForm, serialNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Modality</label>
                  <select
                    value={issueForm.modality}
                    onChange={e => setIssueForm({ ...issueForm, modality: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  >
                    <option value="FIXED_XRAY">Fixed Radiography X-Ray</option>
                    <option value="C_ARM">Mobile C-Arm Fluoroscopy</option>
                    <option value="CATH_LAB">Interventional Cath Lab</option>
                    <option value="DENTAL_CBCT">Dental CBCT / OPG</option>
                    <option value="MAMMOGRAPHY">Mammography System</option>
                    <option value="CT_SCANNER">CT Scanner (Multi-slice)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Overall Test Result</label>
                  <select
                    value={issueForm.overallResult}
                    onChange={e => setIssueForm({ ...issueForm, overallResult: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-bold"
                  >
                    <option value="COMPLIANT_PASS">COMPLIANT PASS</option>
                    <option value="CONDITIONAL_PASS">CONDITIONAL PASS</option>
                    <option value="FAILED_PROHIBITED">FAILED PROHIBITED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Lead Medical Physicist / Signatory</label>
                <input
                  type="text"
                  value={issueForm.leadPhysicist}
                  onChange={e => setIssueForm({ ...issueForm, leadPhysicist: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Calibrated Test Standards Used (one per line)</label>
                <textarea
                  rows={3}
                  value={issueForm.calibratedToolsText}
                  onChange={e => setIssueForm({ ...issueForm, calibratedToolsText: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">eLORA Filing Reference Number</label>
                <input
                  type="text"
                  value={issueForm.aerbEloraRef}
                  onChange={e => setIssueForm({ ...issueForm, aerbEloraRef: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsIssueModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Cryptographically Sign & Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
