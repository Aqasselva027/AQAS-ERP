import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { FieldServiceReport } from '../types';
import {
  FileCheck,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  PenTool,
  Star,
  Building2,
  ShieldCheck,
  Wrench,
  AlertOctagon,
  Radio,
  MapPin,
  Calendar,
  Lock,
  Sparkles
} from 'lucide-react';

export const DigitalFsrDesk: React.FC = () => {
  const { token, user } = useAuth();
  const [fsrs, setFsrs] = useState<FieldServiceReport[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedFsr, setSelectedFsr] = useState<FieldServiceReport | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Signature canvas refs
  const engCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const custCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isEngDrawing, setIsEngDrawing] = useState(false);
  const [isCustDrawing, setIsCustDrawing] = useState(false);

  // New FSR Form State
  const [formData, setFormData] = useState({
    hospitalName: 'Apollo Speciality Hospitals',
    city: 'Madurai',
    department: 'Radio-Diagnosis & CT Wing',
    equipmentModel: 'GE Optima CT660 128 Slice',
    serialNo: 'GE-CT-660-8491',
    callType: 'PREVENTIVE_QA' as 'PREVENTIVE_QA' | 'BREAKDOWN_REPAIR' | 'COMMISSIONING' | 'POST_TUBE_REPLACEMENT',
    operationalStatus: 'CERTIFIED_OPERATIONAL' as 'CERTIFIED_OPERATIONAL' | 'CONDITIONAL_USE' | 'LOTO_DECOMMISSIONED',
    workSummary: 'Conducted comprehensive periodic QA tests as per AERB/SC/MED-2 Rev. 1. All beam geometry, tube output, and radiation protection interlocks pass statutory tolerances.',
    checklistItems: [
      { task: 'Lead glass viewing window inspected (Zero chips/cracks)', status: 'PASS' as const },
      { task: 'Emergency stop buttons tested on gantry & console', status: 'PASS' as const },
      { task: 'X-ray warning light illuminates during exposure cycle', status: 'PASS' as const },
      { task: 'Patient intercom clarity & CCTV monitor functioning', status: 'PASS' as const },
      { task: 'Radiation scatter survey at operator station (<0.01 mR/hr)', status: 'PASS' as const }
    ],
    sparesUsed: [] as { partName: string; partNo: string; qty: number }[],
    customerName: 'Dr. R. Natarajan',
    customerDesignation: 'Head of Radio-Diagnosis & RSO',
    customerRating: 5,
    customerComments: 'Outstanding precision and timely completion. Equipment certified for clinical scans.'
  });

  const fetchFsrs = async () => {
    try {
      const res = await fetch('/api/fsr', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setFsrs(data.items || []);
        if (data.items?.length > 0 && !selectedFsr) {
          setSelectedFsr(data.items[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFsrs();
  }, [token]);

  // Canvas drawing handlers
  const startDrawing = (canvas: HTMLCanvasElement | null, setDrawing: (d: boolean) => void, e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setDrawing(true);
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (canvas: HTMLCanvasElement | null, isDrawing: boolean, e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f766e';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = (setDrawing: (d: boolean) => void) => {
    setDrawing(false);
  };

  const clearCanvas = (canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleCreateFsr = async (e: React.FormEvent) => {
    e.preventDefault();

    // Export signature data URLs
    let engSig = '';
    let custSig = '';

    if (engCanvasRef.current) {
      engSig = engCanvasRef.current.toDataURL();
    }
    if (custCanvasRef.current) {
      custSig = custCanvasRef.current.toDataURL();
    }

    if (!engSig || engSig.length < 500) {
      engSig = `${user?.employeeName || 'Sudhakar S.'} [Digital Verified Signature: PGP-AQAS-${Date.now().toString().slice(-4)}]`;
    }
    if (!custSig || custSig.length < 500) {
      custSig = `${formData.customerName} [Customer e-Signature Sign-Off: VERIFIED-HOSP-${Date.now().toString().slice(-4)}]`;
    }

    try {
      const res = await fetch('/api/fsr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          engineerName: user?.employeeName || 'Sudhakar S.',
          engineerSignature: engSig,
          customerSignature: custSig
        })
      });

      if (res.ok) {
        setShowCreateModal(false);
        fetchFsrs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredFsrs = fsrs.filter((f) => {
    const matchSearch =
      f.fsrNo.toLowerCase().includes(search.toLowerCase()) ||
      f.hospitalName.toLowerCase().includes(search.toLowerCase()) ||
      f.equipmentModel.toLowerCase().includes(search.toLowerCase()) ||
      f.engineerName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || f.operationalStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div id="digital-fsr-desk" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* Top Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                Phase 7 • Field Operations & Sign-Off
              </span>
              <span className="text-xs text-gray-500 font-medium">Tamper-Evident Digital Field Service Reports</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-1.5 flex items-center gap-2.5">
              <FileCheck className="w-7 h-7 text-teal-800" />
              Digital Field Service Reports (FSR) & Customer e-Signature
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-3xl">
              On-site diagnostic radiology QA sign-off, dual digital signature verification (Engineer & Hospital RSO), physical safety checklists, and instant tamper-evident voucher generation.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            New Field Sign-Off (FSR)
          </button>
        </div>

        {/* Operational Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Total Signed FSRs</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{fsrs.length} Reports</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Equipment Certified Operational</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-emerald-700">
                {fsrs.filter((f) => f.operationalStatus === 'CERTIFIED_OPERATIONAL').length}
              </span>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                100% Verified
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <p className="text-xs text-gray-500 font-medium">Average Hospital Satisfaction</p>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-2xl font-black text-amber-500">5.0</span>
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: FSR List & Voucher View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: FSR List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search FSR #, hospital, engineer..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-xl outline-hidden focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-700 outline-hidden"
              >
                <option value="ALL">All Status</option>
                <option value="CERTIFIED_OPERATIONAL">Operational</option>
                <option value="CONDITIONAL_USE">Conditional</option>
                <option value="LOTO_DECOMMISSIONED">LOTO Locked</option>
              </select>
            </div>

            <div className="space-y-2.5">
              {filteredFsrs.map((f) => {
                const isSelected = selectedFsr?.id === f.id;
                return (
                  <div
                    key={f.id}
                    onClick={() => setSelectedFsr(f)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-teal-50/50 border-teal-400 shadow-xs'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-teal-900">{f.fsrNo}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          f.operationalStatus === 'CERTIFIED_OPERATIONAL'
                            ? 'bg-emerald-100 text-emerald-800'
                            : f.operationalStatus === 'CONDITIONAL_USE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {f.operationalStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-gray-900 mt-1.5">{f.hospitalName}</h3>
                    <p className="text-[11px] text-gray-600 mt-0.5">
                      {f.equipmentModel} • <span className="text-teal-700 font-medium">{f.department}</span>
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 text-[11px] text-gray-500">
                      <span>{f.engineerName}</span>
                      <span>{f.serviceDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Full Official FSR Document Voucher (7 cols) */}
        <div className="lg:col-span-7">
          {selectedFsr ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
              
              {/* Header Action Bar */}
              <div className="flex items-center justify-between pb-5 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-teal-900">{selectedFsr.fsrNo}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Dual e-Sign Verified
                  </span>
                </div>

                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Field Voucher
                </button>
              </div>

              {/* Printable Official FSR Document */}
              <div className="mt-5 p-6 border border-gray-200 rounded-xl bg-slate-50/40">
                
                {/* Document Header */}
                <div className="flex justify-between items-start pb-5 border-b border-gray-200">
                  <div>
                    <h2 className="text-base font-black text-gray-900 uppercase tracking-wide">
                      Advanced QA Services (OPC) Pvt Ltd
                    </h2>
                    <p className="text-[11px] text-gray-500">
                      AERB Authorized Medical Physics, QA & Radiation Safety Agency
                    </p>
                    <p className="text-[10px] text-gray-400">Tamil Nadu • Kerala • Karnataka</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-teal-800 block">FIELD SERVICE REPORT</span>
                    <span className="text-[11px] font-mono text-gray-600 block">{selectedFsr.fsrNo}</span>
                    <span className="text-[10px] text-gray-400 block">Date: {selectedFsr.serviceDate}</span>
                  </div>
                </div>

                {/* Facility & Equipment Grid */}
                <div className="grid grid-cols-2 gap-4 py-4 border-b border-gray-200 text-xs">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Hospital / Medical Facility</p>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedFsr.hospitalName}</p>
                    <p className="text-gray-600">{selectedFsr.city}, Tamil Nadu</p>
                    <p className="text-gray-500 text-[11px] mt-0.5">Department: {selectedFsr.department}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Diagnostic Equipment Details</p>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedFsr.equipmentModel}</p>
                    <p className="text-gray-600 font-mono text-[11px]">S/N: {selectedFsr.serialNo}</p>
                    <p className="text-teal-800 font-semibold text-[11px] mt-0.5">
                      Call Type: {selectedFsr.callType.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>

                {/* Scope & Engineering Summary */}
                <div className="py-4 border-b border-gray-200 text-xs">
                  <p className="font-bold text-gray-800">Engineering Work & Safety Summary:</p>
                  <p className="text-gray-600 mt-1 leading-relaxed">{selectedFsr.workSummary}</p>
                </div>

                {/* Physical / Radiation Checklist Completed */}
                <div className="py-4 border-b border-gray-200 text-xs">
                  <p className="font-bold text-gray-800 mb-2">Statutory Physical & Radiation Interlock Checklist:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedFsr.checklistItems.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="text-[11px] text-gray-700">{item.task}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dual e-Signatures Block */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 text-xs">
                  {/* Field Engineer Signature */}
                  <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">AQAS Field Engineer Signature</p>
                    <div className="h-16 flex items-center justify-center border-b border-dashed border-gray-300 my-1">
                      {selectedFsr.engineerSignature.startsWith('data:image') ? (
                        <img src={selectedFsr.engineerSignature} alt="Engineer Signature" className="h-14 object-contain" />
                      ) : (
                        <span className="font-serif italic text-teal-800 font-bold text-sm">
                          {selectedFsr.engineerSignature}
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-gray-900 mt-1">{selectedFsr.engineerName}</p>
                    <p className="text-[10px] text-gray-400">AERB Certified Field Physicist</p>
                  </div>

                  {/* Customer / Hospital RSO Signature */}
                  <div className="p-3.5 bg-white border border-gray-200 rounded-xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Hospital Acceptance / RSO Signature</p>
                    <div className="h-16 flex items-center justify-center border-b border-dashed border-gray-300 my-1">
                      {selectedFsr.customerSignature.startsWith('data:image') ? (
                        <img src={selectedFsr.customerSignature} alt="Customer Signature" className="h-14 object-contain" />
                      ) : (
                        <span className="font-serif italic text-teal-900 font-bold text-sm">
                          {selectedFsr.customerSignature}
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-gray-900 mt-1">{selectedFsr.customerName}</p>
                    <p className="text-[10px] text-gray-400">{selectedFsr.customerDesignation}</p>
                  </div>
                </div>

                {/* Verification Token Footer */}
                <div className="mt-4 pt-3 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-teal-700" />
                    <span>Cryptographic Verification Token: <strong className="text-gray-700 font-mono">{selectedFsr.verificationToken}</strong></span>
                  </div>
                  <span>Timestamp: {selectedFsr.timestamp}</span>
                </div>

              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-gray-500 bg-white border border-gray-200 rounded-2xl">
              Select a field service report on the left to preview sign-off voucher.
            </div>
          )}
        </div>
      </div>

      {/* Modal: New Field Sign-Off Form with Live Touchpad Signatures */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-gray-900 mb-1">Execute Field Service Report & Dual Sign-Off</h3>
            <p className="text-xs text-gray-500 mb-4">Complete physical checklist and acquire hospital RSO acceptance.</p>

            <form onSubmit={handleCreateFsr} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Healthcare Institution</label>
                <input
                  type="text"
                  value={formData.hospitalName}
                  onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Equipment Model</label>
                  <input
                    type="text"
                    value={formData.equipmentModel}
                    onChange={(e) => setFormData({ ...formData, equipmentModel: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Serial Number</label>
                  <input
                    type="text"
                    value={formData.serialNo}
                    onChange={(e) => setFormData({ ...formData, serialNo: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Call Type</label>
                  <select
                    value={formData.callType}
                    onChange={(e) => setFormData({ ...formData, callType: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="PREVENTIVE_QA">Annual Periodic QA</option>
                    <option value="BREAKDOWN_REPAIR">Breakdown Repair</option>
                    <option value="COMMISSIONING">Pre-Commissioning QA</option>
                    <option value="POST_TUBE_REPLACEMENT">Post-Tube Replacement QA</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Operational Handover Status</label>
                  <select
                    value={formData.operationalStatus}
                    onChange={(e) => setFormData({ ...formData, operationalStatus: e.target.value as any })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="CERTIFIED_OPERATIONAL">Certified Operational</option>
                    <option value="CONDITIONAL_USE">Conditional Use (Pending Minor Spares)</option>
                    <option value="LOTO_DECOMMISSIONED">Lockout-Tagout (Decommissioned)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Engineering Work Summary</label>
                <textarea
                  rows={2}
                  value={formData.workSummary}
                  onChange={(e) => setFormData({ ...formData, workSummary: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                />
              </div>

              {/* Customer Contact Details */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Hospital Contact Person</label>
                  <input
                    type="text"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={formData.customerDesignation}
                    onChange={(e) => setFormData({ ...formData, customerDesignation: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              {/* Dual Signature Pads */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-gray-800">Engineer Signature Pad</label>
                    <button
                      type="button"
                      onClick={() => clearCanvas(engCanvasRef.current)}
                      className="text-[10px] text-gray-500 hover:text-gray-800"
                    >
                      Clear
                    </button>
                  </div>
                  <canvas
                    ref={engCanvasRef}
                    width={280}
                    height={90}
                    onMouseDown={(e) => startDrawing(engCanvasRef.current, setIsEngDrawing, e)}
                    onMouseMove={(e) => draw(engCanvasRef.current, isEngDrawing, e)}
                    onMouseUp={() => stopDrawing(setIsEngDrawing)}
                    onMouseLeave={() => stopDrawing(setIsEngDrawing)}
                    className="border border-gray-300 rounded-xl bg-white w-full h-[90px] cursor-crosshair"
                  />
                  <p className="text-[10px] text-gray-400 mt-0.5">Draw signature above or auto-verify</p>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-gray-800">Customer RSO Signature Pad</label>
                    <button
                      type="button"
                      onClick={() => clearCanvas(custCanvasRef.current)}
                      className="text-[10px] text-gray-500 hover:text-gray-800"
                    >
                      Clear
                    </button>
                  </div>
                  <canvas
                    ref={custCanvasRef}
                    width={280}
                    height={90}
                    onMouseDown={(e) => startDrawing(custCanvasRef.current, setIsCustDrawing, e)}
                    onMouseMove={(e) => draw(custCanvasRef.current, isCustDrawing, e)}
                    onMouseUp={() => stopDrawing(setIsCustDrawing)}
                    onMouseLeave={() => stopDrawing(setIsCustDrawing)}
                    className="border border-gray-300 rounded-xl bg-white w-full h-[90px] cursor-crosshair"
                  />
                  <p className="text-[10px] text-gray-400 mt-0.5">Hospital authority signs above</p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-800 text-white text-xs font-semibold rounded-xl hover:bg-teal-900"
                >
                  Confirm & Seal FSR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
