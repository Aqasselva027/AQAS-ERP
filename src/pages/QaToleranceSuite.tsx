import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { QaToleranceTestRun } from '../types';
import {
  Calculator,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Save,
  Radio,
  FileCheck2,
  Sliders,
  History,
  Info,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

export const QaToleranceSuite: React.FC = () => {
  const { token, user } = useAuth();
  const [modality, setModality] = useState<'FIXED_XRAY' | 'CT_SCAN' | 'C_ARM' | 'MAMMOGRAPHY' | 'DENTAL_CBCT'>('FIXED_XRAY');
  const [hospitalName, setHospitalName] = useState('Apex Diagnostic & Scans');
  const [equipmentId, setEquipmentId] = useState('EQ-001 (Siemens Multix)');
  const [savedRuns, setSavedRuns] = useState<QaToleranceTestRun[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Modality 1: Fixed / Mobile X-Ray parameters
  const [xrayParams, setXrayParams] = useState({
    ffdCm: 100,
    deltaX1: 0.4,
    deltaX2: 0.3,
    deltaY1: 0.5,
    deltaY2: 0.4,
    appliedKvp: 80,
    measuredKvp: 79.2,
    setTimeMs: 100,
    measuredTimeMs: 98.4,
    output1: 1.42,
    output2: 1.46,
    hvlAl: 2.85
  });

  // Modality 2: CT Scanner parameters
  const [ctParams, setCtParams] = useState({
    waterHu: 0.8,
    airHu: -998.5,
    noisePct: 0.32,
    sliceThicknessMm: 5.2,
    nominalSliceMm: 5.0,
    ctdiVol: 48.0,
    scanType: 'HEAD'
  });

  // Modality 3: C-Arm parameters
  const [carmParams, setCarmParams] = useState({
    lowDoseRateMgyMin: 18.5,
    highDoseRateMgyMin: 68.0,
    fiveMinTimer: true
  });

  // Modality 4: Mammography parameters
  const [mammoParams, setMammoParams] = useState({
    mgdMgy: 1.75,
    compressionForceN: 155
  });

  // Modality 5: Dental CBCT parameters
  const [dentalParams, setDentalParams] = useState({
    beamDiameterMm: 54.0,
    kvpErrorPct: 2.8
  });

  // Live evaluated results
  const [calcResults, setCalcResults] = useState<{ testName: string; measured: string; tolerance: string; status: 'PASS' | 'FAIL' }[]>([]);
  const [overallPass, setOverallPass] = useState(true);

  const fetchRuns = async () => {
    try {
      const res = await fetch('/api/qa-tolerance/runs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSavedRuns(data.items || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRuns();
  }, [token]);

  // Recalculate whenever inputs or modality changes
  useEffect(() => {
    let currentParams: any = xrayParams;
    if (modality === 'CT_SCAN') currentParams = ctParams;
    else if (modality === 'C_ARM') currentParams = carmParams;
    else if (modality === 'MAMMOGRAPHY') currentParams = mammoParams;
    else if (modality === 'DENTAL_CBCT') currentParams = dentalParams;

    const runCalculation = async () => {
      try {
        const res = await fetch('/api/qa-tolerance/calculate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ modality, params: currentParams })
        });
        if (res.ok) {
          const data = await res.json();
          setCalcResults(data.results);
          setOverallPass(data.overallPass);
        }
      } catch (err) {
        console.error(err);
      }
    };

    runCalculation();
  }, [modality, xrayParams, ctParams, carmParams, mammoParams, dentalParams, token]);

  const handleSaveRun = async () => {
    let currentParams: any = xrayParams;
    if (modality === 'CT_SCAN') currentParams = ctParams;
    else if (modality === 'C_ARM') currentParams = carmParams;
    else if (modality === 'MAMMOGRAPHY') currentParams = mammoParams;
    else if (modality === 'DENTAL_CBCT') currentParams = dentalParams;

    try {
      const res = await fetch('/api/qa-tolerance/runs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          modality,
          hospitalName,
          equipmentId,
          parameters: currentParams,
          results: calcResults,
          overallPass
        })
      });

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        fetchRuns();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="qa-tolerance-suite" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                Phase 6 • Protocol Engine
              </span>
              <span className="text-xs text-gray-500 font-medium">AERB Diagnostic Radiology Acceptance Limits</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-1.5 flex items-center gap-2.5">
              <Calculator className="w-7 h-7 text-teal-700" />
              Multi-Modality QA Tolerance Suite & Protocol Engine
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-3xl">
              Real-time mathematical evaluation of physical and dosimetric Quality Assurance test protocols conforming to AERB Safety Code (AERB/SC/MED-2 Rev. 1).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveRun}
              className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Protocol Run
            </button>
          </div>
        </div>

        {/* Modality Selector Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mt-6 pt-5 border-t border-gray-100">
          {[
            { id: 'FIXED_XRAY', label: 'Fixed / Mobile X-Ray', desc: 'Congruence, HVL, Linearity' },
            { id: 'CT_SCAN', label: 'Computed Tomography', desc: 'HU, Noise, CTDIvol DRL' },
            { id: 'C_ARM', label: 'C-Arm / Cath Lab', desc: 'Air Kerma Rate, 5-Min Timer' },
            { id: 'MAMMOGRAPHY', label: 'Mammography', desc: 'MGD Dose, Force' },
            { id: 'DENTAL_CBCT', label: 'Dental OPG / CBCT', desc: 'Beam Cone, kVp Accuracy' }
          ].map((m) => {
            const isSelected = modality === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setModality(m.id as any)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-teal-800 text-white border-teal-800 shadow-xs'
                    : 'bg-slate-50 border-gray-200 text-gray-700 hover:bg-slate-100'
                }`}
              >
                <p className="text-xs font-bold leading-tight">{m.label}</p>
                <p className={`text-[10px] mt-0.5 ${isSelected ? 'text-teal-200' : 'text-gray-500'}`}>{m.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {saveSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          QA Protocol Test Run successfully recorded and archived to Quality Records!
        </div>
      )}

      {/* Main Workspace Layout: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Parameters (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-teal-700" />
                <h2 className="text-sm font-bold text-gray-900">
                  {modality === 'FIXED_XRAY' && 'Fixed / Mobile Radiography Parameters'}
                  {modality === 'CT_SCAN' && 'CT Scanner Phantom & Dosimetry Parameters'}
                  {modality === 'C_ARM' && 'Fluoroscopy Air Kerma Parameters'}
                  {modality === 'MAMMOGRAPHY' && 'Mammography Dosimetric Parameters'}
                  {modality === 'DENTAL_CBCT' && 'Dental Cone & Potential Parameters'}
                </h2>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500">Hospital:</span>
                <input
                  type="text"
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className="px-2 py-0.5 text-xs border border-gray-300 rounded-lg w-40 font-semibold text-gray-800"
                />
              </div>
            </div>

            {/* MODALITY 1: FIXED X-RAY */}
            {modality === 'FIXED_XRAY' && (
              <div className="space-y-4">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">1. Collimator Field Congruence (|ΔX₁| + |ΔX₂| + |ΔY₁| + |ΔY₂| ≤ 2% FFD)</h3>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">FFD (cm)</label>
                      <input
                        type="number"
                        value={xrayParams.ffdCm}
                        onChange={(e) => setXrayParams({ ...xrayParams, ffdCm: parseFloat(e.target.value) || 100 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">ΔX₁ + ΔX₂ (cm)</label>
                      <div className="flex gap-1">
                        <input
                          type="number"
                          step="0.1"
                          value={xrayParams.deltaX1}
                          onChange={(e) => setXrayParams({ ...xrayParams, deltaX1: parseFloat(e.target.value) || 0 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                        <input
                          type="number"
                          step="0.1"
                          value={xrayParams.deltaX2}
                          onChange={(e) => setXrayParams({ ...xrayParams, deltaX2: parseFloat(e.target.value) || 0 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">ΔY₁ + ΔY₂ (cm)</label>
                      <div className="flex gap-1">
                        <input
                          type="number"
                          step="0.1"
                          value={xrayParams.deltaY1}
                          onChange={(e) => setXrayParams({ ...xrayParams, deltaY1: parseFloat(e.target.value) || 0 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                        <input
                          type="number"
                          step="0.1"
                          value={xrayParams.deltaY2}
                          onChange={(e) => setXrayParams({ ...xrayParams, deltaY2: parseFloat(e.target.value) || 0 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">2. Half Value Layer (HVL) & Beam Energy</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Measured HVL at 80 kVp (mm Al)</label>
                      <input
                        type="number"
                        step="0.05"
                        value={xrayParams.hvlAl}
                        onChange={(e) => setXrayParams({ ...xrayParams, hvlAl: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                      <span className="text-[10px] text-gray-500 mt-1 block">AERB Limit: ≥ 2.30 mm Al</span>
                    </div>

                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Applied vs Measured kVp</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={xrayParams.appliedKvp}
                          onChange={(e) => setXrayParams({ ...xrayParams, appliedKvp: parseFloat(e.target.value) || 80 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                          placeholder="Nominal"
                        />
                        <input
                          type="number"
                          step="0.1"
                          value={xrayParams.measuredKvp}
                          onChange={(e) => setXrayParams({ ...xrayParams, measuredKvp: parseFloat(e.target.value) || 80 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                          placeholder="Measured"
                        />
                      </div>
                      <span className="text-[10px] text-gray-500 mt-1 block">AERB Limit: ≤ ± 5.0% error</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">3. Exposure Timer & Output Linearity</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Set vs Measured Time (ms)</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={xrayParams.setTimeMs}
                          onChange={(e) => setXrayParams({ ...xrayParams, setTimeMs: parseFloat(e.target.value) || 100 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                        <input
                          type="number"
                          step="0.1"
                          value={xrayParams.measuredTimeMs}
                          onChange={(e) => setXrayParams({ ...xrayParams, measuredTimeMs: parseFloat(e.target.value) || 100 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>
                      <span className="text-[10px] text-gray-500 mt-1 block">AERB Limit: ≤ ± 10.0% error</span>
                    </div>

                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Adjacent Station Outputs (mGy/mAs)</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          step="0.01"
                          value={xrayParams.output1}
                          onChange={(e) => setXrayParams({ ...xrayParams, output1: parseFloat(e.target.value) || 0 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={xrayParams.output2}
                          onChange={(e) => setXrayParams({ ...xrayParams, output2: parseFloat(e.target.value) || 0 })}
                          className="w-1/2 px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>
                      <span className="text-[10px] text-gray-500 mt-1 block">CoL Formula: |X₁ - X₂| / (X₁ + X₂) ≤ 0.10</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODALITY 2: CT SCANNER */}
            {modality === 'CT_SCAN' && (
              <div className="space-y-4">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">1. Hounsfield Unit (HU) Calibration Phantoms</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Water Phantom (HU) [0 ± 5 HU]</label>
                      <input
                        type="number"
                        step="0.1"
                        value={ctParams.waterHu}
                        onChange={(e) => setCtParams({ ...ctParams, waterHu: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Air Scan (HU) [-1000 ± 10 HU]</label>
                      <input
                        type="number"
                        step="0.1"
                        value={ctParams.airHu}
                        onChange={(e) => setCtParams({ ...ctParams, airHu: parseFloat(e.target.value) || -1000 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">2. Image Noise & Slice Thickness</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Image Noise (%) [≤ 0.50%]</label>
                      <input
                        type="number"
                        step="0.01"
                        value={ctParams.noisePct}
                        onChange={(e) => setCtParams({ ...ctParams, noisePct: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Measured Slice FWHM (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={ctParams.sliceThicknessMm}
                        onChange={(e) => setCtParams({ ...ctParams, sliceThicknessMm: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                      <span className="text-[10px] text-gray-500 mt-1 block">Nominal: {ctParams.nominalSliceMm} mm (Tolerance: ±1.0 mm)</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">3. Volume CT Dose Index (CTDIvol) vs AERB Reference DRL</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Anatomical Scan Protocol</label>
                      <select
                        value={ctParams.scanType}
                        onChange={(e) => setCtParams({ ...ctParams, scanType: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      >
                        <option value="HEAD">Adult Routine Head (DRL ≤ 60 mGy)</option>
                        <option value="BODY">Adult Abdomen / Body (DRL ≤ 35 mGy)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Measured CTDIvol (mGy)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={ctParams.ctdiVol}
                        onChange={(e) => setCtParams({ ...ctParams, ctdiVol: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODALITY 3: C-ARM */}
            {modality === 'C_ARM' && (
              <div className="space-y-4">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">Fluoroscopy Air Kerma Rates (AERB Limits)</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Normal Rate (mGy/min) [≤ 25.0]</label>
                      <input
                        type="number"
                        step="0.5"
                        value={carmParams.lowDoseRateMgyMin}
                        onChange={(e) => setCarmParams({ ...carmParams, lowDoseRateMgyMin: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">High-Level Rate (mGy/min) [≤ 100.0]</label>
                      <input
                        type="number"
                        step="1"
                        value={carmParams.highDoseRateMgyMin}
                        onChange={(e) => setCarmParams({ ...carmParams, highDoseRateMgyMin: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-gray-900">5-Minute Audible Alarm Timer</p>
                      <p className="text-[11px] text-gray-500">Audible warning mandatory when fluoroscopy time reaches 300 seconds.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={carmParams.fiveMinTimer}
                        onChange={(e) => setCarmParams({ ...carmParams, fiveMinTimer: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-700"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* MODALITY 4: MAMMOGRAPHY */}
            {modality === 'MAMMOGRAPHY' && (
              <div className="space-y-4">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">Mammography Acceptance Standards</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Mean Glandular Dose (MGD) [≤ 3.0 mGy]</label>
                      <input
                        type="number"
                        step="0.05"
                        value={mammoParams.mgdMgy}
                        onChange={(e) => setMammoParams({ ...mammoParams, mgdMgy: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Compression Force (N) [110 - 200 N]</label>
                      <input
                        type="number"
                        value={mammoParams.compressionForceN}
                        onChange={(e) => setMammoParams({ ...mammoParams, compressionForceN: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODALITY 5: DENTAL CBCT */}
            {modality === 'DENTAL_CBCT' && (
              <div className="space-y-4">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-gray-800 mb-2">Dental CBCT / OPG Parameters</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Beam Cone Diameter at Skin [≤ 60.0 mm]</label>
                      <input
                        type="number"
                        step="0.5"
                        value={dentalParams.beamDiameterMm}
                        onChange={(e) => setDentalParams({ ...dentalParams, beamDiameterMm: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-600 mb-1">Operating Potential Error (%) [≤ ± 5.0%]</label>
                      <input
                        type="number"
                        step="0.1"
                        value={dentalParams.kvpErrorPct}
                        onChange={(e) => setDentalParams({ ...dentalParams, kvpErrorPct: parseFloat(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live AERB Tolerance Results & Verdict (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
            
            {/* Verdict Header */}
            <div className={`p-4 rounded-xl mb-5 flex items-center justify-between ${
              overallPass ? 'bg-emerald-50 border border-emerald-300' : 'bg-rose-50 border border-rose-300'
            }`}>
              <div className="flex items-center gap-3">
                {overallPass ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
                )}
                <div>
                  <h3 className={`text-sm font-black ${overallPass ? 'text-emerald-900' : 'text-rose-900'}`}>
                    {overallPass ? 'CONFORMS TO AERB NORMS' : 'DEVIATION DETECTED (FAIL)'}
                  </h3>
                  <p className="text-[11px] text-gray-600 mt-0.5">
                    {overallPass
                      ? 'All parameters lie within statutory tolerance limits.'
                      : 'One or more parameters exceed permissible acceptance criteria.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Test Results Breakdown */}
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Live Protocol Evaluation</h4>

            <div className="space-y-2.5">
              {calcResults.map((r, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-gray-900">{r.testName}</p>
                    <p className="text-[11px] text-gray-500 font-mono mt-0.5">Tol: {r.tolerance}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-gray-800 block">{r.measured}</span>
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.2 rounded-full mt-1 ${
                        r.status === 'PASS'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>Standard: AERB/SC/MED-2</span>
              <span className="font-semibold text-teal-800">AQAS QA Protocol</span>
            </div>
          </div>

          {/* Archived Runs */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs">
            <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5 mb-3">
              <History className="w-4 h-4 text-teal-700" />
              Recent Saved Calculation Runs ({savedRuns.length})
            </h4>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {savedRuns.slice(0, 5).map((run) => (
                <div key={run.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-teal-900">{run.id}</span>
                    <p className="text-[11px] font-medium text-gray-800">{run.hospitalName}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-500 block">{run.testDate}</span>
                    <span className={`text-[10px] font-bold ${run.overallPass ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {run.overallPass ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
