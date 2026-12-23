import React, { useState, useEffect } from 'react';
import {
  Scan,
  Activity,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Plus,
  RefreshCw,
  Search,
  Sliders,
  Award,
  Layers,
  Sparkles,
  Printer,
  ChevronRight
} from 'lucide-react';
import { DicomQcEvaluation } from '../types';

export default function DicomQcAnalyzer() {
  const [evaluations, setEvaluations] = useState<DicomQcEvaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedModality, setSelectedModality] = useState<string>('ALL');
  const [activeCert, setActiveCert] = useState<DicomQcEvaluation | null>(null);

  // Interactive MTF Simulation State
  const [simResolution, setSimResolution] = useState<number>(3.4);
  const [simPitch, setSimPitch] = useState<number>(140);
  const [simResult, setSimResult] = useState<{
    nyquistLimitLpMm: number;
    mtf50LpMm: number;
    mtf10LpMm: number;
    passed: boolean;
    verdict: string;
  } | null>(null);

  // New Evaluation Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formHospital, setFormHospital] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formModality, setFormModality] = useState<'DR_SYSTEM' | 'CR_READER' | 'DIGITAL_MAMMOGRAPHY' | 'CBCT_DENTAL' | 'CT_DETECTOR'>('DR_SYSTEM');
  const [formSerial, setFormSerial] = useState('');
  const [formPhantom, setFormPhantom] = useState<'LEEDS_TOR_18FG' | 'SMPTE_TG18' | 'HUTTNER_LINE_PAIR' | 'AAPM_CT_PERFORMANCE'>('LEEDS_TOR_18FG');
  const [formKvp, setFormKvp] = useState(75);
  const [formMas, setFormMas] = useState(5.0);
  const [formResolution, setFormResolution] = useState(3.2);
  const [formTolerance, setFormTolerance] = useState(2.8);
  const [formSnr, setFormSnr] = useState(46.5);
  const [formCnr, setFormCnr] = useState(8.0);
  const [formUniformity, setFormUniformity] = useState(2.0);
  const [formDefects, setFormDefects] = useState(8);
  const [formFindings, setFormFindings] = useState('');

  const fetchEvaluations = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/dicom-qc/evaluations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEvaluations(data.items || []);
        if (data.items?.length > 0 && !activeCert) {
          setActiveCert(data.items[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load DICOM evaluations:', err);
    } finally {
      setLoading(false);
    }
  };

  const runMtfSimulation = async (resVal: number, pitchVal: number) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/dicom-qc/simulate-mtf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ spatialResolutionLpMm: resVal, detectorPitchMicrons: pitchVal })
      });
      if (res.ok) {
        const data = await res.json();
        setSimResult(data);
      }
    } catch (err) {
      console.error('Failed to simulate MTF:', err);
    }
  };

  useEffect(() => {
    fetchEvaluations();
    runMtfSimulation(simResolution, simPitch);
  }, []);

  const handleSimChange = (newRes: number, newPitch: number) => {
    setSimResolution(newRes);
    setSimPitch(newPitch);
    runMtfSimulation(newRes, newPitch);
  };

  const handleCreateEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/dicom-qc/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          hospitalName: formHospital,
          equipmentModel: formModel,
          modality: formModality,
          detectorSerial: formSerial,
          phantomUsed: formPhantom,
          acquisitionKvp: formKvp,
          acquisitionMas: formMas,
          spatialResolutionLpMm: formResolution,
          spatialResolutionTolerance: formTolerance,
          snrValue: formSnr,
          cnrValue: formCnr,
          uniformityIndexPercent: formUniformity,
          pixelDefectsCount: formDefects,
          findings: formFindings
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        fetchEvaluations();
      }
    } catch (err) {
      console.error('Error saving evaluation:', err);
    }
  };

  const filtered = evaluations.filter(item => {
    const matchesSearch =
      item.hospitalName.toLowerCase().includes(search.toLowerCase()) ||
      item.equipmentModel.toLowerCase().includes(search.toLowerCase()) ||
      item.evaluationCode.toLowerCase().includes(search.toLowerCase()) ||
      item.detectorSerial.toLowerCase().includes(search.toLowerCase());
    const matchesModality = selectedModality === 'ALL' || item.modality === selectedModality;
    return matchesSearch && matchesModality;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-xl shadow-md border border-indigo-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Phase 11 Clinical Medical Physics
              </span>
              <span className="text-xs text-slate-400">AAPM TG-18 & DIN 6868-157</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
              <Scan className="w-8 h-8 text-indigo-400" />
              PACS / DICOM Image Quality & MTF Spatial Resolution Analyzer
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Quantitative flat panel detector (FPD) performance analysis, Modulation Transfer Function (MTF 50%/10%), Signal-to-Noise Ratio (SNR), Contrast-to-Noise Ratio (CNR), and Leeds TOR 18FG test pattern verification.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New Image QC Audit
            </button>
            <button
              onClick={fetchEvaluations}
              className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
              title="Refresh evaluations"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive MTF & Spatial Resolution Simulator */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Interactive MTF & Nyquist Frequency Physical Model
            </h2>
          </div>
          <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium border border-indigo-100">
            Real-Time Metrology Simulator
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Measured Spatial Resolution (lp/mm)</span>
                <span className="font-bold text-indigo-600">{simResolution} lp/mm</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="6.0"
                step="0.1"
                value={simResolution}
                onChange={(e) => handleSimChange(parseFloat(e.target.value), simPitch)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                <span>1.0 (CT / Low-Res)</span>
                <span>2.8 (AERB DR Limit)</span>
                <span>6.0 (Mammo High-Res)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Detector Pixel Pitch (µm)</span>
                <span className="font-bold text-indigo-600">{simPitch} µm</span>
              </div>
              <input
                type="range"
                min="50"
                max="200"
                step="5"
                value={simPitch}
                onChange={(e) => handleSimChange(simResolution, parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                <span>50 µm (Mammo)</span>
                <span>140 µm (Standard DR)</span>
                <span>200 µm (General Rad)</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200/80 flex flex-col justify-center space-y-2">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Calculated MTF Performance
            </h3>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-white p-2.5 rounded border border-slate-200">
                <span className="text-[11px] text-slate-600 block">MTF at 50%</span>
                <span className="text-base font-bold text-indigo-700">{simResult?.mtf50LpMm || '--'} lp/mm</span>
              </div>
              <div className="bg-white p-2.5 rounded border border-slate-200">
                <span className="text-[11px] text-slate-600 block">MTF at 10% (Cutoff)</span>
                <span className="text-base font-bold text-indigo-700">{simResult?.mtf10LpMm || '--'} lp/mm</span>
              </div>
              <div className="bg-white p-2.5 rounded border border-slate-200">
                <span className="text-[11px] text-slate-600 block">Nyquist Limit</span>
                <span className="text-base font-bold text-slate-800">{simResult?.nyquistLimitLpMm || '--'} lp/mm</span>
              </div>
              <div className="bg-white p-2.5 rounded border border-slate-200">
                <span className="text-[11px] text-slate-600 block">AERB Verdict</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded inline-block mt-0.5 ${
                  simResult?.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  {simResult?.passed ? 'COMPLIANT' : 'NON-COMPLIANT'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-50/50 rounded-lg p-4 border border-indigo-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900 mb-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Physical Diagnostic Insight
              </div>
              <p className="text-xs text-indigo-900/80 leading-relaxed">
                {simResult?.verdict || 'Awaiting simulation feedback...'}
              </p>
            </div>
            <div className="pt-3 border-t border-indigo-100/80 text-[11px] text-slate-600">
              Sampling frequency $f_s = 1 / p$. By Nyquist theorem, maximum recoverable spatial frequency is $f_N = 1 / (2p)$.
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area: Table and Certificate View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Evaluations List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
              <input
                type="text"
                placeholder="Search hospital, serial, model..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              {['ALL', 'DR_SYSTEM', 'DIGITAL_MAMMOGRAPHY', 'CT_DETECTOR', 'CBCT_DENTAL'].map((mod) => (
                <button
                  key={mod}
                  onClick={() => setSelectedModality(mod)}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium whitespace-nowrap transition-colors ${
                    selectedModality === mod
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {mod === 'ALL' ? 'All Modalities' : mod.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px]">
                  <tr>
                    <th className="py-3 px-3.5">Audit Code & Hospital</th>
                    <th className="py-3 px-3">Detector / Model</th>
                    <th className="py-3 px-3 text-center">Spatial Res</th>
                    <th className="py-3 px-3 text-center">MTF50</th>
                    <th className="py-3 px-3 text-center">SNR / CNR</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-600">
                        Loading DICOM evaluations...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-600">
                        No image quality evaluations found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => {
                      const isSelected = activeCert?.id === item.id;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setActiveCert(item)}
                          className={`cursor-pointer hover:bg-indigo-50/40 transition-colors ${
                            isSelected ? 'bg-indigo-50/80' : ''
                          }`}
                        >
                          <td className="py-3 px-3.5">
                            <span className="font-semibold text-slate-900 block">{item.evaluationCode}</span>
                            <span className="text-slate-600 text-[11px] block truncate max-w-[200px]" title={item.hospitalName}>
                              {item.hospitalName}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-medium text-slate-800 block truncate max-w-[160px]" title={item.equipmentModel}>
                              {item.equipmentModel}
                            </span>
                            <span className="text-[10px] text-slate-600 font-mono">SN: {item.detectorSerial}</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="font-bold text-slate-900">{item.spatialResolutionLpMm}</span>
                            <span className="text-[10px] text-slate-600 block">tol: {item.spatialResolutionTolerance} lp/mm</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="font-medium text-indigo-700">{item.mtf50PercentLpMm} lp/mm</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="text-slate-800 font-semibold">{item.snrValue}</span>
                            <span className="text-slate-600 text-[10px] block">CNR: {item.cnrValue}</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                item.complianceStatus === 'PASSED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : item.complianceStatus === 'BORDERLINE'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {item.complianceStatus}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveCert(item);
                              }}
                              className="text-indigo-600 hover:text-indigo-800 text-xs font-medium inline-flex items-center gap-1"
                            >
                              View Cert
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

        {/* Certificate Preview Dossier */}
        <div className="lg:col-span-4">
          {activeCert ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4 sticky top-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-800">AQAS Digital Image Quality Certificate</h3>
                </div>
                <button
                  onClick={() => window.print()}
                  className="p-1.5 text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded"
                  title="Print Certificate"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Certificate Ref:</span>
                  <span className="font-mono font-bold text-indigo-700">{activeCert.certificateRef}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Evaluation Code:</span>
                  <span className="font-mono text-slate-800">{activeCert.evaluationCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Date of Audit:</span>
                  <span className="text-slate-800">{activeCert.evaluationDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Accredited Physicist:</span>
                  <span className="text-slate-800 font-semibold">{activeCert.evaluatedBy}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-600 block text-[11px]">Institution</span>
                  <span className="font-semibold text-slate-900 block">{activeCert.hospitalName}</span>
                </div>

                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-600 block text-[11px]">Detector Model & Serial</span>
                  <span className="font-semibold text-slate-800 block">{activeCert.equipmentModel}</span>
                  <span className="font-mono text-[10px] text-slate-600">Serial: {activeCert.detectorSerial}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-[10px] text-slate-600 block">Phantom Used</span>
                    <span className="font-bold text-slate-800 text-[11px]">{activeCert.phantomUsed}</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded border border-slate-200">
                    <span className="text-[10px] text-slate-600 block">Technique Factors</span>
                    <span className="font-bold text-slate-800 text-[11px]">{activeCert.acquisitionKvp} kVp / {activeCert.acquisitionMas} mAs</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="bg-indigo-50 p-2 rounded border border-indigo-100">
                    <span className="text-[10px] text-indigo-700 block font-medium">Resolution</span>
                    <span className="font-bold text-indigo-900 text-sm">{activeCert.spatialResolutionLpMm} lp/mm</span>
                  </div>
                  <div className="bg-indigo-50 p-2 rounded border border-indigo-100">
                    <span className="text-[10px] text-indigo-700 block font-medium">Uniformity</span>
                    <span className="font-bold text-indigo-900 text-sm">{activeCert.uniformityIndexPercent}%</span>
                  </div>
                  <div className="bg-indigo-50 p-2 rounded border border-indigo-100">
                    <span className="text-[10px] text-indigo-700 block font-medium">Bad Pixels</span>
                    <span className="font-bold text-indigo-900 text-sm">{activeCert.pixelDefectsCount}</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 mt-2">
                  <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider block mb-1">
                    Clinical Physics Assessment
                  </span>
                  <p className="text-[11px] text-slate-700 leading-relaxed italic">
                    "{activeCert.findings}"
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                <span>Conforms to AERB Safety Code</span>
                <span className="font-semibold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-600 text-xs">
              Select an evaluation row to view the official Digital Image Quality Certificate.
            </div>
          )}
        </div>
      </div>

      {/* New Audit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                Record New DICOM Image Quality Evaluation
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-600 hover:text-slate-800 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEvaluation} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Hospital / Medical Center</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apollo Speciality, Madurai"
                    value={formHospital}
                    onChange={(e) => setFormHospital(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Equipment Model</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Carestream DRX-Plus 3543"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Modality</label>
                  <select
                    value={formModality}
                    onChange={(e: any) => setFormModality(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="DR_SYSTEM">DR System (Flat Panel)</option>
                    <option value="CR_READER">Computed Radiography (CR)</option>
                    <option value="DIGITAL_MAMMOGRAPHY">Digital Mammography</option>
                    <option value="CBCT_DENTAL">Dental CBCT</option>
                    <option value="CT_DETECTOR">CT Detector Array</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Detector Serial Number</label>
                  <input
                    type="text"
                    placeholder="e.g. CS-DRX-2024-X"
                    value={formSerial}
                    onChange={(e) => setFormSerial(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Test Phantom</label>
                  <select
                    value={formPhantom}
                    onChange={(e: any) => setFormPhantom(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="LEEDS_TOR_18FG">Leeds TOR 18FG Phantom</option>
                    <option value="SMPTE_TG18">SMPTE TG18-QC Pattern</option>
                    <option value="HUTTNER_LINE_PAIR">Hüttner Line Pair Phantom</option>
                    <option value="AAPM_CT_PERFORMANCE">AAPM CT Performance Phantom</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Acq kVp</label>
                  <input
                    type="number"
                    value={formKvp}
                    onChange={(e) => setFormKvp(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Acq mAs</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formMas}
                    onChange={(e) => setFormMas(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Spatial Res (lp/mm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formResolution}
                    onChange={(e) => setFormResolution(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">AERB Tol (lp/mm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formTolerance}
                    onChange={(e) => setFormTolerance(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">SNR Value</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSnr}
                    onChange={(e) => setFormSnr(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">CNR Value</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formCnr}
                    onChange={(e) => setFormCnr(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Uniformity (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formUniformity}
                    onChange={(e) => setFormUniformity(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Dead Pixels</label>
                  <input
                    type="number"
                    value={formDefects}
                    onChange={(e) => setFormDefects(parseInt(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Physicist Findings / Comments</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Line pair pattern clearly resolved at 3.2 lp/mm. SNR of 46.5 exceeds baseline criteria."
                  value={formFindings}
                  onChange={(e) => setFormFindings(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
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
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-sm"
                >
                  Save & Issue Certification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
