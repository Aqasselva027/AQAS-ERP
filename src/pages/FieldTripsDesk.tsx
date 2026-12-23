import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FieldTrip } from '../types';
import { 
  Compass, 
  Search, 
  Plus, 
  CheckCircle, 
  AlertTriangle, 
  Building2, 
  RefreshCw, 
  X, 
  MapPin, 
  Fuel, 
  Clock, 
  User, 
  IndianRupee,
  Car
} from 'lucide-react';

export const FieldTripsDesk: React.FC = () => {
  const { token, permissions, user } = useAuth();
  const [trips, setTrips] = useState<FieldTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    startLocation: 'Madurai Regional Base',
    destinationCenters: 'Apex Scans, Meenakshi Mission',
    vehicleType: 'Bike' as any,
    startKm: 15400,
    endKm: 15680,
    fuelCost: 850,
    tollCost: 100,
    lodgeCost: 1200,
    foodCost: 450
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchTrips = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/trips', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const d = await res.json();
        setTrips(d.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, [token]);

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        destinationCenters: formData.destinationCenters.split(',').map(s => s.trim())
      };
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Field trip claim submitted for approval!' });
        fetchTrips();
        setIsNewModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to submit trip' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleApproveTrip = async (tripId: string) => {
    try {
      const res = await fetch(`/api/trips/${tripId}/approve`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Trip expense claim approved!' });
        fetchTrips();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredTrips = trips.filter(t => {
    if (search) {
      const q = search.toLowerCase();
      return t.tripCode.toLowerCase().includes(q) ||
             t.engineerName.toLowerCase().includes(q) ||
             t.startLocation.toLowerCase().includes(q) ||
             t.destinationCenters.some(c => c.toLowerCase().includes(q));
    }
    return true;
  });

  const totalClaimed = trips.reduce((acc, t) => acc + (t.totalClaimAmount || 0), 0);
  const totalKmRun = trips.reduce((acc, t) => acc + (t.totalKm || 0), 0);

  return (
    <div id="field-trips-desk-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-blue-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-blue-800 text-blue-200 text-xs font-semibold border border-blue-700">
                FIELD OPERATIONS & TRAVEL DISPATCH
              </span>
              <span className="text-xs text-blue-300">Engineering Travel Logs & Expense Claims</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Field Trips & Mileage Reimbursements</h1>
            <p className="text-xs text-blue-200 mt-1 max-w-2xl">
              Track engineer inter-district QA itineraries across Tamil Nadu and South India, odometer readings, fuel & toll allowances, and management disbursement approvals.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchTrips}
              className="p-2 text-blue-200 hover:text-white hover:bg-blue-800/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Trips"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              id="btn-log-field-trip"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-400 text-blue-950 hover:bg-blue-300 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Field Trip & Claim</span>
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
          feedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {feedback.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-gray-500">Total Trips Logged</div>
          <div className="text-2xl font-extrabold text-gray-900 mt-1">{trips.length}</div>
          <div className="text-[11px] text-blue-700 font-medium mt-0.5">Dispatched engineers</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-indigo-600">Total Distance Traveled</div>
          <div className="text-2xl font-extrabold text-indigo-900 mt-1">{totalKmRun.toLocaleString()} KM</div>
          <div className="text-[11px] text-indigo-600 font-medium mt-0.5">Odometer verified</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-emerald-600">Total Reimbursements</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">₹{totalClaimed.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Fuel, lodge & food claims</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <div className="text-xs font-medium text-amber-600">Pending Approvals</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">
            {trips.filter(t => t.status === 'SUBMITTED').length}
          </div>
          <div className="text-[11px] text-amber-600 font-medium mt-0.5">Awaiting manager signoff</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search trip code, engineer, origin, or destination centers..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Trips List */}
      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-700 mb-2" />
          <p className="text-xs font-semibold">Loading field trips...</p>
        </div>
      ) : filteredTrips.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <Compass className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No field trips found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTrips.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-xs transition-all p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {t.tripCode}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                    {t.vehicleType}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                    t.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}>
                    {t.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span>{t.engineerName}</span>
                  <span className="text-xs font-normal text-gray-500">• Route: {t.startLocation} ➔ {t.destinationCenters.join(', ')}</span>
                </h3>

                <div className="text-xs text-gray-600 flex items-center gap-4 flex-wrap">
                  <span>Start: {t.startKm} KM</span>
                  <span>End: {t.endKm} KM</span>
                  <span className="font-bold text-blue-900">Total: {t.totalKm} KM</span>
                  <span className="text-gray-400">|</span>
                  <span>Fuel: ₹{t.fuelCost}</span>
                  <span>Toll: ₹{t.tollCost}</span>
                  <span>Lodge: ₹{t.lodgeCost}</span>
                  <span>Food: ₹{t.foodCost}</span>
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 pt-1">
                  <span>Trip Date: {t.startDate} {t.endDate ? `to ${t.endDate}` : ''}</span>
                  {t.approvedBy && <span className="text-emerald-700 font-semibold">Approved by: {t.approvedBy}</span>}
                </div>
              </div>

              <div className="flex flex-col md:items-end gap-2 shrink-0">
                <div className="text-right">
                  <div className="text-lg font-extrabold text-gray-900">
                    ₹{t.totalClaimAmount.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-gray-400">Total Claim Amount</div>
                </div>

                {t.status === 'SUBMITTED' && (user?.role === 'DEVELOPER' || user?.role === 'ADMIN' || user?.role === 'MD') && (
                  <button
                    onClick={() => handleApproveTrip(t.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Approve Claim</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Trip Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Log Field Travel & Expenses</h3>
              <button onClick={() => setIsNewModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTrip} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Departure Location</label>
                  <input
                    type="text"
                    required
                    value={formData.startLocation}
                    onChange={(e) => setFormData({ ...formData, startLocation: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Vehicle Mode</label>
                  <select
                    value={formData.vehicleType}
                    onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="Bike">Motorbike</option>
                    <option value="Car">Company / Own Car</option>
                    <option value="Bus/Train">Bus / Train Transit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Destination Centers (Comma separated)</label>
                <input
                  type="text"
                  required
                  value={formData.destinationCenters}
                  onChange={(e) => setFormData({ ...formData, destinationCenters: e.target.value })}
                  placeholder="e.g. Apex Diagnostics, Theni Scans"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Odometer Start (KM)</label>
                  <input
                    type="number"
                    value={formData.startKm}
                    onChange={(e) => setFormData({ ...formData, startKm: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Odometer End (KM)</label>
                  <input
                    type="number"
                    value={formData.endKm}
                    onChange={(e) => setFormData({ ...formData, endKm: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Fuel (₹)</label>
                  <input
                    type="number"
                    value={formData.fuelCost}
                    onChange={(e) => setFormData({ ...formData, fuelCost: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Toll (₹)</label>
                  <input
                    type="number"
                    value={formData.tollCost}
                    onChange={(e) => setFormData({ ...formData, tollCost: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Lodge (₹)</label>
                  <input
                    type="number"
                    value={formData.lodgeCost}
                    onChange={(e) => setFormData({ ...formData, lodgeCost: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Food (₹)</label>
                  <input
                    type="number"
                    value={formData.foodCost}
                    onChange={(e) => setFormData({ ...formData, foodCost: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-3 rounded-xl border border-blue-200 text-xs flex justify-between items-center">
                <span>Total Mileage: <strong>{Math.max(0, formData.endKm - formData.startKm)} KM</strong></span>
                <span className="text-blue-900 font-extrabold text-sm">
                  Claim: ₹{(formData.fuelCost + formData.tollCost + formData.lodgeCost + formData.foodCost).toLocaleString()}
                </span>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Submitting...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
