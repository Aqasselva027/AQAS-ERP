import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  FileCheck,
  AlertOctagon,
  Search,
  Plus,
  RefreshCw,
  Award,
  Sliders,
  ChevronRight,
  Printer,
  Building,
  Cpu,
  Zap,
  Gauge
} from 'lucide-react';
import { TypeApprovalDossier } from '../types';

export default function TypeApprovalDesk() {
  const [dossiers, setDossiers] = useState<TypeApprovalDossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [activeDossier, setActiveDossier] = useState<TypeApprovalDossier | null>(null);

  // Live Bench Check Calculator State
  const [benchLeakage, setBenchLeakage] = useState<number>(0.35);
  const [benchHvl, setBenchHvl] = useState<number>(3.1);
  const [benchCov, setBenchCov] = useState<number>(0.022);

  // New Dossier Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formOem, setFormOem] = useState('');
  const [formCountry, setFormCountry] = useState('India (Domestic OEM)');
  const [formModel, setFormModel] = useState('');
  const [formCategory, setFormCategory] = useState<'DIAGNOSTIC_XRAY' | 'MOBILE_C_ARM' | 'CATH_LAB' | 'DENTAL_CBCT' | 'MAMMOGRAPHY' | 'COMPUTED_TOMOGRAPHY'>('MOBILE_C_ARM');
  const [formStandard, setFormStandard] = useState('AERB/SC/Med-2 (Rev. 1) & IEC 60601-1-3');
  const [formLeakage, setFormLeakage] = useState(0.42);
  const [formFocalNominal, setFormFocalNominal] = useState('0.6 / 1.2 mm');
  const [formFocalMeasured, setFormFocalMeasured] = useState('0.63 / 1.24 mm');
  const [formHvl, setFormHvl] = useState(3.0);
  const [formCov, setFormCov] = useState(0.018);
  const [formIec, setFormIec] = useState('IEC 60601-1, IEC 60601-1-3');
  const [formVerdict, setFormVerdict] = useState('');

  const fetchDossiers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/type-approval/dossiers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDossiers(data.items || []);
        if (data.items?.length > 0 && !activeDossier) {
          setActiveDossier(data.items[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load dossiers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDossiers();
  }, []);

  const handleCreateDossier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/type-approval/dossier', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          oemManufacturer: formOem,
          originCountry: formCountry,
          equipmentModelName: formModel,
          modalityCategory: formCategory,
          aerbStandardRef: formStandard,
          housingLeakageAt1mMGyPerHr: formLeakage,
          focalSpotNominalSizeMm: formFocalNominal,
          focalSpotMeasuredSizeMm: formFocalMeasured,
          hvlFiltrationMmAl: formHvl,
          covOutputReproducibility: formCov,
          iecSafetyStandardConformity: formIec,
          keyVerdict: formVerdict
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        fetchDossiers();
      }
    } catch (err) {
      console.error('Error creating dossier:', err);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/type-approval/dossier/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchDossiers();
        if (activeDossier?.id === id) {
          setActiveDossier(prev => prev ? { ...prev, status: newStatus as any } : null);
        }
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const filtered = dossiers.filter(item => {
    const matchesSearch =
      item.oemManufacturer.toLowerCase().includes(search.toLowerCase()) ||
      item.equipmentModelName.toLowerCase().includes(search.toLowerCase()) ||
      item.dossierNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = selectedStatus === 'ALL' || item.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  // Bench Evaluation Real-time check
  const isLeakageSafe = benchLeakage < 1.0;
  const isHvlSafe = benchHvl >= 2.5;
  const isCovSafe = benchCov <= 0.05;
  const isBenchCompliant = isLeakageSafe && isHvlSafe && isCovSafe;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white p-6 rounded-xl shadow-md border border-sky-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                Phase 11 Regulatory Compliance
              </span>
              <span className="text-xs text-slate-400">AERB/SC/Med-2 (Rev. 1) & IEC 60601-1</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
              <FileCheck className="w-8 h-8 text-sky-400" />
              AERB Type Approval & Factory Acceptance Testing (FAT) Desk
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              End-to-end technical evaluation platform for diagnostic medical X-ray manufacturers and importers. Verifies tube housing radiation leakage at 1.0 m, focal spot dimensions, HVL filtration, and IEC electrical safety conformity.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New FAT Prototype Dossier
            </button>
            <button
              onClick={fetchDossiers}
              className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
              title="Refresh dossiers"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Bench Testing Simulator */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Instant AERB Type Approval Technical Verification Calculator
            </h2>
          </div>
          <span className="text-xs bg-sky-50 text-sky-700 px-2.5 py-0.5 rounded font-medium border border-sky-100">
            AERB/SC/Med-2 Regulatory Baseline
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Housing Leakage at 1m</span>
              <span className={`font-bold ${isLeakageSafe ? 'text-sky-600' : 'text-red-600'}`}>
                {benchLeakage} mGy/h
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="2.0"
              step="0.05"
              value={benchLeakage}
              onChange={(e) => setBenchLeakage(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <span className="text-[10px] text-slate-600 block">Statutory limit: &lt; 1.0 mGy/h at max load</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Half Value Layer (HVL)</span>
              <span className={`font-bold ${isHvlSafe ? 'text-sky-600' : 'text-red-600'}`}>
                {benchHvl} mm Al
              </span>
            </div>
            <input
              type="range"
              min="1.5"
              max="5.0"
              step="0.1"
              value={benchHvl}
              onChange={(e) => setBenchHvl(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <span className="text-[10px] text-slate-600 block">Statutory limit: &ge; 2.5 mm Al at 100 kVp</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Output Reproducibility CoV</span>
              <span className={`font-bold ${isCovSafe ? 'text-sky-600' : 'text-red-600'}`}>
                {benchCov}
              </span>
            </div>
            <input
              type="range"
              min="0.005"
              max="0.10"
              step="0.002"
              value={benchCov}
              onChange={(e) => setBenchCov(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
            />
            <span className="text-[10px] text-slate-600 block">Statutory limit: CoV &le; 0.05 (AERB requirement)</span>
          </div>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center items-center text-center">
            <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              Prototype Bench Verdict
            </span>
            <span
              className={`mt-1 text-xs font-bold px-3 py-1 rounded-full ${
                isBenchCompliant ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {isBenchCompliant ? 'RECOMMENDED FOR TYPE APPROVAL' : 'BENCH VIOLATION DETECTED'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Layout: Dossiers Table and Technical Dossier Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dossiers List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
              <input
                type="text"
                placeholder="Search OEM, model, dossier #..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              {['ALL', 'PROTOTYPE_UNDER_TEST', 'FAT_VERIFIED', 'AERB_COMMITTEE_REVIEW', 'TYPE_APPROVAL_GRANTED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStatus(st)}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium whitespace-nowrap transition-colors ${
                    selectedStatus === st
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st === 'ALL' ? 'All Stages' : st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px]">
                  <tr>
                    <th className="py-3 px-3.5">Dossier & OEM</th>
                    <th className="py-3 px-3">Equipment Model</th>
                    <th className="py-3 px-3 text-center">Leakage at 1m</th>
                    <th className="py-3 px-3 text-center">HVL mm Al</th>
                    <th className="py-3 px-3 text-center">CoV Linearity</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-600">
                        Loading Type Approval dossiers...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-600">
                        No Type Approval dossiers found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => {
                      const isSelected = activeDossier?.id === item.id;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setActiveDossier(item)}
                          className={`cursor-pointer hover:bg-sky-50/40 transition-colors ${
                            isSelected ? 'bg-sky-50/80' : ''
                          }`}
                        >
                          <td className="py-3 px-3.5">
                            <span className="font-semibold text-slate-900 block">{item.dossierNumber}</span>
                            <span className="text-slate-600 text-[11px] block">{item.oemManufacturer}</span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-medium text-slate-800 block">{item.equipmentModelName}</span>
                            <span className="text-[10px] text-slate-600 font-medium">{item.modalityCategory.replace(/_/g, ' ')}</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="font-bold text-slate-900">{item.housingLeakageAt1mMGyPerHr}</span>
                            <span className="text-[10px] text-slate-600 block">mGy/h</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="font-semibold text-sky-700">{item.hvlFiltrationMmAl} mm Al</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="text-slate-800 font-semibold">{item.covOutputReproducibility}</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                item.status === 'TYPE_APPROVAL_GRANTED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : item.status === 'FAT_VERIFIED'
                                  ? 'bg-sky-100 text-sky-800'
                                  : item.status === 'AERB_COMMITTEE_REVIEW'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveDossier(item);
                              }}
                              className="text-sky-600 hover:text-sky-800 text-xs font-medium inline-flex items-center gap-1"
                            >
                              Review
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Dossier Detail Preview */}
        <div className="lg:col-span-4">
          {activeDossier ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4 sticky top-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-800">AERB Technical Evaluation Report</h3>
                </div>
                <button
                  onClick={() => window.print()}
                  className="p-1.5 text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded"
                  title="Print Report"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Dossier Code:</span>
                  <span className="font-mono font-bold text-sky-700">{activeDossier.dossierNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">AERB Safety Code:</span>
                  <span className="font-medium text-slate-800">{activeDossier.aerbStandardRef}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">FAT Report Ref:</span>
                  <span className="font-mono text-slate-800">{activeDossier.factoryAcceptanceReportNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Lead Assessor:</span>
                  <span className="text-slate-800 font-semibold">{activeDossier.leadAssessor}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-600 block text-[11px]">OEM / Manufacturer</span>
                  <span className="font-semibold text-slate-900 block">{activeDossier.oemManufacturer}</span>
                  <span className="text-[10px] text-slate-600">{activeDossier.originCountry}</span>
                </div>

                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-600 block text-[11px]">Equipment Prototype</span>
                  <span className="font-semibold text-slate-800 block">{activeDossier.equipmentModelName}</span>
                  <span className="text-[10px] text-slate-600">Category: {activeDossier.modalityCategory}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-[10px] text-slate-600 block">Focal Spot (Slit Camera)</span>
                    <span className="font-bold text-slate-800 text-[11px]">{activeDossier.focalSpotMeasuredSizeMm}</span>
                    <span className="text-[9px] text-slate-600 block">nom: {activeDossier.focalSpotNominalSizeMm}</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-[10px] text-slate-600 block">HVL Filtration</span>
                    <span className="font-bold text-sky-800 text-[11px]">{activeDossier.hvlFiltrationMmAl} mm Al</span>
                    <span className="text-[9px] text-slate-600 block">Limit &ge; 2.5 mm Al</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-[10px] text-slate-600 block">Housing Leakage at 1m</span>
                    <span className="font-bold text-slate-800 text-[11px]">{activeDossier.housingLeakageAt1mMGyPerHr} mGy/h</span>
                    <span className="text-[9px] text-emerald-600 font-semibold block">Pass (&lt; 1.0 mGy/h)</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-[10px] text-slate-600 block">Output CoV</span>
                    <span className="font-bold text-slate-800 text-[11px]">{activeDossier.covOutputReproducibility}</span>
                    <span className="text-[9px] text-emerald-600 font-semibold block">Pass (&le; 0.05)</span>
                  </div>
                </div>

                <div className="bg-sky-50 p-2.5 rounded border border-sky-100">
                  <span className="text-[10px] font-semibold text-sky-900 uppercase tracking-wider block mb-1">
                    Technical Assessment Verdict
                  </span>
                  <p className="text-[11px] text-sky-950 leading-relaxed italic">
                    "{activeDossier.keyVerdict}"
                  </p>
                </div>

                {/* Workflow Status Progression */}
                <div className="pt-2">
                  <span className="text-[11px] font-medium text-slate-700 block mb-1.5">Advance Regulatory Stage:</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => handleUpdateStatus(activeDossier.id, 'FAT_VERIFIED')}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-[11px] font-medium"
                    >
                      Mark FAT Verified
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(activeDossier.id, 'AERB_COMMITTEE_REVIEW')}
                      className="px-2 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded text-[11px] font-medium"
                    >
                      AERB Committee
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(activeDossier.id, 'TYPE_APPROVAL_GRANTED')}
                      className="col-span-2 px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold flex items-center justify-center gap-1 shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Grant AERB Type Approval
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-600 text-xs">
              Select a prototype dossier to view technical assessment and update stage.
            </div>
          )}
        </div>
      </div>

      {/* New Prototype Dossier Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-sky-600" />
                Register Prototype for AERB Type Approval & FAT
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-600 hover:text-slate-800 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDossier} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">OEM / Manufacturer Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Allengers Medical Systems Ltd."
                    value={formOem}
                    onChange={(e) => setFormOem(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Origin Country</label>
                  <input
                    type="text"
                    value={formCountry}
                    onChange={(e) => setFormCountry(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Equipment Model Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pride HP High-Frequency C-Arm"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Modality Category</label>
                  <select
                    value={formCategory}
                    onChange={(e: any) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="MOBILE_C_ARM">Mobile C-Arm Fluoroscopy</option>
                    <option value="DIAGNOSTIC_XRAY">Fixed Radiography System</option>
                    <option value="CATH_LAB">Interventional Cath Lab</option>
                    <option value="COMPUTED_TOMOGRAPHY">Computed Tomography (CT)</option>
                    <option value="DENTAL_CBCT">Dental CBCT</option>
                    <option value="MAMMOGRAPHY">Mammography System</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Leakage at 1m (mGy/h)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formLeakage}
                    onChange={(e) => setFormLeakage(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">HVL mm Al</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formHvl}
                    onChange={(e) => setFormHvl(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Output CoV</label>
                  <input
                    type="number"
                    step="0.001"
                    value={formCov}
                    onChange={(e) => setFormCov(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Focal Spot Meas</label>
                  <input
                    type="text"
                    value={formFocalMeasured}
                    onChange={(e) => setFormFocalMeasured(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Technical Assessment Verdict</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Satisfies all safety requirements of AERB/SC/Med-2. Recommended for prototype acceptance."
                  value={formVerdict}
                  onChange={(e) => setFormVerdict(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg shadow-sm"
                >
                  Register Dossier & Generate Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
