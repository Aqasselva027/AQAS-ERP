import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Zap,
  Activity,
  AlertTriangle,
  FileCheck,
  Plus,
  RefreshCw,
  Search,
  Calculator,
  Building2,
  Printer,
  ChevronRight,
  Target,
  Sparkles,
  Layers
} from 'lucide-react';
import { RadiotherapyFacilitySurvey } from '../types';

export default function RadiotherapyBureau() {
  const [surveys, setSurveys] = useState<RadiotherapyFacilitySurvey[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeSurvey, setActiveSurvey] = useState<RadiotherapyFacilitySurvey | null>(null);

  // Interactive NCRP 151 / AERB Shielding Calculator State
  const [calcEnergy, setCalcEnergy] = useState<6 | 10 | 15>(6);
  const [calcBarrierType, setCalcBarrierType] = useState<'PRIMARY' | 'SECONDARY'>('PRIMARY');
  const [calcWorkload, setCalcWorkload] = useState<number>(100000); // 100,000 cGy/week
  const [calcUseFactor, setCalcUseFactor] = useState<number>(0.25); // 0.25 for walls
  const [calcOccupancy, setCalcOccupancy] = useState<number>(1.0); // 1.0 for control room
  const [calcDistance, setCalcDistance] = useState<number>(4.5); // 4.5 meters
  const [calcResult, setCalcResult] = useState<{
    barrierType: string;
    reductionFactorB: string;
    tenthValueLayersRequired: number;
    recommendedThicknessCm: number;
    concreteVolumeEstimatePerM2M3: number;
    standardRef: string;
  } | null>(null);

  // New Survey Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formHospital, setFormHospital] = useState('');
  const [formCity, setFormCity] = useState('Chennai');
  const [formType, setFormType] = useState<'MEDICAL_LINAC' | 'CYBERKNIFE' | 'HDR_BRACHYTHERAPY' | 'COBALT_TELETHERAPY'>('MEDICAL_LINAC');
  const [formBunker, setFormBunker] = useState('');
  const [formEnergy, setFormEnergy] = useState('6 MV & 15 MV Photon');
  const [formWorkload, setFormWorkload] = useState(100000);
  const [formPrimaryThick, setFormPrimaryThick] = useState(210);
  const [formSecondaryThick, setFormSecondaryThick] = useState(105);
  const [formMazePb, setFormMazePb] = useState(12);
  const [formTrs398, setFormTrs398] = useState(0.5);
  const [formPhysicist, setFormPhysicist] = useState('Dr. R. Vel, Oncology Survey Director');

  const fetchSurveys = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/radiotherapy/surveys', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSurveys(data.items || []);
        if (data.items?.length > 0 && !activeSurvey) {
          setActiveSurvey(data.items[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load radiotherapy surveys:', err);
    } finally {
      setLoading(false);
    }
  };

  const runShieldingCalculation = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/radiotherapy/shielding-calculator', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          workloadCgyPerWeek: calcWorkload,
          useFactorU: calcUseFactor,
          occupancyFactorT: calcOccupancy,
          distanceMeters: calcDistance,
          energyMv: calcEnergy,
          barrierType: calcBarrierType
        })
      });
      if (res.ok) {
        const data = await res.json();
        setCalcResult(data);
      }
    } catch (err) {
      console.error('Failed to calculate bunker shielding:', err);
    }
  };

  useEffect(() => {
    fetchSurveys();
    runShieldingCalculation();
  }, []);

  const handleCreateSurvey = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const samplePoints = [
        {
          pointName: 'Control Console Desk',
          locationDescription: 'Occupied console area',
          occupancyFactorT: 1.0,
          measuredDoseRateMicroSvPerHr: 0.45,
          statutoryPermissibleLimitMicroSvPerHr: 1.0,
          status: 'SAFE'
        },
        {
          pointName: 'Outside Primary Barrier Wall',
          locationDescription: 'Public access corridor',
          occupancyFactorT: 0.2,
          measuredDoseRateMicroSvPerHr: 0.72,
          statutoryPermissibleLimitMicroSvPerHr: 1.0,
          status: 'SAFE'
        },
        {
          pointName: 'Bunker Maze Entrance Door',
          locationDescription: 'Motorized heavy lead/polyethylene shielding door',
          occupancyFactorT: 0.5,
          measuredDoseRateMicroSvPerHr: 0.60,
          statutoryPermissibleLimitMicroSvPerHr: 1.0,
          status: 'SAFE'
        }
      ];

      const res = await fetch('/api/radiotherapy/surveys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          cancerCenterName: formHospital,
          city: formCity,
          facilityType: formType,
          bunkerId: formBunker,
          beamEnergyNominal: formEnergy,
          dosimetryWorkloadCgyPerWeek: formWorkload,
          primaryBarrierThicknessCmConcrete: formPrimaryThick,
          secondaryBarrierThicknessCmConcrete: formSecondaryThick,
          mazeNeutronDoorEquivalentPbMm: formMazePb,
          surveyPoints: samplePoints,
          trs398OutputConstancyPercent: formTrs398,
          overallBunkerShieldingStatus: 'AERB_COMPLIANT',
          chiefMedicalPhysicist: formPhysicist
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        fetchSurveys();
      }
    } catch (err) {
      console.error('Error registering bunker survey:', err);
    }
  };

  const filtered = surveys.filter(item => {
    return (
      item.cancerCenterName.toLowerCase().includes(search.toLowerCase()) ||
      item.bunkerId.toLowerCase().includes(search.toLowerCase()) ||
      item.city.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 rounded-xl shadow-md border border-emerald-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Phase 11 High-Energy Oncology
              </span>
              <span className="text-xs text-slate-400">AERB/SC/MED-1 & NCRP Report 151</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-emerald-400" />
              Radiation Oncology & High-Energy Linac Bunker Shielding Bureau
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Heavy radiotherapy bunker shielding assessment for high-energy medical linear accelerators (6-15 MV), CyberKnife, and HDR brachytherapy vaults. Calculates Tenth-Value Layer (TVL) concrete barriers, neutron door captures, and TRS-398 output constancy.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Record Bunker Survey
            </button>
            <button
              onClick={fetchSurveys}
              className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
              title="Refresh surveys"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* NCRP 151 Structural Shielding Calculation Engine */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-semibold text-slate-800">
              NCRP Report 151 / AERB Primary & Secondary Barrier Thickness Calculator
            </h2>
          </div>
          <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded font-medium border border-emerald-100">
            Design Dose Limit P = 0.02 mSv/week
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Beam Energy</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[6, 10, 15].map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => {
                    setCalcEnergy(e as any);
                    setTimeout(runShieldingCalculation, 50);
                  }}
                  className={`py-1.5 text-xs font-semibold rounded border transition-colors ${
                    calcEnergy === e
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {e} MV
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Barrier Classification</label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['PRIMARY', 'SECONDARY'] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setCalcBarrierType(b);
                    setTimeout(runShieldingCalculation, 50);
                  }}
                  className={`py-1.5 text-xs font-semibold rounded border transition-colors ${
                    calcBarrierType === b
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Distance to Occupied Zone</span>
              <span className="font-bold text-emerald-600">{calcDistance} m</span>
            </div>
            <input
              type="range"
              min="2.0"
              max="10.0"
              step="0.5"
              value={calcDistance}
              onChange={(e) => {
                setCalcDistance(parseFloat(e.target.value));
                runShieldingCalculation();
              }}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <span className="text-[10px] text-slate-600 block mt-1">From Linac target isocenter</span>
          </div>

          <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100 flex flex-col justify-center items-center text-center">
            <span className="text-[11px] font-semibold text-emerald-900 uppercase tracking-wider">
              Recommended Concrete Thickness
            </span>
            <span className="text-xl font-extrabold text-emerald-800 mt-1">
              {calcResult?.recommendedThicknessCm || '--'} cm
            </span>
            <span className="text-[10px] text-emerald-700 mt-0.5">
              Normal concrete (2.35 g/cm³) | {calcResult?.tenthValueLayersRequired} TVLs
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Surveys List and Selected Bunker Detail Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Surveys List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="relative w-full max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
              <input
                type="text"
                placeholder="Search cancer center, city, bunker ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <span className="text-xs text-slate-600 font-medium">
              Showing {filtered.length} Oncology Bunkers
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px]">
                  <tr>
                    <th className="py-3 px-3.5">Center & City</th>
                    <th className="py-3 px-3">Bunker & Beam Energy</th>
                    <th className="py-3 px-3 text-center">Primary Wall</th>
                    <th className="py-3 px-3 text-center">Secondary Wall</th>
                    <th className="py-3 px-3 text-center">TRS-398 Output</th>
                    <th className="py-3 px-3 text-center">AERB Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-600">
                        Loading radiotherapy surveys...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-600">
                        No oncology bunker surveys registered.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => {
                      const isSelected = activeSurvey?.id === item.id;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setActiveSurvey(item)}
                          className={`cursor-pointer hover:bg-emerald-50/40 transition-colors ${
                            isSelected ? 'bg-emerald-50/80' : ''
                          }`}
                        >
                          <td className="py-3 px-3.5">
                            <span className="font-semibold text-slate-900 block truncate max-w-[200px]" title={item.cancerCenterName}>
                              {item.cancerCenterName}
                            </span>
                            <span className="text-slate-600 text-[11px] block">{item.city}</span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-medium text-slate-800 block">{item.bunkerId}</span>
                            <span className="text-[10px] text-slate-600">{item.beamEnergyNominal}</span>
                          </td>
                          <td className="py-3 px-3 text-center font-bold text-slate-900">
                            {item.primaryBarrierThicknessCmConcrete} cm
                          </td>
                          <td className="py-3 px-3 text-center font-medium text-slate-800">
                            {item.secondaryBarrierThicknessCmConcrete} cm
                          </td>
                          <td className="py-3 px-3 text-center font-bold text-emerald-700">
                            {item.trs398OutputConstancyPercent > 0 ? `+${item.trs398OutputConstancyPercent}%` : `${item.trs398OutputConstancyPercent}%`}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                item.overallBunkerShieldingStatus === 'AERB_COMPLIANT'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.overallBunkerShieldingStatus.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSurvey(item);
                              }}
                              className="text-emerald-600 hover:text-emerald-800 text-xs font-medium inline-flex items-center gap-1"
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

        {/* Bunker Shielding Dossier Preview */}
        <div className="lg:col-span-4">
          {activeSurvey ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4 sticky top-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-800">Bunker Shielding Dossier</h3>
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
                  <span className="text-slate-600 font-medium">Survey Number:</span>
                  <span className="font-mono font-bold text-emerald-700">{activeSurvey.surveyId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Oncology Center:</span>
                  <span className="font-semibold text-slate-900 truncate max-w-[170px]" title={activeSurvey.cancerCenterName}>
                    {activeSurvey.cancerCenterName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Bunker Ref:</span>
                  <span className="text-slate-800 font-medium">{activeSurvey.bunkerId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Chief Physicist:</span>
                  <span className="text-slate-800 font-medium">{activeSurvey.chiefMedicalPhysicist}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <h4 className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider">
                  Shielding Boundary Measurements
                </h4>
                <div className="space-y-1.5">
                  {activeSurvey.surveyPoints.map((pt, idx) => (
                    <div key={idx} className="bg-slate-50 p-2 rounded border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-slate-800 block text-[11px]">{pt.pointName}</span>
                        <span className="text-[10px] text-slate-600">{pt.locationDescription}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-slate-900 text-xs">
                          {pt.measuredDoseRateMicroSvPerHr} µSv/h
                        </span>
                        <span className="text-[9px] text-emerald-600 block font-semibold">
                          limit: &le; {pt.statutoryPermissibleLimitMicroSvPerHr} µSv/h
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="bg-emerald-50 p-2 rounded border border-emerald-100 text-center">
                    <span className="text-[10px] text-emerald-700 font-medium block">TRS-398 Output</span>
                    <span className="font-bold text-emerald-900 text-sm">
                      {activeSurvey.trs398OutputConstancyPercent}%
                    </span>
                    <span className="text-[9px] text-slate-600 block">tol: &plusmn;2.0%</span>
                  </div>
                  <div className="bg-emerald-50 p-2 rounded border border-emerald-100 text-center">
                    <span className="text-[10px] text-emerald-700 font-medium block">Maze Door</span>
                    <span className="font-bold text-emerald-900 text-sm">
                      {activeSurvey.mazeNeutronDoorEquivalentPbMm} mm Pb
                    </span>
                    <span className="text-[9px] text-slate-600 block">+ Borated PE</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 flex justify-between">
                  <span>Next Recertification Due:</span>
                  <span className="font-bold text-slate-800">{activeSurvey.nextAnnualRecertificationDue}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-600 text-xs">
              Select a radiotherapy facility to view radiation survey points and barrier compliance.
            </div>
          )}
        </div>
      </div>

      {/* New Bunker Survey Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-600" />
                Register Radiotherapy Bunker Survey
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-600 hover:text-slate-800 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSurvey} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Cancer Center Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apollo Cancer Centre, Chennai"
                    value={formHospital}
                    onChange={(e) => setFormHospital(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">City / Region</label>
                  <input
                    type="text"
                    required
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Facility Type</label>
                  <select
                    value={formType}
                    onChange={(e: any) => setFormType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="MEDICAL_LINAC">Medical Linear Accelerator</option>
                    <option value="CYBERKNIFE">CyberKnife Robotic Radiosurgery</option>
                    <option value="HDR_BRACHYTHERAPY">HDR Brachytherapy (Ir-192)</option>
                    <option value="COBALT_TELETHERAPY">Cobalt-60 Teletherapy</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Bunker Identifier</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bunker-1 (TrueBeam)"
                    value={formBunker}
                    onChange={(e) => setFormBunker(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Beam Energy</label>
                  <input
                    type="text"
                    value={formEnergy}
                    onChange={(e) => setFormEnergy(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Workload (cGy/wk)</label>
                  <input
                    type="number"
                    value={formWorkload}
                    onChange={(e) => setFormWorkload(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Primary Wall (cm)</label>
                  <input
                    type="number"
                    value={formPrimaryThick}
                    onChange={(e) => setFormPrimaryThick(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Secondary Wall (cm)</label>
                  <input
                    type="number"
                    value={formSecondaryThick}
                    onChange={(e) => setFormSecondaryThick(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">TRS-398 Output (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formTrs398}
                    onChange={(e) => setFormTrs398(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Lead Medical Physicist</label>
                <input
                  type="text"
                  value={formPhysicist}
                  onChange={(e) => setFormPhysicist(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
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
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm"
                >
                  Register & Certify Bunker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
