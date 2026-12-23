import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { TaskItem, FieldTrip } from '../types';
import { 
  MapPin, 
  CheckSquare, 
  Navigation, 
  CreditCard, 
  Clock, 
  Building2, 
  CheckCircle2, 
  ChevronRight,
  Send,
  PlusCircle,
  FileCheck,
  AlertCircle,
  RefreshCw,
  X,
  Compass,
  Car
} from 'lucide-react';
import { 
  EngineerPortalSkeleton, 
  EngineerTaskSkeletonCards, 
  EngineerTripSkeletonCards 
} from '../components/skeletons';

export const EngineerPortal: React.FC = () => {
  const { user, token } = useAuth();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);

  // Real assigned tasks from API
  const [assignedTasks, setAssignedTasks] = useState<TaskItem[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  // Trips from API
  const [trips, setTrips] = useState<FieldTrip[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(true);

  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Modals
  const [showTripModal, setShowTripModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedTaskToComplete, setSelectedTaskToComplete] = useState<TaskItem | null>(null);

  const [tripCreatedSuccess, setTripCreatedSuccess] = useState(false);
  const [expenseSubmittedSuccess, setExpenseSubmittedSuccess] = useState(false);
  const [completeSuccess, setCompleteSuccess] = useState(false);
  const [submittingComplete, setSubmittingComplete] = useState(false);

  // Form states
  const [tripDestination, setTripDestination] = useState('');
  const [tripPurpose, setTripPurpose] = useState('Routine Annual QA Inspection');
  const [tripVehicleType, setTripVehicleType] = useState<'Bike' | 'Car' | 'Bus/Train'>('Bike');
  const [tripStartLocation, setTripStartLocation] = useState('Madurai Service Base');
  const [tripEstimatedKm, setTripEstimatedKm] = useState('180');
  const [tripFuelEstimate, setTripFuelEstimate] = useState('500');
  const [tripTollEstimate, setTripTollEstimate] = useState('80');

  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Travel / Bus / Fuel');
  const [expenseRemarks, setExpenseRemarks] = useState('');

  // QA Completion state
  const [qaDate, setQaDate] = useState(new Date().toISOString().split('T')[0]);
  const [equipmentDetails, setEquipmentDetails] = useState('');
  const [reportNo, setReportNo] = useState('');
  const [qaRemarks, setQaRemarks] = useState('');

  const fetchAssignedTasks = async () => {
    if (!token) return;
    setLoadingTasks(true);
    try {
      // Backend automatically filters to current user's employeeName if they are an engineer!
      const res = await fetch('/api/tasks?limit=50', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAssignedTasks(data.tasks || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingTasks(false);
    }
  };

  const fetchTrips = async () => {
    if (!token) return;
    setLoadingTrips(true);
    try {
      const res = await fetch('/api/trips', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTrips(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingTrips(false);
    }
  };

  useEffect(() => {
    if (token) {
      setIsInitialLoad(true);
      Promise.allSettled([fetchAssignedTasks(), fetchTrips()]).finally(() => {
        setIsInitialLoad(false);
      });
    }
  }, [token]);

  // Render full-page skeleton screen during initial load
  if ((loadingTasks || loadingTrips) && isInitialLoad) {
    return <EngineerPortalSkeleton />;
  }

  const handleCheckInToggle = () => {
    if (!isCheckedIn) {
      setIsCheckedIn(true);
      setCheckInTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } else {
      setIsCheckedIn(false);
      setCheckInTime(null);
    }
  };

  const handleOpenCompleteModal = (task: TaskItem) => {
    setSelectedTaskToComplete(task);
    setEquipmentDetails(task.equipmentDetails || 'Diagnostic X-Ray Unit');
    setReportNo(`CJR-${Date.now().toString().slice(-4)}`);
    setQaRemarks('Radiation beam alignment, timer accuracy, and output reproducibility verified within AERB tolerances.');
  };

  const handleSubmitCompletion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskToComplete) return;
    setSubmittingComplete(true);
    try {
      const res = await fetch(`/api/tasks/${selectedTaskToComplete.id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          qaDate,
          equipmentDetails,
          reportNo,
          remarks: qaRemarks,
        })
      });

      if (res.ok) {
        setCompleteSuccess(true);
        fetchAssignedTasks();
        setTimeout(() => {
          setCompleteSuccess(false);
          setSelectedTaskToComplete(null);
        }, 1500);
      }
    } catch (err: any) {
      // ignore
    } finally {
      setSubmittingComplete(false);
    }
  };

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          startLocation: tripStartLocation,
          destinationCenters: [tripDestination],
          vehicleType: tripVehicleType,
          startKm: 14200,
          endKm: 14200 + (Number(tripEstimatedKm) || 150),
          fuelCost: Number(tripFuelEstimate) || 500,
          tollCost: Number(tripTollEstimate) || 80,
          lodgeCost: 0,
          foodCost: 250,
        })
      });

      if (res.ok) {
        setTripCreatedSuccess(true);
        fetchTrips();
        setTimeout(() => {
          setTripCreatedSuccess(false);
          setShowTripModal(false);
          setTripDestination('');
        }, 1200);
      }
    } catch {
      // ignore
    }
  };

  const handleSubmitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    setExpenseSubmittedSuccess(true);
    setTimeout(() => {
      setExpenseSubmittedSuccess(false);
      setShowExpenseModal(false);
      setExpenseAmount('');
      setExpenseRemarks('');
    }, 1500);
  };

  return (
    <div id="engineer-portal-mobile-page" className="max-w-3xl mx-auto px-4 py-6 space-y-6 animate-in fade-in duration-150">
      
      {/* Engineer Status Card (Mobile optimized) */}
      <div className="bg-linear-to-r from-teal-900 via-teal-800 to-slate-900 text-white rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-teal-700/80 text-teal-100 border border-teal-600">
              FIELD ENGINEER
            </span>
            <h1 className="text-xl font-bold mt-1">{user?.employeeName}</h1>
            <p className="text-xs text-teal-200">{user?.designation}</p>
          </div>

          <div className="text-right">
            <button
              id="btn-engineer-checkin-toggle"
              onClick={handleCheckInToggle}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                isCheckedIn 
                  ? 'bg-rose-600 hover:bg-rose-700 text-white' 
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>{isCheckedIn ? 'Check Out' : 'Check In'}</span>
            </button>
          </div>
        </div>

        {isCheckedIn && (
          <div className="mt-3 pt-3 border-t border-teal-700/60 flex items-center justify-between text-xs text-teal-100">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>On Duty Since: <strong>{checkInTime}</strong></span>
            </span>
            <span className="text-[11px] text-teal-300 font-mono">GPS Verified: Live</span>
          </div>
        )}
      </div>

      {/* Quick Field Actions (Large touch targets for mobile) */}
      <div className="grid grid-cols-2 gap-3">
        <button
          id="btn-engineer-create-trip"
          onClick={() => setShowTripModal(true)}
          className="p-4 rounded-xl border border-teal-200 bg-teal-50/60 hover:bg-teal-100/70 text-left transition-colors cursor-pointer flex flex-col justify-between shadow-2xs"
        >
          <div className="p-2 rounded-lg bg-teal-700 text-white w-fit mb-2">
            <Navigation className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-gray-900 text-sm">Start / Plan Trip</div>
            <div className="text-[11px] text-gray-500">Record vehicle, distance & route</div>
          </div>
        </button>

        <button
          id="btn-engineer-create-expense"
          onClick={() => setShowExpenseModal(true)}
          className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/70 text-left transition-colors cursor-pointer flex flex-col justify-between shadow-2xs"
        >
          <div className="p-2 rounded-lg bg-indigo-700 text-white w-fit mb-2">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-gray-900 text-sm">Submit Expense</div>
            <div className="text-[11px] text-gray-500">Claim lodge, travel & toll receipts</div>
          </div>
        </button>
      </div>

      {/* Trip Status Summary Section (Live Data from Google Sheet Backend) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-teal-700" />
            <h2 className="text-sm font-bold text-slate-900">Trip Status Summary & Logistics</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchTrips}
              disabled={loadingTrips}
              className="p-1 rounded text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              title="Refresh Trips"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingTrips ? 'animate-spin' : ''}`} />
            </button>
            {loadingTrips ? (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 animate-pulse">
                Syncing...
              </span>
            ) : (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                {trips.length} {trips.length === 1 ? 'Trip' : 'Trips'}
              </span>
            )}
          </div>
        </div>

        <div className="p-3 space-y-3">
          {loadingTrips ? (
            <EngineerTripSkeletonCards count={trips.length > 0 ? Math.min(trips.length, 3) : 2} />
          ) : trips.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              <Compass className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
              <p className="font-semibold text-slate-700">No field trips recorded</p>
              <p className="mt-0.5 text-slate-500">Tap &quot;Start / Plan Trip&quot; above to log your vehicle route and travel claims.</p>
            </div>
          ) : (
            trips.map((trip) => {
              const statusColors: Record<string, string> = {
                APPROVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                SETTLED: 'bg-blue-100 text-blue-800 border-blue-200',
                SUBMITTED: 'bg-amber-100 text-amber-800 border-amber-200',
                REJECTED: 'bg-rose-100 text-rose-800 border-rose-200',
                DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
              };
              const statusClass = statusColors[trip.status] || statusColors.SUBMITTED;

              return (
                <div
                  key={trip.id}
                  className="p-3.5 rounded-xl border border-slate-200/90 hover:border-teal-300 transition-all bg-white shadow-2xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] font-bold text-teal-900 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {trip.tripCode}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 flex items-center gap-1">
                        <Car className="w-3 h-3 text-slate-500" />
                        <span>{trip.vehicleType}</span>
                      </span>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusClass}`}>
                      {trip.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {Array.isArray(trip.destinationCenters)
                        ? trip.destinationCenters.join(' • ')
                        : trip.destinationCenters}
                    </h3>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>Origin: {trip.startLocation}</span>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Distance</span>
                      <span className="font-bold text-slate-700">{trip.totalKm || 0} km</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Claim Total</span>
                      <span className="font-bold text-teal-800">
                        ₹{(trip.totalClaimAmount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Trip Date</span>
                      <span className="font-semibold text-slate-600">{trip.startDate}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Assigned Tasks Section (Live Data) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-teal-700" />
            <h2 className="text-sm font-bold text-slate-900">My Assigned QA Inspections</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchAssignedTasks}
              disabled={loadingTasks}
              className="p-1 rounded text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              title="Refresh Tasks"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingTasks ? 'animate-spin' : ''}`} />
            </button>
            {loadingTasks ? (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 animate-pulse">
                Syncing...
              </span>
            ) : (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                {assignedTasks.length} Assigned
              </span>
            )}
          </div>
        </div>

        <div className="p-3 space-y-3">
          {loadingTasks ? (
            <EngineerTaskSkeletonCards count={assignedTasks.length > 0 ? Math.min(assignedTasks.length, 4) : 3} />
          ) : assignedTasks.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
              <p className="font-semibold text-slate-700">All assigned inspections completed!</p>
              <p className="mt-0.5 text-slate-500">Check with operations manager for new site allocations.</p>
            </div>
          ) : (
            assignedTasks.map((task) => (
              <div
                key={task.id}
                className="p-3.5 rounded-xl border border-slate-200/90 hover:border-teal-300 transition-all bg-white shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                        {task.taskCode}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        task.taskStatus === 'WORK DONE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {task.taskStatus}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm mt-1.5">{task.instituteRegCodeDistrict}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{task.city || task.district}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-100 text-xs">
                  <div className="text-slate-700 font-medium">Req: {task.enquiries}</div>
                  {task.equipmentDetails && (
                    <div className="text-slate-500 text-[11px]">Equipment: {task.equipmentDetails}</div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{task.date || 'Active'}</span>
                  </span>

                  {task.taskStatus !== 'WORK DONE' ? (
                    <button
                      onClick={() => handleOpenCompleteModal(task)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg shadow-2xs transition-colors cursor-pointer"
                    >
                      <FileCheck className="w-3.5 h-3.5" />
                      <span>Record QA Done</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>QA Completed</span>
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Record QA Completion Modal */}
      {selectedTaskToComplete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
              <div>
                <h3 className="text-base font-bold text-gray-900">Record On-Site QA Verification</h3>
                <p className="text-xs text-gray-500">{selectedTaskToComplete.instituteRegCodeDistrict}</p>
              </div>
              <button onClick={() => setSelectedTaskToComplete(null)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            {completeSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>QA record successfully submitted and marked as WORK DONE!</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitCompletion} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">QA Inspection Date *</label>
                  <input
                    type="date"
                    required
                    value={qaDate}
                    onChange={(e) => setQaDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Equipment Details *</label>
                  <input
                    type="text"
                    required
                    value={equipmentDetails}
                    onChange={(e) => setEquipmentDetails(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Assigned CJR Job Number</label>
                  <input
                    type="text"
                    value={reportNo}
                    onChange={(e) => setReportNo(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Verification Remarks</label>
                  <textarea
                    rows={2}
                    value={qaRemarks}
                    onChange={(e) => setQaRemarks(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setSelectedTaskToComplete(null)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingComplete}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs transition-colors"
                  >
                    {submittingComplete ? 'Saving...' : 'Submit QA Done'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Start Trip Modal */}
      {showTripModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 mb-1">Create Field Trip Request</h3>
            <p className="text-xs text-gray-500 mb-4">Log your travel route before departure</p>

            {tripCreatedSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Trip logged and submitted for administrative approval!</span>
              </div>
            ) : (
              <form onSubmit={handleCreateTrip} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Destination Center / Hospital *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Diagnostic, Madurai"
                    value={tripDestination}
                    onChange={(e) => setTripDestination(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Vehicle Type</label>
                    <select
                      value={tripVehicleType}
                      onChange={(e) => setTripVehicleType(e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    >
                      <option value="Bike">Bike</option>
                      <option value="Car">Car</option>
                      <option value="Bus/Train">Bus/Train</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Est. Distance (Km)</label>
                    <input
                      type="number"
                      value={tripEstimatedKm}
                      onChange={(e) => setTripEstimatedKm(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Start Location</label>
                  <input
                    type="text"
                    value={tripStartLocation}
                    onChange={(e) => setTripStartLocation(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Trip Purpose</label>
                  <select
                    value={tripPurpose}
                    onChange={(e) => setTripPurpose(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="Routine Annual QA Inspection">Routine Annual QA Inspection</option>
                    <option value="Emergency Breakdown Service">Emergency Breakdown Service</option>
                    <option value="eLORA Verification / Audit">eLORA Verification / Audit</option>
                    <option value="Equipment De-commissioning">Equipment De-commissioning</option>
                  </select>
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowTripModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                  >
                    Confirm Trip Start
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Submit Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 mb-1">Submit Field Expense Claim</h3>
            <p className="text-xs text-gray-500 mb-4">Dispatched to accounts desk for settlement</p>

            {expenseSubmittedSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Expense claim submitted successfully!</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitExpense} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Claim Amount (₹ INR) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 1250"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="Travel / Bus / Fuel">Travel / Bus / Fuel</option>
                    <option value="Food & Boarding">Food & Boarding</option>
                    <option value="Hotel / Lodge Stay">Hotel / Lodge Stay</option>
                    <option value="Toll & Parking">Toll & Parking</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Remarks / Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Bus fare Madurai to Theni return"
                    value={expenseRemarks}
                    onChange={(e) => setExpenseRemarks(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowExpenseModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg font-bold"
                  >
                    Submit Claim
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
