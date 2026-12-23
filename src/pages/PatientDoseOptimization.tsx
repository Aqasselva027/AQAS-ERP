import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PatientDoseAuditRecord, DrlModality } from '../types';
import {
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  FileCheck,
  Printer,
  X,
  Sparkles,
  ShieldCheck,
  Info,
  Layers,
  ChevronRight,
  TrendingDown,
  Building2
} from 'lucide-react';

export const PatientDoseOptimization: React.FC = () => {
  const { token, user } = useAuth();
  const [records, setRecords] = useState<PatientDoseAuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedModality, setSelectedModality] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewAuditModalOpen, setIsNewAuditModalOpen] = useState(false);
  const [selectedAuditForPrint, setSelectedAuditForPrint] = useState<PatientDoseAuditRecord | null>(null);
  const [showBenchmarkGuide, setShowBenchmarkGuide] = useState(false);
  const [benchmarks, setBenchmarks] = useState<any[]>([]);

  // New Audit Form state
  const [formData, setFormData] = useState({
    hospitalName: '',
    equipmentModel: '',
    modality: 'CT_SCAN' as DrlModality,
    protocolName: 'Adult Head CT',
    patientCategory: 'ADULT' as any,
    sampleSize: 40,
    recordedMedianDose: 850,
    recordedP75Dose: 920,
    doseUnit: 'mGy*cm' as any,
    nationalDrlBenchmark: 1050,
    icrpBenchmark: 1000,
    medicalPhysicistSignOff: user?.employeeName ? `${user.employeeName} (Medical Physicist / RSO-III)` : 'Dr. R. Vel (Medical Physicist / RSO-III)',
    optimizationRecommendations: ''
  });

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/patient-dose/audits', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRecords(data.items || []);
      }
    } catch (err) {
      console.error('Failed to fetch patient dose audits', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBenchmarks = async () => {
    try {
      const res = await fetch('/api/patient-dose/benchmarks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBenchmarks(data.benchmarks || []);
      }
    } catch (err) {
      console.error('Failed to fetch benchmarks', err);
    }
  };

  useEffect(() => {
    fetchRecords();
    fetchBenchmarks();
  }, []);

  const handleProtocolChange = (protocol: string, mod: DrlModality) => {
    let unit: any = 'mGy*cm';
    let bench = 1050;
    let icrp = 1000;

    if (mod === 'CT_SCAN') {
      unit = 'mGy*cm';
      if (protocol.includes('Head')) { bench = 1050; icrp = 1000; }
      else if (protocol.includes('Chest')) { bench = 450; icrp = 400; }
      else if (protocol.includes('Abdomen')) { bench = 780; icrp = 750; }
    } else if (mod === 'CATH_LAB_IR') {
      unit = 'Gy*cm²';
      if (protocol.includes('PTCA')) { bench = 65; icrp = 60; }
      else { bench = 35; icrp = 30; }
    } else if (mod === 'MAMMOGRAPHY') {
      unit = 'mGy';
      bench = 2.5; icrp = 2.4;
    } else if (mod === 'DIGITAL_RADIOGRAPHY') {
      unit = 'mGy';
      if (protocol.includes('Chest')) { bench = 0.30; icrp = 0.28; }
      else { bench = 6.0; icrp = 5.5; }
    }

    setFormData(prev => ({
      ...prev,
      protocolName: protocol,
      modality: mod,
      doseUnit: unit,
      nationalDrlBenchmark: bench,
      icrpBenchmark: icrp
    }));
  };

  const handleCreateAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const recs = formData.optimizationRecommendations
        ? formData.optimizationRecommendations.split('\n').filter(r => r.trim().length > 0)
        : [];

      const res = await fetch('/api/patient-dose/audits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          optimizationRecommendations: recs
        })
      });

      if (res.ok) {
        setIsNewAuditModalOpen(false);
        fetchRecords();
        setFormData({
          hospitalName: '',
          equipmentModel: '',
          modality: 'CT_SCAN',
          protocolName: 'Adult Head CT',
          patientCategory: 'ADULT',
          sampleSize: 40,
          recordedMedianDose: 850,
          recordedP75Dose: 920,
          doseUnit: 'mGy*cm',
          nationalDrlBenchmark: 1050,
          icrpBenchmark: 1000,
          medicalPhysicistSignOff: user?.employeeName ? `${user.employeeName} (Medical Physicist / RSO-III)` : 'Dr. R. Vel (Medical Physicist / RSO-III)',
          optimizationRecommendations: ''
        });
      }
    } catch (err) {
      console.error('Error creating patient dose audit', err);
    }
  };

  const filteredRecords = records.filter(r => {
    const matchesModality = selectedModality === 'ALL' || r.modality === selectedModality;
    const matchesSearch =
      r.hospitalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.protocolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.auditCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.equipmentModel.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesModality && matchesSearch;
  });

  const compliantCount = records.filter(r => r.aerbStatus === 'WITHIN_NATIONAL_DRL').length;
  const optimizationCount = records.filter(r => r.aerbStatus === 'OPTIMIZATION_REQUIRED').length;
  const criticalCount = records.filter(r => r.aerbStatus === 'CRITICAL_OVER_EXPOSURE').length;
  const totalPatients = records.reduce((acc, curr) => acc + curr.sampleSize, 0);

  return (
    <div id="patient-dose-optimization-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 shrink-0">
            <Activity className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Patient Dose Optimization & DRL Registry</h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                AERB & ICRP Benchmark Engine
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Facility Diagnostic Reference Level (DRL) statistical analysis, CTDIvol/DLP & KAP dose audits, and medical physics protocol optimization for South Indian radiology centers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="view-benchmarks-btn"
            onClick={() => setShowBenchmarkGuide(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <Info className="w-4 h-4 text-teal-700" />
            <span>National DRL Guide</span>
          </button>
          <button
            id="new-dose-audit-btn"
            onClick={() => setIsNewAuditModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Patient Dose Audit</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">AERB DRL Compliance</span>
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-gray-900">
            {records.length > 0 ? Math.round((compliantCount / records.length) * 100) : 100}%
          </div>
          <p className="text-xs text-emerald-700 font-medium mt-1">
            {compliantCount} of {records.length} protocols within national limit
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Optimization Gaps</span>
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-black text-amber-600">
            {optimizationCount + criticalCount}
          </div>
          <p className="text-xs text-amber-700 font-medium mt-1">
            Exceeding 75th percentile benchmark
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Patients Sampled</span>
            <BarChart3 className="w-5 h-5 text-teal-700" />
          </div>
          <div className="text-3xl font-black text-gray-900">
            {totalPatients}
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Across CT, Cath Lab, DR & Mammo
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Average Dose Savings</span>
            <TrendingDown className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-600">
            14.2%
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Post medical physics optimization
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Modality Chips */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {[
            { id: 'ALL', label: 'All Modalities' },
            { id: 'CT_SCAN', label: 'CT Scanners (DLP)' },
            { id: 'CATH_LAB_IR', label: 'Cath Lab / IR (KAP)' },
            { id: 'MAMMOGRAPHY', label: 'Mammography (MGD)' },
            { id: 'DIGITAL_RADIOGRAPHY', label: 'Radiography (ESD)' }
          ].map(m => (
            <button
              key={m.id}
              onClick={() => setSelectedModality(m.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                selectedModality === m.id
                  ? 'bg-teal-800 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search hospital or protocol..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-teal-700 focus:border-teal-700 outline-hidden"
          />
        </div>
      </div>

      {/* Audits Listing */}
      {loading ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-800 border-t-transparent mb-3" />
          <p className="text-sm font-medium text-gray-600">Retrieving patient dose audit registry...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl p-6">
          <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No Patient Dose Audits Found</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            No audits match your selected filter criteria. Log a new clinical patient dose audit using the button above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRecords.map(record => (
            <div
              key={record.id}
              className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs hover:border-teal-400 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                      {record.auditCode}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 mt-1.5">{record.protocolName}</h3>
                    <div className="flex items-center gap-1 text-xs text-gray-500 font-medium">
                      <Building2 className="w-3.5 h-3.5 text-gray-400" />
                      <span>{record.hospitalName}</span>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                      record.aerbStatus === 'WITHIN_NATIONAL_DRL'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : record.aerbStatus === 'OPTIMIZATION_REQUIRED'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {record.aerbStatus === 'WITHIN_NATIONAL_DRL'
                      ? 'Within National DRL'
                      : record.aerbStatus === 'OPTIMIZATION_REQUIRED'
                      ? 'Optimization Required'
                      : 'Critical High Dose'}
                  </span>
                </div>

                <div className="text-xs text-gray-500 mb-4">
                  <span className="font-semibold text-gray-700">Model: </span>{record.equipmentModel} •{' '}
                  <span className="font-semibold text-gray-700">Cohort: </span>{record.sampleSize} patients ({record.patientCategory})
                </div>

                {/* Dose Comparative Box */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-gray-500">Median Dose</div>
                      <div className="text-base font-extrabold text-gray-800 mt-0.5">
                        {record.recordedMedianDose} <span className="text-[10px] font-normal text-gray-500">{record.doseUnit}</span>
                      </div>
                    </div>
                    <div className="border-x border-gray-200 px-2">
                      <div className="text-[10px] uppercase font-bold text-teal-800">Facility P75 (DRL)</div>
                      <div className="text-base font-black text-teal-900 mt-0.5">
                        {record.recordedP75Dose} <span className="text-[10px] font-normal text-teal-700">{record.doseUnit}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-gray-500">AERB Benchmark</div>
                      <div className="text-base font-extrabold text-gray-700 mt-0.5">
                        {record.nationalDrlBenchmark} <span className="text-[10px] font-normal text-gray-500">{record.doseUnit}</span>
                      </div>
                    </div>
                  </div>

                  {/* Variance Bar Indicator */}
                  <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs">
                    <span className="text-gray-600 font-medium">Variance vs National DRL:</span>
                    <span
                      className={`font-black ${
                        record.variancePct <= 0 ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {record.variancePct > 0 ? `+${record.variancePct}%` : `${record.variancePct}%`}
                    </span>
                  </div>
                </div>

                {/* Optimization Advice */}
                {record.optimizationRecommendations && record.optimizationRecommendations.length > 0 && (
                  <div className="mb-4">
                    <div className="text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                      <span>Medical Physics Dose Advice</span>
                    </div>
                    <ul className="space-y-1">
                      {record.optimizationRecommendations.map((rec, idx) => (
                        <li key={idx} className="text-xs text-gray-600 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-1 font-medium">
                  <Award className="w-4 h-4 text-teal-800" />
                  <span>{record.medicalPhysicistSignOff}</span>
                </div>
                <button
                  onClick={() => setSelectedAuditForPrint(record)}
                  className="flex items-center gap-1.5 font-bold text-teal-800 hover:text-teal-900 transition-colors cursor-pointer px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Certificate</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Benchmark Reference Modal */}
      {showBenchmarkGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-teal-800" />
                <h3 className="text-lg font-bold text-gray-900">AERB & ICRP National Diagnostic Reference Levels (DRLs)</h3>
              </div>
              <button
                onClick={() => setShowBenchmarkGuide(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 text-xs text-gray-600 space-y-4">
              <p>
                Diagnostic Reference Levels (DRLs) are defined by the International Commission on Radiological Protection (ICRP-135) and adopted by AERB to identify abnormally high patient radiation doses. Facility DRLs are calculated as the <strong>75th percentile</strong> of the local patient dose distribution.
              </p>

              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="min-w-full divide-y divide-gray-200 text-left">
                  <thead className="bg-gray-50 font-bold text-gray-700">
                    <tr>
                      <th className="py-2.5 px-3">Modality</th>
                      <th className="py-2.5 px-3">Protocol</th>
                      <th className="py-2.5 px-3">Metric</th>
                      <th className="py-2.5 px-3">AERB Benchmark</th>
                      <th className="py-2.5 px-3">ICRP Benchmark</th>
                      <th className="py-2.5 px-3">Optimization Tips</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {benchmarks.map((b, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="py-2.5 px-3 font-semibold text-gray-900">{b.modality.replace(/_/g, ' ')}</td>
                        <td className="py-2.5 px-3">{b.protocol}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-teal-800">{b.quantity}</td>
                        <td className="py-2.5 px-3 font-bold text-gray-900">{b.nationalDrl}</td>
                        <td className="py-2.5 px-3 text-gray-600">{b.icrp}</td>
                        <td className="py-2.5 px-3 text-gray-500">{b.guidance}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-teal-900">
                <p className="font-bold mb-1">AERB Regulatory Note:</p>
                <p>
                  Facilities consistently exceeding the 75th percentile benchmark must conduct a mandatory root cause audit of kVp, mAs, filtration, and collimation under supervision of an AERB-certified Medical Physicist / RSO-III.
                </p>
              </div>
            </div>

            <div className="mt-6 text-right">
              <button
                onClick={() => setShowBenchmarkGuide(false)}
                className="px-5 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-gray-800"
              >
                Close Reference Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Audit Modal */}
      {isNewAuditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-teal-800" />
                <h3 className="text-lg font-bold text-gray-900">Log Patient Dose Audit Record</h3>
              </div>
              <button
                onClick={() => setIsNewAuditModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAudit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Hospital / Diagnostic Center *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Meenakshi Mission Hospital, Madurai"
                    value={formData.hospitalName}
                    onChange={e => setFormData({ ...formData, hospitalName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Equipment Make & Model *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. GE Revolution 128 Slice CT"
                    value={formData.equipmentModel}
                    onChange={e => setFormData({ ...formData, equipmentModel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Modality *</label>
                  <select
                    value={formData.modality}
                    onChange={e => handleProtocolChange(formData.protocolName, e.target.value as DrlModality)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-semibold"
                  >
                    <option value="CT_SCAN">CT Scanner</option>
                    <option value="CATH_LAB_IR">Cath Lab / IR</option>
                    <option value="MAMMOGRAPHY">Mammography</option>
                    <option value="DIGITAL_RADIOGRAPHY">Digital Radiography</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Protocol Exam *</label>
                  <input
                    type="text"
                    required
                    value={formData.protocolName}
                    onChange={e => handleProtocolChange(e.target.value, formData.modality)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Patient Group</label>
                  <select
                    value={formData.patientCategory}
                    onChange={e => setFormData({ ...formData, patientCategory: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  >
                    <option value="ADULT">Adult Standard (70±10 kg)</option>
                    <option value="PEDIATRIC_10YR">Pediatric 10 Year</option>
                    <option value="PEDIATRIC_5YR">Pediatric 5 Year</option>
                    <option value="INFANT">Infant (&lt; 1 Year)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Cohort Size (N)</label>
                  <input
                    type="number"
                    min="10"
                    required
                    value={formData.sampleSize}
                    onChange={e => setFormData({ ...formData, sampleSize: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Recorded Median</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.recordedMedianDose}
                    onChange={e => setFormData({ ...formData, recordedMedianDose: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-teal-900 mb-1">Facility P75 (DRL)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.recordedP75Dose}
                    onChange={e => setFormData({ ...formData, recordedP75Dose: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-teal-400 bg-teal-50 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-extrabold text-teal-950"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">AERB Benchmark</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.nationalDrlBenchmark}
                    onChange={e => setFormData({ ...formData, nationalDrlBenchmark: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-bold text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Medical Physics Optimization Advice (one per line)</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Enable automatic tube current modulation&#10;Set iterative reconstruction ASiR to 40%&#10;Restrict scan coverage strictly to clinical region"
                  value={formData.optimizationRecommendations}
                  onChange={e => setFormData({ ...formData, optimizationRecommendations: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsNewAuditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Save Patient Dose Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Certificate Modal */}
      {selectedAuditForPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-8 shadow-2xl relative my-8 border border-gray-300">
            <button
              onClick={() => setSelectedAuditForPrint(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Printable Certificate Layout */}
            <div id="print-certificate-area" className="border-4 border-double border-teal-900 p-8 rounded-xl bg-white">
              {/* Header */}
              <div className="text-center pb-6 border-b-2 border-gray-200">
                <div className="inline-block px-3 py-1 rounded-md bg-teal-900 text-white text-[10px] font-black tracking-widest uppercase mb-2">
                  Advanced QA Services (OPC) Private Limited
                </div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                  PATIENT DOSE OPTIMIZATION & DRL COMPLIANCE CERTIFICATE
                </h2>
                <p className="text-xs text-gray-600 mt-1">
                  Issued in accordance with AERB Safety Code (AERB/SC/MED-2) & ICRP Publication 135
                </p>
                <p className="text-[11px] font-mono font-bold text-teal-800 mt-1">
                  Certificate Ref: {selectedAuditForPrint.auditCode} • Date: {selectedAuditForPrint.auditDate}
                </p>
              </div>

              {/* Institution Details */}
              <div className="grid grid-cols-2 gap-4 py-4 text-xs border-b border-gray-200">
                <div>
                  <span className="text-gray-500 font-semibold block">Facility Name:</span>
                  <span className="font-bold text-gray-900 text-sm">{selectedAuditForPrint.hospitalName}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold block">Imaging Modality & Model:</span>
                  <span className="font-bold text-gray-900">{selectedAuditForPrint.equipmentModel}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold block">Clinical Protocol Examined:</span>
                  <span className="font-bold text-gray-900">{selectedAuditForPrint.protocolName}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold block">Patient Sample Size:</span>
                  <span className="font-bold text-gray-900">{selectedAuditForPrint.sampleSize} Patients ({selectedAuditForPrint.patientCategory})</span>
                </div>
              </div>

              {/* Dose Benchmark Table */}
              <div className="py-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-teal-900 mb-2">
                  Dosimetric Findings vs National Benchmarks
                </h4>
                <div className="border border-gray-300 rounded-lg overflow-hidden text-xs">
                  <table className="min-w-full divide-y divide-gray-200 text-center">
                    <thead className="bg-gray-100 font-bold text-gray-700">
                      <tr>
                        <th className="py-2 px-3">Dose Metric</th>
                        <th className="py-2 px-3">Median Value</th>
                        <th className="py-2 px-3 bg-teal-50 text-teal-900">Facility DRL (75th %ile)</th>
                        <th className="py-2 px-3">National DRL Benchmark</th>
                        <th className="py-2 px-3">Variance Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="py-3 px-3 font-semibold text-gray-900">{selectedAuditForPrint.doseUnit}</td>
                        <td className="py-3 px-3 font-bold">{selectedAuditForPrint.recordedMedianDose}</td>
                        <td className="py-3 px-3 font-black text-teal-900 bg-teal-50/50">{selectedAuditForPrint.recordedP75Dose}</td>
                        <td className="py-3 px-3 font-bold text-gray-700">{selectedAuditForPrint.nationalDrlBenchmark}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            selectedAuditForPrint.aerbStatus === 'WITHIN_NATIONAL_DRL'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {selectedAuditForPrint.variancePct <= 0
                              ? `${selectedAuditForPrint.variancePct}% (Compliant)`
                              : `+${selectedAuditForPrint.variancePct}% (Elevated)`}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Medical Physics Advisory */}
              {selectedAuditForPrint.optimizationRecommendations.length > 0 && (
                <div className="py-3 text-xs border-t border-gray-200">
                  <h4 className="font-bold text-gray-800 mb-1">Medical Physics Advisory & Protocol Recommendations:</h4>
                  <ul className="list-disc pl-5 space-y-0.5 text-gray-600">
                    {selectedAuditForPrint.optimizationRecommendations.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Signature Block */}
              <div className="pt-8 mt-6 border-t-2 border-gray-200 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div className="h-10 border-b border-gray-400 flex items-end justify-center font-serif text-teal-900 font-bold italic">
                    Dr. R. Vel, M.Sc, DipRP
                  </div>
                  <p className="font-bold text-gray-900 mt-1">Lead Medical Physicist / RSO-III</p>
                  <p className="text-[10px] text-gray-500">AERB Recognized Service Agency</p>
                </div>
                <div>
                  <div className="h-10 border-b border-gray-400 flex items-end justify-center font-serif text-gray-800 font-bold italic">
                    Hospital Head of Radiology / RSO
                  </div>
                  <p className="font-bold text-gray-900 mt-1">Radiology Department Acceptance</p>
                  <p className="text-[10px] text-gray-500">{selectedAuditForPrint.hospitalName}</p>
                </div>
              </div>
            </div>

            {/* Print Button */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-md cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
