import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FieldRouteCircuit, TadaExpenseClaim } from '../types';
import {
  Compass,
  MapPin,
  Car,
  Receipt,
  CheckCircle2,
  Clock,
  Plus,
  IndianRupee,
  Calendar,
  Wrench,
  Building2,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  FileText,
  User,
  X
} from 'lucide-react';

export const FieldLogisticsDesk: React.FC = () => {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'circuits' | 'claims'>('circuits');
  const [circuits, setCircuits] = useState<FieldRouteCircuit[]>([]);
  const [claims, setClaims] = useState<TadaExpenseClaim[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCircuitModalOpen, setIsCircuitModalOpen] = useState(false);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);

  // Circuit Form
  const [circuitForm, setCircuitForm] = useState({
    circuitName: '',
    assignedEngineer: 'Sudhakar S.',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    totalDistanceKm: 420,
    assignedToolkit: 'RAYSAFE-KIT-01 (RaySafe X2 Diagnostic Kit)',
    estimatedTransitHours: 9.5,
    stopsText: 'Tirunelveli Medical College Hospital, Tirunelveli (QA_PERIODIC)\nGalaxy Hospital, Tirunelveli (BREAKDOWN_FSR)\nAsaripallam Govt Hospital, Nagercoil (QA_PERIODIC)'
  });

  // Claim Form
  const [claimForm, setClaimForm] = useState({
    engineerName: user?.employeeName || 'Sudhakar S.',
    travelPeriod: '10 Mar 2026 – 12 Mar 2026',
    baseLocation: 'Madurai Central HQ',
    vehicleType: 'COMPANY_CAR' as any,
    kmTravelled: 450,
    fuelExpense: 4050,
    dailyPerDiem: 1500,
    lodgingExpense: 3200,
    tollAndParking: 480,
    remarks: 'South TN QA testing tour'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [circRes, claimsRes] = await Promise.all([
        fetch('/api/field-logistics/circuits', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/field-logistics/tada-claims', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (circRes.ok) {
        const c = await circRes.json();
        setCircuits(c.items || []);
      }
      if (claimsRes.ok) {
        const cl = await claimsRes.json();
        setClaims(cl.items || []);
      }
    } catch (err) {
      console.error('Failed to load field logistics data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateCircuit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedStops = circuitForm.stopsText.split('\n').filter(s => s.trim().length > 0).map((line, idx) => {
        const parts = line.split(',');
        const name = parts[0]?.trim() || 'Client Hospital';
        const rest = parts[1]?.trim() || 'Tamil Nadu';
        return {
          hospitalName: name,
          city: rest.split('(')[0]?.trim() || 'Madurai',
          taskType: (line.includes('BREAKDOWN') ? 'BREAKDOWN_FSR' : line.includes('SHIELDING') ? 'SHIELDING_AUDIT' : 'QA_PERIODIC') as any,
          scheduledDate: circuitForm.startDate,
          status: (idx === 0 ? 'IN_PROGRESS' : 'SCHEDULED') as any
        };
      });

      const res = await fetch('/api/field-logistics/circuits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          circuitName: circuitForm.circuitName,
          assignedEngineer: circuitForm.assignedEngineer,
          startDate: circuitForm.startDate,
          endDate: circuitForm.endDate,
          totalDistanceKm: Number(circuitForm.totalDistanceKm),
          stops: parsedStops,
          assignedToolkit: circuitForm.assignedToolkit,
          estimatedTransitHours: Number(circuitForm.estimatedTransitHours)
        })
      });

      if (res.ok) {
        setIsCircuitModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error('Error creating circuit', err);
    }
  };

  const handleToggleStopStatus = async (circuitId: string, stopIndex: number, currentStatus: string) => {
    try {
      const nextStatus = currentStatus === 'SCHEDULED' ? 'IN_PROGRESS' : currentStatus === 'IN_PROGRESS' ? 'COMPLETED' : 'SCHEDULED';
      const res = await fetch(`/api/field-logistics/circuits/${circuitId}/stop-status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ stopIndex, status: nextStatus })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Error toggling stop status', err);
    }
  };

  const handleCreateClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/field-logistics/tada-claims', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(claimForm)
      });
      if (res.ok) {
        setIsClaimModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error('Error submitting TA/DA claim', err);
    }
  };

  const handleUpdateClaimStatus = async (claimId: string, status: string) => {
    try {
      const res = await fetch(`/api/field-logistics/tada-claims/${claimId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          paymentRef: status === 'DISBURSED' ? `NEFT-AQAS-${Math.floor(100000 + Math.random() * 900000)}` : undefined
        })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Error updating claim status', err);
    }
  };

  const totalMonthlyClaims = claims.reduce((acc, c) => acc + c.totalClaimAmount, 0);

  return (
    <div id="field-logistics-desk-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 shrink-0">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Field Logistics & TA/DA Claim Desk</h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                South India Field Circuit
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Multi-hospital QA route coordination across Tamil Nadu & Kerala, RaySafe toolkit allocation, and engineer Travel Allowance / Daily Allowance claim management.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'circuits' ? (
            <button
              id="plan-circuit-btn"
              onClick={() => setIsCircuitModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Plan Field Circuit</span>
            </button>
          ) : (
            <button
              id="submit-claim-btn"
              onClick={() => setIsClaimModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Submit TA/DA Claim</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Circuits</span>
            <Compass className="w-5 h-5 text-teal-700" />
          </div>
          <div className="text-3xl font-black text-gray-900">
            {circuits.filter(c => c.circuitStatus === 'DISPATCHED_ACTIVE').length}
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">
            {circuits.length} total scheduled routes
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Route Coverage</span>
            <MapPin className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-3xl font-black text-indigo-700">
            {circuits.reduce((acc, c) => acc + c.totalDistanceKm, 0)} km
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Across Tamil Nadu & Kerala
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Claims</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-black text-amber-600">
            {claims.filter(c => c.approvalStatus === 'SUBMITTED' || c.approvalStatus === 'VERIFIED_BY_ADMIN').length}
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Awaiting MD / Accounts sign-off
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Monthly Field Outlay</span>
            <IndianRupee className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-700">
            ₹{totalMonthlyClaims.toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-emerald-700 font-medium mt-1">
            Verified fuel, toll & lodging claims
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-gray-200 mb-6 gap-6">
        <button
          onClick={() => setActiveTab('circuits')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'circuits'
              ? 'border-teal-800 text-teal-900'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Field Route Circuits ({circuits.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('claims')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'claims'
              ? 'border-teal-800 text-teal-900'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Engineer TA/DA Claims Desk ({claims.length})</span>
        </button>
      </div>

      {/* Tab 1: Field Route Circuits */}
      {activeTab === 'circuits' && (
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-800 border-t-transparent mb-3" />
              <p className="text-sm font-medium text-gray-600">Loading field routes...</p>
            </div>
          ) : circuits.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl p-6">
              <Compass className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-gray-900">No Field Circuits Planned</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {circuits.map(circuit => {
                const completedStops = circuit.stops.filter(s => s.status === 'COMPLETED').length;
                const progressPct = Math.round((completedStops / circuit.stops.length) * 100);

                return (
                  <div
                    key={circuit.id}
                    className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <span className="text-[11px] font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                            {circuit.circuitCode}
                          </span>
                          <h3 className="text-lg font-bold text-gray-900 mt-1.5">{circuit.circuitName}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                            <User className="w-3.5 h-3.5 text-teal-700" />
                            <span className="font-semibold text-gray-800">{circuit.assignedEngineer}</span> •
                            <span>{circuit.startDate} to {circuit.endDate}</span>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                            circuit.circuitStatus === 'CONCLUDED'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : circuit.circuitStatus === 'DISPATCHED_ACTIVE'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {circuit.circuitStatus.replace(/_/g, ' ')}
                        </span>
                      </div>

                      {/* Specs */}
                      <div className="grid grid-cols-3 gap-2 bg-gray-50 p-3 rounded-xl border border-gray-200 text-center text-xs mb-4">
                        <div>
                          <div className="text-[10px] uppercase font-bold text-gray-500">Distance</div>
                          <div className="font-extrabold text-gray-900 mt-0.5">{circuit.totalDistanceKm} km</div>
                        </div>
                        <div className="border-x border-gray-200 px-2">
                          <div className="text-[10px] uppercase font-bold text-gray-500">Transit Est.</div>
                          <div className="font-extrabold text-gray-900 mt-0.5">{circuit.estimatedTransitHours} hrs</div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase font-bold text-gray-500">Progress</div>
                          <div className="font-extrabold text-teal-800 mt-0.5">{progressPct}%</div>
                        </div>
                      </div>

                      {/* Assigned Toolkit */}
                      <div className="flex items-center gap-2 text-xs text-gray-600 mb-4 bg-teal-50/50 p-2.5 rounded-lg border border-teal-100">
                        <Wrench className="w-4 h-4 text-teal-800 shrink-0" />
                        <span className="font-medium truncate">{circuit.assignedToolkit}</span>
                      </div>

                      {/* Stops list */}
                      <div className="space-y-2 mb-4">
                        <div className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                          Scheduled Hospital Itinerary ({completedStops}/{circuit.stops.length} Complete):
                        </div>
                        {circuit.stops.map((stop, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleToggleStopStatus(circuit.id, idx, stop.status)}
                            className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${
                                  stop.status === 'COMPLETED'
                                    ? 'bg-emerald-600'
                                    : stop.status === 'IN_PROGRESS'
                                    ? 'bg-blue-600'
                                    : 'bg-gray-300'
                                }`}
                              />
                              <div>
                                <span className="font-bold text-gray-800">{stop.hospitalName}</span>
                                <span className="text-[11px] text-gray-500 block">{stop.city} • {stop.taskType.replace(/_/g, ' ')}</span>
                              </div>
                            </div>

                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                stop.status === 'COMPLETED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : stop.status === 'IN_PROGRESS'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {stop.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-100 text-[11px] text-gray-400 text-right">
                      Click any stop to toggle progress status
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Engineer TA/DA Claims Desk */}
      {activeTab === 'claims' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Engineer Travel & Daily Allowance (TA/DA) Ledger</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Official travel reimbursement claims under AQAS operational policy (Fuel @ ₹9/km car, ₹4/km bike, lodging tier allowance).
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
              <thead className="bg-gray-50 font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Claim # & Engineer</th>
                  <th className="py-3 px-4">Travel Period</th>
                  <th className="py-3 px-4">Vehicle & Distance</th>
                  <th className="py-3 px-4">Expense Breakdown</th>
                  <th className="py-3 px-4">Total Claim</th>
                  <th className="py-3 px-4">Approval Status</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {claims.map(claim => (
                  <tr key={claim.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-teal-800">{claim.claimNo}</div>
                      <div className="font-bold text-gray-900 text-xs mt-0.5">{claim.engineerName}</div>
                      <div className="text-[10px] text-gray-400">{claim.baseLocation}</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 font-medium">
                      {claim.travelPeriod}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-800">{claim.vehicleType.replace(/_/g, ' ')}</div>
                      <div className="text-gray-500 text-[11px]">{claim.kmTravelled} km logged</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 text-[11px]">
                      <div>Fuel: ₹{claim.fuelExpense} • Per-Diem: ₹{claim.dailyPerDiem}</div>
                      <div>Lodging: ₹{claim.lodgingExpense} • Toll: ₹{claim.tollAndParking}</div>
                    </td>
                    <td className="py-3.5 px-4 font-black text-sm text-gray-900">
                      ₹{claim.totalClaimAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border inline-block ${
                          claim.approvalStatus === 'DISBURSED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : claim.approvalStatus === 'APPROVED_BY_MD'
                            ? 'bg-teal-50 text-teal-800 border-teal-200'
                            : claim.approvalStatus === 'VERIFIED_BY_ADMIN'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {claim.approvalStatus.replace(/_/g, ' ')}
                      </span>
                      {claim.paymentRef && (
                        <span className="text-[10px] font-mono text-gray-500 block mt-1">{claim.paymentRef}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        {claim.approvalStatus === 'SUBMITTED' && (
                          <button
                            onClick={() => handleUpdateClaimStatus(claim.id, 'VERIFIED_BY_ADMIN')}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[10px] font-bold hover:bg-blue-100 cursor-pointer"
                          >
                            Verify Bills
                          </button>
                        )}
                        {claim.approvalStatus === 'VERIFIED_BY_ADMIN' && (
                          <button
                            onClick={() => handleUpdateClaimStatus(claim.id, 'APPROVED_BY_MD')}
                            className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-bold hover:bg-teal-100 cursor-pointer"
                          >
                            MD Approve
                          </button>
                        )}
                        {claim.approvalStatus === 'APPROVED_BY_MD' && (
                          <button
                            onClick={() => handleUpdateClaimStatus(claim.id, 'DISBURSED')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold hover:bg-emerald-100 cursor-pointer"
                          >
                            Disburse NEFT
                          </button>
                        )}
                        {claim.approvalStatus === 'DISBURSED' && (
                          <span className="text-emerald-700 text-xs font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Plan Circuit Modal */}
      {isCircuitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Plan Field Route Circuit</h3>
              <button
                onClick={() => setIsCircuitModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCircuit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Circuit Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Madurai - Theni - Dindigul Central Circuit"
                  value={circuitForm.circuitName}
                  onChange={e => setCircuitForm({ ...circuitForm, circuitName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Assigned QA Engineer *</label>
                  <select
                    value={circuitForm.assignedEngineer}
                    onChange={e => setCircuitForm({ ...circuitForm, assignedEngineer: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-medium"
                  >
                    <option value="Sudhakar S.">Sudhakar S. (Senior QA Engineer)</option>
                    <option value="Agilan M.">Agilan M. (Regional QA Engineer)</option>
                    <option value="Gokul K.">Gokul K. (Regional QA Engineer)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Assigned Toolkit</label>
                  <input
                    type="text"
                    value={circuitForm.assignedToolkit}
                    onChange={e => setCircuitForm({ ...circuitForm, assignedToolkit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={circuitForm.startDate}
                    onChange={e => setCircuitForm({ ...circuitForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={circuitForm.endDate}
                    onChange={e => setCircuitForm({ ...circuitForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Est. Distance (km)</label>
                  <input
                    type="number"
                    value={circuitForm.totalDistanceKm}
                    onChange={e => setCircuitForm({ ...circuitForm, totalDistanceKm: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Transit Time (hours)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={circuitForm.estimatedTransitHours}
                    onChange={e => setCircuitForm({ ...circuitForm, estimatedTransitHours: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Hospital Itinerary (one per line: Hospital, City, Task)
                </label>
                <textarea
                  rows={4}
                  value={circuitForm.stopsText}
                  onChange={e => setCircuitForm({ ...circuitForm, stopsText: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsCircuitModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Dispatch Circuit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TA/DA Claim Modal */}
      {isClaimModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Submit TA/DA Expense Claim</h3>
              <button
                onClick={() => setIsClaimModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClaim} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Engineer Name *</label>
                  <input
                    type="text"
                    required
                    value={claimForm.engineerName}
                    onChange={e => setClaimForm({ ...claimForm, engineerName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Travel Period *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10 Mar – 13 Mar 2026"
                    value={claimForm.travelPeriod}
                    onChange={e => setClaimForm({ ...claimForm, travelPeriod: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Mode of Transport</label>
                  <select
                    value={claimForm.vehicleType}
                    onChange={e => setClaimForm({ ...claimForm, vehicleType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  >
                    <option value="COMPANY_CAR">Company Car (AQAS Fleet)</option>
                    <option value="OWN_TWO_WHEELER">Personal Two-Wheeler</option>
                    <option value="BUS_TRAIN">Public Bus / Train</option>
                    <option value="TAXI">Commercial Taxi / Inter-city</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Total Distance (km)</label>
                  <input
                    type="number"
                    value={claimForm.kmTravelled}
                    onChange={e => {
                      const km = Number(e.target.value);
                      const fuel = km * (claimForm.vehicleType === 'OWN_TWO_WHEELER' ? 4.0 : 9.0);
                      setClaimForm({ ...claimForm, kmTravelled: km, fuelExpense: Math.round(fuel) });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Fuel Expense (₹)</label>
                  <input
                    type="number"
                    value={claimForm.fuelExpense}
                    onChange={e => setClaimForm({ ...claimForm, fuelExpense: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Daily Per-Diem (₹)</label>
                  <input
                    type="number"
                    value={claimForm.dailyPerDiem}
                    onChange={e => setClaimForm({ ...claimForm, dailyPerDiem: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Lodging Expense (₹)</label>
                  <input
                    type="number"
                    value={claimForm.lodgingExpense}
                    onChange={e => setClaimForm({ ...claimForm, lodgingExpense: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Toll & Parking (₹)</label>
                  <input
                    type="number"
                    value={claimForm.tollAndParking}
                    onChange={e => setClaimForm({ ...claimForm, tollAndParking: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between font-bold text-teal-950">
                <span>Calculated Total Claim:</span>
                <span className="text-base">
                  ₹{(claimForm.fuelExpense + claimForm.dailyPerDiem + claimForm.lodgingExpense + claimForm.tollAndParking).toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Trip Summary / Remarks</label>
                <input
                  type="text"
                  value={claimForm.remarks}
                  onChange={e => setClaimForm({ ...claimForm, remarks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsClaimModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Submit Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
