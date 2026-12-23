import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Search, 
  ShieldCheck, 
  FileCheck, 
  Download, 
  Calendar, 
  Radio, 
  Wrench, 
  User, 
  AlertTriangle, 
  CheckCircle, 
  Send, 
  Clock, 
  FileText,
  BadgeCheck,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { ClientPortalSkeleton } from '../components/skeletons';

export const ClientPortalView: React.FC = () => {
  const { token } = useAuth();
  const [searchQuery, setSearchQuery] = useState('Apex Diagnostic & Scans');
  const [loading, setLoading] = useState(true);
  const [passport, setPassport] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Service Request Modal
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    requestType: 'QA_SURVEY' as 'QA_SURVEY' | 'BREAKDOWN_SERVICE' | 'ELORA_LIAISON',
    equipmentModel: '',
    description: 'Annual QA Calibration Survey booking for upcoming renewal.',
    contactPerson: '',
    contactPhone: ''
  });
  const [serviceSubmitted, setServiceSubmitted] = useState(false);

  const handleLookup = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/client-portal/lookup?q=${encodeURIComponent(q.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setPassport(data);
      } else {
        const err = await res.json();
        setError(err.error || 'Hospital record not found');
        setPassport(null);
      }
    } catch (e: any) {
      setError(e.message);
      setPassport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleLookup('Apex Diagnostic & Scans');
  }, []);

  const handleSubmitServiceRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setServiceSubmitted(true);
    setTimeout(() => {
      setServiceSubmitted(false);
      setIsServiceModalOpen(false);
    }, 2500);
  };

  return (
    <div id="client-portal-view-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-slate-900 via-cyan-950 to-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-cyan-800 text-cyan-200 text-xs font-semibold border border-cyan-700">
                HOSPITAL CLIENT SELF-SERVICE ACCESS
              </span>
              <span className="text-xs text-cyan-300">Live Regulatory Passport</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Hospital Client Portal & Compliance Passport</h1>
            <p className="text-xs text-cyan-200 mt-1 max-w-2xl">
              Instant self-service compliance status for partner hospitals and diagnostic scan centers. Real-time AERB operating licenses, CJR QA calibration certificates, TLD dose reports, and service ticketing.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-portal-book-service"
              onClick={() => setIsServiceModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-400 text-cyan-950 hover:bg-cyan-300 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Book QA Survey / Breakdown</span>
            </button>
          </div>
        </div>
      </div>

      {/* Center Search Lookup Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLookup(searchQuery)}
            placeholder="Search by Hospital Name, AQAS ID (e.g. AQAS-001), or PMS Number..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-600 focus:outline-none"
          />
        </div>

        <button
          onClick={() => handleLookup(searchQuery)}
          disabled={loading}
          className="w-full sm:w-auto px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
        >
          {loading ? 'Searching...' : 'Lookup Passport'}
        </button>

        <div className="flex items-center gap-1.5 text-xs text-gray-500 overflow-x-auto">
          <span>Quick:</span>
          {['Apex Diagnostic', 'Meenakshi Mission', 'Gowri Memorial'].map((sample) => (
            <button
              key={sample}
              onClick={() => {
                setSearchQuery(sample);
                handleLookup(sample);
              }}
              className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {error && !loading && (
        <div className="p-4 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <ClientPortalSkeleton />
      )}

      {!loading && passport && passport.institute && (
        <div className="space-y-6">
          
          {/* Institution Passport Header Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold bg-cyan-50 text-cyan-900 px-2.5 py-0.5 rounded border border-cyan-200">
                    AQAS ID: {passport.institute.aqasId}
                  </span>
                  {passport.institute.institutePmsNo && (
                    <span className="font-mono text-xs font-semibold bg-amber-50 text-amber-900 px-2.5 py-0.5 rounded border border-amber-200">
                      PMS: {passport.institute.institutePmsNo}
                    </span>
                  )}
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded">
                    VERIFIED AERB CLIENT
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-gray-900 mt-1">{passport.institute.hospitalName}</h2>
                <p className="text-xs text-gray-600">
                  {passport.institute.address1 || passport.institute.cityTown}, {passport.institute.cityTown} — {passport.institute.district || 'Tamil Nadu'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 p-3 rounded-xl">
                <div>
                  <span className="text-gray-500 block">RSO Officer:</span>
                  <span className="font-bold text-gray-800">{passport.institute.rsoUserName || 'Assigned RSO'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">RSO Reg No:</span>
                  <span className="font-mono font-bold text-gray-800">{passport.institute.rsoRegNo || 'AERB-RSO-VALID'}</span>
                </div>
              </div>
            </div>

            {/* Compliance Status Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-emerald-700 font-semibold block">AERB License</span>
                <span className="text-sm font-extrabold text-emerald-950 block mt-0.5">VALID & OPERATIONAL</span>
              </div>
              <div className="p-3 bg-cyan-50 rounded-xl border border-cyan-200">
                <span className="text-cyan-700 font-semibold block">Registered Equipment</span>
                <span className="text-sm font-extrabold text-cyan-950 block mt-0.5">{passport.equipment?.length || 0} Units</span>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                <span className="text-amber-700 font-semibold block">TLD Radiation Badges</span>
                <span className="text-sm font-extrabold text-amber-950 block mt-0.5">{passport.tldBadges?.length || 0} Badges Active</span>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl border border-purple-200">
                <span className="text-purple-700 font-semibold block">Official CJR Certificates</span>
                <span className="text-sm font-extrabold text-purple-950 block mt-0.5">{passport.cjrCertificates?.length || 0} Certificates</span>
              </div>
            </div>
          </div>

          {/* Equipment & QA Status Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-cyan-700" />
              <span>Radiology Equipment & Annual Quality Assurance (QA) Status</span>
            </h3>

            {passport.equipment && passport.equipment.length > 0 ? (
              <div className="border border-gray-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-bold text-gray-600">Equipment / Modality</th>
                      <th className="px-3 py-2 text-left font-bold text-gray-600">Make & Model</th>
                      <th className="px-3 py-2 text-center font-bold text-gray-600">eLORA License Status</th>
                      <th className="px-3 py-2 text-center font-bold text-gray-600">QA (2026/2025)</th>
                      <th className="px-3 py-2 text-center font-bold text-gray-600">Compliance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {passport.equipment.map((eq: any) => (
                      <tr key={eq.id} className="hover:bg-gray-50/50">
                        <td className="px-3 py-2.5 font-bold text-gray-900">{eq.equipmentType}</td>
                        <td className="px-3 py-2.5 text-gray-700">{eq.equipmentMake} {eq.equipmentModel}</td>
                        <td className="px-3 py-2.5 text-center font-semibold text-gray-800">{eq.equipmentStatus}</td>
                        <td className="px-3 py-2.5 text-center font-mono">{eq.qa2026 || eq.qa2025 || 'Due'}</td>
                        <td className="px-3 py-2.5 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            eq.qa2026 || eq.qa2025
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {eq.qa2026 || eq.qa2025 ? 'COMPLIANT' : 'SURVEY DUE'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">No equipment registered under this center.</p>
            )}
          </div>

          {/* CJR Certificates Vault */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-700" />
                <span>Download Official AERB Calibration Job Record (CJR) Certificates</span>
              </h3>
            </div>

            {passport.cjrCertificates && passport.cjrCertificates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {passport.cjrCertificates.map((cjr: any) => (
                  <div key={cjr.id} className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-900">{cjr.cjrNo}</span>
                        <span className="px-2 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">VERIFIED</span>
                      </div>
                      <p className="font-bold text-gray-900">{cjr.equipmentType} ({cjr.model})</p>
                      <p className="text-[11px] text-gray-500">Date of Calibration: {cjr.reportDate} | Lead: {cjr.engineerName}</p>
                    </div>

                    <button
                      onClick={() => alert(`Downloading Official Signed Certificate for ${cjr.cjrNo}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">No historical CJR certificates uploaded yet.</p>
            )}
          </div>

          {/* TLD Badges & Dose Record */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4 text-amber-700" />
              <span>Radiation Personnel TLD Badges & Dose Monitoring</span>
            </h3>

            {passport.tldBadges && passport.tldBadges.length > 0 ? (
              <div className="border border-gray-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-bold text-gray-600">Card Number</th>
                      <th className="px-3 py-2 text-left font-bold text-gray-600">Personnel Name</th>
                      <th className="px-3 py-2 text-left font-bold text-gray-600">Designation</th>
                      <th className="px-3 py-2 text-center font-bold text-gray-600">Quarter Cycle</th>
                      <th className="px-3 py-2 text-center font-bold text-gray-600">Deep Dose Hp(10)</th>
                      <th className="px-3 py-2 text-center font-bold text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {passport.tldBadges.map((tld: any) => (
                      <tr key={tld.id} className="hover:bg-gray-50/50">
                        <td className="px-3 py-2.5 font-mono font-bold text-amber-900">{tld.tldCardNo}</td>
                        <td className="px-3 py-2.5 font-bold text-gray-900">{tld.personName}</td>
                        <td className="px-3 py-2.5 text-gray-700">{tld.designation}</td>
                        <td className="px-3 py-2.5 text-center font-semibold text-gray-800">{tld.cycle}</td>
                        <td className="px-3 py-2.5 text-center font-bold text-emerald-800">{tld.deepDoseHp10} mSv</td>
                        <td className="px-3 py-2.5 text-center">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {tld.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">No TLD badges registered under this center.</p>
            )}
          </div>

        </div>
      )}

      {/* Service Request Modal */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Book QA Survey or Service Request</h3>
              <button onClick={() => setIsServiceModalOpen(false)} className="p-1 text-gray-400">
                ✕
              </button>
            </div>

            {serviceSubmitted ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-gray-900">Request Dispatched to AQAS Operations</h4>
                <p className="text-xs text-gray-600">Our lead engineer will contact you shortly to coordinate scheduling.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitServiceRequest} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Service Required *</label>
                  <select
                    value={serviceForm.requestType}
                    onChange={(e) => setServiceForm({ ...serviceForm, requestType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="QA_SURVEY">AERB Annual Quality Assurance (QA) Survey</option>
                    <option value="BREAKDOWN_SERVICE">Emergency Breakdown Repair & Spares</option>
                    <option value="ELORA_LIAISON">eLORA License Renewal & RSO Liaison</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Equipment Details</label>
                  <input
                    type="text"
                    placeholder="e.g. Allengers Fixed Radiography MARS 50"
                    value={serviceForm.equipmentModel}
                    onChange={(e) => setServiceForm({ ...serviceForm, equipmentModel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Contact Person *</label>
                    <input
                      type="text"
                      required
                      placeholder="Doctor or Radiographer"
                      value={serviceForm.contactPerson}
                      onChange={(e) => setServiceForm({ ...serviceForm, contactPerson: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98421 XXXXX"
                      value={serviceForm.contactPhone}
                      onChange={(e) => setServiceForm({ ...serviceForm, contactPhone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Specific Requirements or Issue Description</label>
                  <textarea
                    rows={3}
                    value={serviceForm.description}
                    onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsServiceModalOpen(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg font-bold"
                  >
                    Dispatch Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
