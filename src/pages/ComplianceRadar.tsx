import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { RegionalComplianceMetric } from '../types';
import { 
  Radar, 
  Search, 
  CheckCircle, 
  AlertTriangle, 
  Download, 
  Send, 
  MapPin, 
  Building2, 
  Radio, 
  Calendar, 
  RefreshCw, 
  Mail, 
  MessageSquare, 
  Copy, 
  Check, 
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';

export const ComplianceRadar: React.FC = () => {
  const { token } = useAuth();
  const [metrics, setMetrics] = useState<RegionalComplianceMetric[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<RegionalComplianceMetric | null>(null);

  // Notification generator state
  const [notificationTemplate, setNotificationTemplate] = useState<'QA_DUE' | 'ELORA_RENEWAL' | 'TLD_CYCLE'>('QA_DUE');
  const [copied, setCopied] = useState(false);

  const fetchRadarData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/compliance-radar', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.metrics || []);
        setSummary(data.summary || null);
        if (data.metrics && data.metrics.length > 0 && !selectedDistrict) {
          setSelectedDistrict(data.metrics[0]);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRadarData();
  }, [token]);

  const filteredMetrics = metrics.filter(m => {
    if (search) {
      const q = search.toLowerCase();
      return m.district.toLowerCase().includes(q) || m.region.toLowerCase().includes(q);
    }
    return true;
  });

  const getTemplateText = () => {
    const dist = selectedDistrict ? selectedDistrict.district : 'TAMIL NADU';
    if (notificationTemplate === 'QA_DUE') {
      return `[AQAS AERB QA NOTICE] Dear Medical Director / Hospital Admin,
This is an automated regulatory notification from Advanced QA Services (OPC) Private Limited.
AERB Diagnostic Radiology safety regulations mandate an annual Quality Assurance survey for your X-Ray/CT/C-arm equipment. Our lead QA engineers will be servicing ${dist} this week.
Please confirm your preferred survey date to ensure uninterrupted clinical operation and prevent eLORA license suspension.
Contact: +91 98421 84920 | Email: aqas.radiology@gmail.com`;
    } else if (notificationTemplate === 'ELORA_RENEWAL') {
      return `[AERB eLORA LICENSE RENEWAL REMINDER] Dear Hospital Administrator,
Your diagnostic radiology operating license in ${dist} is approaching its statutory expiry date.
To avoid compliance penalties under the Atomic Energy Act, kindly initiate the renewal workflow on the eLORA portal. AQAS provides end-to-end liaison, room layout verification, and QA compliance certificates.
AQAS Helpdesk: +91 98421 84920`;
    } else {
      return `[BARC/AQAS TLD BADGE QUARTERLY CHANGE-OVER]
Attention: Radiation Safety Officer & Radiology In-Charge,
Quarterly TLD Personnel Monitoring Badges (Cards & Cassettes) for radiation workers in ${dist} are due for return. Please pack the exposed badges along with the Control badge and courier them to our QA headquarters for dose reading.
New cycle badges have been dispatched.`;
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(getTemplateText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    const headers = ['District', 'Region', 'Total Institutes', 'Total Equipment', 'QA Compliant Units', 'QA Pending Units', 'License Valid', 'License Expiring Soon', 'TLD Centers', 'Compliance Index %'];
    const rows = filteredMetrics.map(m => [
      m.district,
      m.region,
      m.totalInstitutes,
      m.totalEquipment,
      m.qaCompliantUnits,
      m.qaPendingUnits,
      m.licenseValidUnits,
      m.licenseExpiringSoon,
      m.tldCompliantCenters,
      m.complianceIndexPct + '%'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AQAS_Regional_Compliance_Radar_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="compliance-radar-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-indigo-800 text-indigo-200 text-xs font-semibold border border-indigo-700">
                EXECUTIVE COMMAND CENTER
              </span>
              <span className="text-xs text-indigo-300">South India Regional Coverage</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Regional AERB Compliance Radar & Operations Analytics</h1>
            <p className="text-xs text-indigo-200 mt-1 max-w-2xl">
              Cross-district diagnostic radiology compliance tracking across Tamil Nadu & South India, QA survey completion velocity, license renewal forecasting, and automated batch reminder dispatcher.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchRadarData}
              className="p-2 text-indigo-200 hover:text-white hover:bg-indigo-800/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              id="btn-export-compliance-radar-csv"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="text-xs font-medium text-gray-500">Districts Monitored</div>
            <div className="text-2xl font-extrabold text-gray-900 mt-1">{summary.totalDistricts} Regions</div>
            <div className="text-[11px] text-indigo-600 font-medium mt-0.5">Tamil Nadu & South India</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="text-xs font-medium text-indigo-600">Average Compliance Index</div>
            <div className="text-2xl font-extrabold text-indigo-900 mt-1">{summary.avgCompliance}%</div>
            <div className="text-[11px] text-indigo-600 font-medium mt-0.5">Combined QA & License Index</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="text-xs font-medium text-emerald-600">QA Compliant Units</div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1">{summary.totalQaValid}</div>
            <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Valid CJR certificates</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="text-xs font-medium text-rose-600">QA Pending Backlog</div>
            <div className="text-2xl font-extrabold text-rose-700 mt-1">{summary.totalQaPending}</div>
            <div className="text-[11px] text-rose-600 font-medium mt-0.5">Dispatches required</div>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search district name or region..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: District Ranking List */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">District Compliance Radar Rankings</h3>
          
          {loading ? (
            <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-700 mb-2" />
              <p className="text-xs font-semibold">Computing regional compliance telemetry...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMetrics.map((m) => (
                <div
                  key={m.district}
                  onClick={() => setSelectedDistrict(m)}
                  className={`bg-white rounded-xl border p-4 transition-all cursor-pointer ${
                    selectedDistrict?.district === m.district
                      ? 'border-indigo-500 shadow-xs ring-1 ring-indigo-500'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-indigo-700 shrink-0" />
                      <h4 className="text-sm font-extrabold text-gray-900">{m.district}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                        {m.region}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-600 font-medium">
                        {m.totalInstitutes} Centers | {m.totalEquipment} Equip
                      </span>
                      <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                        m.complianceIndexPct >= 80 
                          ? 'bg-emerald-100 text-emerald-800'
                          : m.complianceIndexPct >= 50
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {m.complianceIndexPct}% Index
                      </span>
                    </div>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="space-y-1">
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden flex">
                      <div
                        className="bg-emerald-500 h-2 transition-all duration-300"
                        style={{ width: `${(m.qaCompliantUnits / Math.max(1, m.totalEquipment)) * 100}%` }}
                        title="QA Compliant"
                      />
                      <div
                        className="bg-rose-400 h-2 transition-all duration-300"
                        style={{ width: `${(m.qaPendingUnits / Math.max(1, m.totalEquipment)) * 100}%` }}
                        title="QA Pending"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
                      <span className="text-emerald-700 font-semibold">QA Done: {m.qaCompliantUnits}</span>
                      <span className="text-rose-600 font-semibold">QA Pending: {m.qaPendingUnits}</span>
                      <span>License Valid: {m.licenseValidUnits}</span>
                      <span className="text-amber-700">Expiring: {m.licenseExpiringSoon}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Automated Batch Reminders Dispatcher */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-1.5">
                <Send className="w-4 h-4 text-indigo-700" />
                <span>Batch Notification Dispatcher</span>
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Targeting: <strong className="text-indigo-900">{selectedDistrict?.district || 'Tamil Nadu'}</strong>
              </p>
            </div>

            {/* Template Selector */}
            <div className="space-y-1.5 text-xs">
              <label className="block font-semibold text-gray-700">Message Type:</label>
              <div className="grid grid-cols-1 gap-1.5">
                <button
                  onClick={() => setNotificationTemplate('QA_DUE')}
                  className={`px-3 py-2 rounded-lg text-left font-bold transition-all cursor-pointer ${
                    notificationTemplate === 'QA_DUE'
                      ? 'bg-indigo-900 text-white shadow-xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  1. Annual QA Survey Due Alert
                </button>
                <button
                  onClick={() => setNotificationTemplate('ELORA_RENEWAL')}
                  className={`px-3 py-2 rounded-lg text-left font-bold transition-all cursor-pointer ${
                    notificationTemplate === 'ELORA_RENEWAL'
                      ? 'bg-indigo-900 text-white shadow-xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  2. eLORA Operating License Expiry
                </button>
                <button
                  onClick={() => setNotificationTemplate('TLD_CYCLE')}
                  className={`px-3 py-2 rounded-lg text-left font-bold transition-all cursor-pointer ${
                    notificationTemplate === 'TLD_CYCLE'
                      ? 'bg-indigo-900 text-white shadow-xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  3. TLD Badge Quarterly Change-Over
                </button>
              </div>
            </div>

            {/* Message Preview Box */}
            <div className="space-y-2">
              <label className="block font-semibold text-gray-700 text-xs">Drafted Notification Content:</label>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 font-mono text-[11px] text-gray-800 leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto">
                {getTemplateText()}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleCopyText}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy Notification'}</span>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 text-[11px] text-gray-500">
              💡 Pre-formatted for direct copy-paste into WhatsApp Business API, SMS Gateway, or Gmail broadcast to hospital administrators.
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
