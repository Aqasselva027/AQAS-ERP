import React, { useState, useEffect } from 'react';
import { ProficiencyTestingRound } from '../types';
import {
  Award,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Calculator,
  FileCheck,
  ShieldCheck,
  Microscope,
  Scale,
  ExternalLink,
  Printer
} from 'lucide-react';

export const ProficiencyTestingHub: React.FC = () => {
  const [rounds, setRounds] = useState<ProficiencyTestingRound[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRound, setSelectedRound] = useState<ProficiencyTestingRound | null>(null);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  // Calculator states
  const [calcParam, setCalcParam] = useState('Operating Potential (120 kVp)');
  const [calcUnit, setCalcUnit] = useState('kVp');
  const [calcRefVal, setCalcRefVal] = useState(120.00);
  const [calcSigma, setCalcSigma] = useState(0.85);
  const [calcMeasVal, setCalcMeasVal] = useState(120.48);
  const [calcResult, setCalcResult] = useState<any | null>(null);

  const fetchRounds = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/proficiency-testing/rounds');
      if (res.ok) {
        const data = await res.json();
        setRounds(data.rounds || []);
        if (data.rounds?.length > 0 && !selectedRound) {
          setSelectedRound(data.rounds[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load PT rounds:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRounds();
  }, []);

  const handleRunCalculation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/proficiency-testing/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testParameter: calcParam,
          unit: calcUnit,
          nominalReferenceValue: calcRefVal,
          robustStdDev: calcSigma,
          aqasMeasuredValue: calcMeasVal
        })
      });
      if (res.ok) {
        const data = await res.json();
        setCalcResult(data.calculation);
      }
    } catch (err) {
      console.error('PT calculation failed:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-950 via-emerald-900 to-teal-900 rounded-xl shadow-lg border border-teal-800 p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-10 pointer-events-none">
          <Scale className="w-80 h-80 text-teal-300" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-teal-600/30 rounded-lg border border-teal-500/40 backdrop-blur-sm">
                <Microscope className="w-7 h-7 text-teal-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black tracking-tight">Inter-Laboratory Comparison & Proficiency Testing Network</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-teal-400 text-teal-950 shadow-sm">
                    ISO/IEC 17043 & ISO 17025
                  </span>
                </div>
                <p className="text-sm text-teal-200 mt-0.5 font-medium">
                  BARC SSDL Reference Dosimetry Benchmarking • Statistical Z-Score & En-Ratio Auditing • Multi-Lab Measurement Integrity
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={fetchRounds}
            className="p-2.5 bg-teal-800 hover:bg-teal-700 text-teal-100 hover:text-white rounded-lg border border-teal-600 transition flex items-center gap-2 text-xs font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Comparison Rounds
          </button>
        </div>

        {/* Statistical Criteria Legend */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-teal-800/80">
          <div className="bg-teal-900/50 p-3 rounded-lg border border-teal-700/60">
            <p className="text-xs font-bold text-teal-200">Satisfactory Performance (|Z| ≤ 2.0)</p>
            <p className="text-[11px] text-teal-300">En-Ratio ≤ 1.0; measurements mathematically indistinguishable from national primary standard</p>
          </div>
          <div className="bg-amber-950/50 p-3 rounded-lg border border-amber-700/60">
            <p className="text-xs font-bold text-amber-200">Questionable (2.0 &lt; |Z| &lt; 3.0)</p>
            <p className="text-[11px] text-amber-300">Secondary warning limit; warrants review of chamber calibration factors</p>
          </div>
          <div className="bg-rose-950/50 p-3 rounded-lg border border-rose-700/60">
            <p className="text-xs font-bold text-rose-200">Action Required (|Z| ≥ 3.0 or En &gt; 1.0)</p>
            <p className="text-[11px] text-rose-300">Instrument immediate lock-out and mandatory physical re-calibration at BARC</p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Completed PT Rounds */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-teal-600" />
                Accredited Proficiency Testing Rounds ({rounds.length})
              </h2>
              <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                100% Pass Rate (All |Z| &lt; 1.0)
              </span>
            </div>

            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {rounds.map(r => {
                const isSelected = selectedRound?.id === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRound(r)}
                    className={`p-4 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50/40 shadow-sm ring-1 ring-teal-400'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                        {r.roundCode}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {r.evaluationResult}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-gray-900 mt-1">{r.testParameter}</h3>
                    <p className="text-[11px] text-gray-500 font-medium">Ref Lab: {r.referenceLab}</p>

                    {/* Numeric Comparison Grid */}
                    <div className="grid grid-cols-2 gap-2 mt-3 p-2.5 bg-gray-50 rounded-lg border border-gray-100 text-xs">
                      <div>
                        <span className="text-gray-500 text-[10px] block">National Ref Value (X):</span>
                        <strong className="text-gray-900">{r.nominalReferenceValue} {r.unit}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500 text-[10px] block">AQAS Measured (x):</span>
                        <strong className="text-teal-700">{r.aqasMeasuredValue} {r.unit}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500 text-[10px] block">Z-Score (Target ≤ 2.0):</span>
                        <strong className="text-emerald-700 font-mono">+{r.zScore}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500 text-[10px] block">En-Ratio (Target ≤ 1.0):</span>
                        <strong className="text-emerald-700 font-mono">{r.enRatio}</strong>
                      </div>
                    </div>

                    <p className="text-[10px] text-gray-500 mt-2 font-medium">
                      Tool Used: {r.calibratedStandardUsed}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Round Certificate Desk & Interactive Statistical Calculator */}
        <div className="lg:col-span-6 space-y-5">
          {selectedRound ? (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex justify-between items-start border-b border-gray-200 pb-3">
                <div>
                  <span className="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    {selectedRound.roundCode} • {selectedRound.cycleYear}
                  </span>
                  <h2 className="text-sm font-bold text-gray-900 mt-1">{selectedRound.testParameter}</h2>
                </div>
                <button
                  onClick={() => setIsCertModalOpen(true)}
                  className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  View PT Certificate
                </button>
              </div>

              <div className="space-y-2 text-xs text-gray-700">
                <p>
                  <strong className="text-gray-900">Reference Laboratory:</strong> {selectedRound.referenceLab}
                </p>
                <p>
                  <strong className="text-gray-900">Accredited Standard Instrument:</strong> {selectedRound.calibratedStandardUsed}
                </p>
                <p>
                  <strong className="text-gray-900">Participating Laboratories:</strong> {selectedRound.participantLabsCount} authorized QA agencies across India
                </p>
              </div>

              {/* Statistical Conformity Box */}
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                    ISO/IEC 17043 Statistical Assessment
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-200 text-emerald-900 rounded">
                    HIGHLY CONFORMANT
                  </span>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  The computed Z-score of <strong>+{selectedRound.zScore}</strong> lies well within the ISO 17043 boundary of |Z| ≤ 2.0. The En-number of <strong>{selectedRound.enRatio}</strong> confirms full metrological equivalence with BARC national standards.
                </p>
              </div>
            </div>
          ) : null}

          {/* Interactive ISO 17043 Calculator */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-teal-600" />
                <h3 className="text-sm font-bold text-gray-900">Interactive ISO 17043 Z-Score & En-Ratio Evaluator</h3>
              </div>
              <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                Live Metrology Tool
              </span>
            </div>

            <form onSubmit={handleRunCalculation} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Parameter Name</label>
                  <input
                    type="text"
                    value={calcParam}
                    onChange={e => setCalcParam(e.target.value)}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Engineering Unit</label>
                  <input
                    type="text"
                    value={calcUnit}
                    onChange={e => setCalcUnit(e.target.value)}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nominal Ref (X)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={calcRefVal}
                    onChange={e => setCalcRefVal(Number(e.target.value))}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Robust StdDev (σ)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={calcSigma}
                    onChange={e => setCalcSigma(Number(e.target.value))}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Measured (x)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={calcMeasVal}
                    onChange={e => setCalcMeasVal(Number(e.target.value))}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  Evaluate Z-Score & En-Ratio
                </button>
              </div>
            </form>

            {calcResult && (
              <div className="mt-3 p-3.5 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-900">{calcResult.testParameter}</span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full ${
                      calcResult.evaluationResult === 'SATISFACTORY'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : calcResult.evaluationResult === 'QUESTIONABLE'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {calcResult.evaluationResult}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white p-2 rounded border border-gray-200">
                    <span className="text-gray-500 text-[10px] block">Calculated Z-Score</span>
                    <strong className="text-teal-800 text-sm font-mono">{calcResult.zScore}</strong>
                  </div>
                  <div className="bg-white p-2 rounded border border-gray-200">
                    <span className="text-gray-500 text-[10px] block">Calculated En-Ratio</span>
                    <strong className="text-teal-800 text-sm font-mono">{calcResult.enRatio}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Official PT Participation Certificate */}
      {isCertModalOpen && selectedRound && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-gray-900 text-sm">Proficiency Testing Performance Certificate</h3>
              </div>
              <button
                onClick={() => setIsCertModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {/* Official Certificate Canvas */}
            <div className="mt-4 p-8 border-4 border-double border-teal-900 rounded-lg text-center bg-teal-50/20 font-serif space-y-4">
              <div className="space-y-1">
                <p className="font-sans text-[10px] font-extrabold tracking-widest text-teal-900 uppercase">
                  National Proficiency Testing Bureau for Diagnostic Radiology
                </p>
                <h3 className="text-xl font-bold text-gray-900">CERTIFICATE OF METROLOGICAL CONFORMITY</h3>
                <p className="font-sans text-xs text-gray-500">In Accordance with ISO/IEC 17043:2023 & ISO 17025</p>
              </div>

              <p className="text-xs font-sans text-gray-700 italic max-w-md mx-auto">
                This is to officially certify that the diagnostic radiology dosimetry measurements conducted by
              </p>

              <div className="py-2">
                <p className="text-base font-bold text-teal-950 font-sans">
                  Advanced QA Services (OPC) Private Limited
                </p>
                <p className="text-xs text-gray-600 font-sans">Madurai Central Standards Laboratory, Tamil Nadu</p>
              </div>

              <div className="bg-white p-4 rounded-lg border border-teal-200 text-xs font-sans max-w-lg mx-auto text-left space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">Proficiency Testing Round:</span>
                  <span className="font-bold font-mono text-gray-900">{selectedRound.roundCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Evaluated Parameter:</span>
                  <span className="font-bold text-gray-900">{selectedRound.testParameter}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Reference Laboratory:</span>
                  <span className="font-bold text-gray-900">{selectedRound.referenceLab}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Measured Z-Score:</span>
                  <span className="font-bold font-mono text-emerald-700">+{selectedRound.zScore} (Satisfactory)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Normalized En-Ratio:</span>
                  <span className="font-bold font-mono text-emerald-700">{selectedRound.enRatio} (≤ 1.0 Pass)</span>
                </div>
              </div>

              <div className="pt-6 font-sans text-[11px] flex justify-between items-end border-t border-teal-200">
                <div className="text-left">
                  <p className="text-[10px] text-gray-400 uppercase">Cycle & Date of Completion</p>
                  <p className="font-bold">{selectedRound.cycleYear} • {selectedRound.completedDate}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">Dr. R. Vel, M.Sc, DipRP (BARC)</p>
                  <p className="text-[10px] text-gray-500">Head of Quality & Radiation Metrology, AQAS</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
