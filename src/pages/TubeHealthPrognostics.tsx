import React, { useState, useEffect } from 'react';
import { TubeHealthPrognostic } from '../types';
import {
  Activity,
  AlertTriangle,
  Zap,
  Clock,
  Gauge,
  Cpu,
  CheckCircle2,
  RefreshCw,
  Search,
  Sliders,
  ChevronRight,
  TrendingDown,
  ShieldCheck,
  Flame
} from 'lucide-react';

export const TubeHealthPrognostics: React.FC = () => {
  const [tubes, setTubes] = useState<TubeHealthPrognostic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTube, setSelectedTube] = useState<TubeHealthPrognostic | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPTIMAL' | 'MODERATE_WEAR' | 'CRITICAL_OVERHAUL' | 'IMMINENT_FAILURE'>('ALL');

  // Simulator states
  const [simSerial, setSimSerial] = useState('SN-SIM-TEST-9921');
  const [simShots, setSimShots] = useState(380000);
  const [simFilamentHours, setSimFilamentHours] = useState(3200);
  const [simStatorSec, setSimStatorSec] = useState(4.2);
  const [simArcCount, setSimArcCount] = useState(6);
  const [simMaxKhu, setSimMaxKhu] = useState(2500);
  const [simResult, setSimResult] = useState<any | null>(null);
  const [simulating, setSimulating] = useState(false);

  const fetchTubes = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/tube-prognostics/list');
      if (res.ok) {
        const data = await res.json();
        setTubes(data.tubes || []);
        if (data.tubes?.length > 0 && !selectedTube) {
          setSelectedTube(data.tubes[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load tube prognostics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTubes();
  }, []);

  const handleRunSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSimulating(true);
      const res = await fetch('/api/tube-prognostics/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tubeSerialNumber: simSerial,
          totalShotsExposed: simShots,
          filamentRunHours: simFilamentHours,
          statorRunUpSeconds: simStatorSec,
          highVoltageArcCountLast30Days: simArcCount,
          maxHeatCapacityKhu: simMaxKhu
        })
      });
      if (res.ok) {
        const data = await res.json();
        setSimResult(data.simulation);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  const filtered = tubes.filter(t => {
    const matchSearch =
      t.hospitalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.equipmentModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.tubeSerialNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || t.healthStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status: TubeHealthPrognostic['healthStatus']) => {
    switch (status) {
      case 'OPTIMAL':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">OPTIMAL</span>;
      case 'MODERATE_WEAR':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">MODERATE WEAR</span>;
      case 'CRITICAL_OVERHAUL':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-orange-100 text-orange-800 border border-orange-300">CRITICAL OVERHAUL</span>;
      case 'IMMINENT_FAILURE':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-red-100 text-red-800 border border-red-300 animate-pulse">IMMINENT FAILURE</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-xl shadow-lg border border-slate-800 p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-10 pointer-events-none">
          <Zap className="w-80 h-80 text-cyan-400" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-cyan-600/30 rounded-lg border border-cyan-500/40 backdrop-blur-sm">
                <Cpu className="w-7 h-7 text-cyan-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black tracking-tight">Predictive Tube Anode & High-Voltage Health Prognostics</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-cyan-500 text-slate-950 shadow-sm">
                    MTBF & RUL Engine
                  </span>
                </div>
                <p className="text-sm text-slate-300 mt-0.5 font-medium">
                  Continuous Anode Heat Capacity • Filament Hours • Arc Count Frequency • Failure Prevention in Cath Labs & CTs
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={fetchTubes}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg border border-slate-700 transition flex items-center gap-2 text-xs font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Telemetry
          </button>
        </div>

        {/* Quick Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Monitored Tubes</p>
            <p className="text-xl font-extrabold text-white mt-0.5">{tubes.length} Units</p>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <p className="text-[11px] font-bold text-emerald-400 uppercase">Healthy (Optimal)</p>
            <p className="text-xl font-extrabold text-emerald-300 mt-0.5">
              {tubes.filter(t => t.healthStatus === 'OPTIMAL').length} Units
            </p>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <p className="text-[11px] font-bold text-orange-400 uppercase">Overhaul Due (&lt;30d)</p>
            <p className="text-xl font-extrabold text-orange-300 mt-0.5">
              {tubes.filter(t => t.healthStatus === 'CRITICAL_OVERHAUL').length} Units
            </p>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60">
            <p className="text-[11px] font-bold text-red-400 uppercase">Imminent Collapse Risk</p>
            <p className="text-xl font-extrabold text-red-300 mt-0.5">
              {tubes.filter(t => t.healthStatus === 'IMMINENT_FAILURE').length} Units
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Telemetry List & Deep Prognostics Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Monitored Units List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="space-y-3 mb-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search hospital, model, tube serial..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-lg outline-none focus:border-indigo-500"
                />
              </div>

              {/* Status Filter Tabs */}
              <div className="flex flex-wrap gap-1">
                {(['ALL', 'OPTIMAL', 'MODERATE_WEAR', 'CRITICAL_OVERHAUL', 'IMMINENT_FAILURE'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition ${
                      statusFilter === st
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {st === 'ALL' ? 'ALL' : st.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
              {filtered.map(t => {
                const isSelected = selectedTube?.id === t.id;
                const heatPercent = Math.round((t.currentHeatUnitAccumulatedKhu / t.maxHeatCapacityKhu) * 100);

                return (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTube(t)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/40 shadow-sm ring-1 ring-indigo-400'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                        {t.tubeSerialNumber}
                      </span>
                      {getStatusBadge(t.healthStatus)}
                    </div>

                    <h3 className="text-xs font-bold text-gray-900">{t.hospitalName}</h3>
                    <p className="text-[11px] text-gray-600 font-medium">{t.equipmentModel}</p>

                    {/* Progress Bar for Heat Capacity */}
                    <div className="mt-2.5">
                      <div className="flex justify-between text-[10px] text-gray-500 font-medium mb-1">
                        <span>Heat Capacity: {t.currentHeatUnitAccumulatedKhu} / {t.maxHeatCapacityKhu} kHU</span>
                        <span className="font-bold text-gray-700">{heatPercent}%</span>
                      </div>
                      <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            heatPercent > 80 ? 'bg-red-500' : heatPercent > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${heatPercent}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-gray-600 pt-2 border-t border-gray-100">
                      <span>RUL: <strong className="text-gray-900">{t.remainingUsefulLifeDays} days</strong></span>
                      <span className="text-red-700 font-bold">Arcs (30d): {t.highVoltageArcCountLast30Days}</span>
                      <span>Risk Index: <strong className="text-indigo-700">{t.failureRiskIndex}%</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Detailed Prognostics Inspection & Field Simulator */}
        <div className="lg:col-span-7 space-y-6">
          {selectedTube ? (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-5">
              <div className="border-b border-gray-200 pb-3 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {selectedTube.tubeSerialNumber}
                    </span>
                    <span className="text-xs font-bold text-gray-500">
                      Type: {selectedTube.tubeType.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-gray-900 mt-1">{selectedTube.hospitalName}</h2>
                  <p className="text-xs text-gray-600">{selectedTube.equipmentModel} (ID: {selectedTube.equipmentId})</p>
                </div>
                {getStatusBadge(selectedTube.healthStatus)}
              </div>

              {/* Physical Indicators Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Total Exposure Shots</p>
                  <p className="text-sm font-extrabold text-gray-900 mt-0.5">{selectedTube.totalShotsExposed.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Filament Run Hours</p>
                  <p className="text-sm font-extrabold text-gray-900 mt-0.5">{selectedTube.filamentRunHours} hrs</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">Stator Run-Up Time</p>
                  <p className="text-sm font-extrabold text-gray-900 mt-0.5">{selectedTube.statorRunUpSeconds} sec</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">HV Arcs (Last 30d)</p>
                  <p className={`text-sm font-extrabold mt-0.5 ${selectedTube.highVoltageArcCountLast30Days > 5 ? 'text-red-600' : 'text-gray-900'}`}>
                    {selectedTube.highVoltageArcCountLast30Days} discharges
                  </p>
                </div>
              </div>

              {/* Advanced Risk Gauges */}
              <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-cyan-400" />
                    Algorithmic Catastrophic Failure Risk Index
                  </span>
                  <span className="text-lg font-black text-cyan-300">{selectedTube.failureRiskIndex}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      selectedTube.failureRiskIndex > 75
                        ? 'bg-red-500'
                        : selectedTube.failureRiskIndex > 40
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                    style={{ width: `${selectedTube.failureRiskIndex}%` }}
                  ></div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs pt-1 border-t border-slate-800 text-slate-300">
                  <div>
                    <span className="text-slate-400">Estimated Remaining Life (RUL):</span>{' '}
                    <strong className="text-white">{selectedTube.remainingUsefulLifeDays} Calendar Days</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Focal Spot Blooming Drift:</span>{' '}
                    <strong className="text-white">+{selectedTube.focalSpotDegradationPercent}%</strong>
                  </div>
                </div>
              </div>

              {/* Recommended Action Box */}
              <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-lg">
                <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Preventive Medical Physics & Engineering Recommendation
                </p>
                <p className="text-xs text-amber-950 mt-1 leading-relaxed">
                  {selectedTube.recommendedAction}
                </p>
                <p className="text-[10px] text-amber-800 mt-2 font-medium">
                  Last Routine Verification Date: {selectedTube.lastInspectionDate}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-xs">
              Select a tube from the registry to view detailed diagnostics.
            </div>
          )}

          {/* Interactive Field Simulator Desk */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-gray-900">Interactive Tube Health Prognostic Simulator</h3>
              </div>
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                BARC / AERB Mathematical Model
              </span>
            </div>

            <form onSubmit={handleRunSimulation} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Total Shots Exposed</label>
                  <input
                    type="number"
                    value={simShots}
                    onChange={e => setSimShots(Number(e.target.value))}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Filament Run Hours</label>
                  <input
                    type="number"
                    value={simFilamentHours}
                    onChange={e => setSimFilamentHours(Number(e.target.value))}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Stator Run-Up (Sec)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={simStatorSec}
                    onChange={e => setSimStatorSec(Number(e.target.value))}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">HV Arcs (Last 30 Days)</label>
                  <input
                    type="number"
                    value={simArcCount}
                    onChange={e => setSimArcCount(Number(e.target.value))}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Max Heat Capacity (kHU)</label>
                  <input
                    type="number"
                    value={simMaxKhu}
                    onChange={e => setSimMaxKhu(Number(e.target.value))}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={simulating}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1.5"
                >
                  <Gauge className="w-3.5 h-3.5" />
                  {simulating ? 'Computing Vectors...' : 'Calculate Prognostic Risk & RUL'}
                </button>
              </div>
            </form>

            {/* Simulation Results Display */}
            {simResult && (
              <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-800">Simulated Prognostic Outcome</span>
                  <span className="text-xs font-mono font-bold text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded">
                    Risk: {simResult.failureRiskIndex}% • {simResult.healthStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-2.5 rounded border border-gray-200">
                    <p className="text-[10px] text-gray-500 font-bold uppercase">Estimated Remaining Life (RUL)</p>
                    <p className="text-sm font-extrabold text-indigo-700 mt-0.5">{simResult.remainingUsefulLifeDays} Days</p>
                  </div>
                  <div className="bg-white p-2.5 rounded border border-gray-200">
                    <p className="text-[10px] text-gray-500 font-bold uppercase">Focal Spot Blooming</p>
                    <p className="text-sm font-extrabold text-gray-900 mt-0.5">+{simResult.focalSpotDegradationPercent}%</p>
                  </div>
                </div>

                <div className="text-xs text-gray-700 bg-white p-2.5 rounded border border-gray-200 leading-relaxed">
                  <strong className="text-gray-900">Engineering Action:</strong> {simResult.recommendedAction}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
