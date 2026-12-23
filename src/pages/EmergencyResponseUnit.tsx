import React, { useState, useEffect } from 'react';
import { RadiologicalEmergencyEvent } from '../types';
import {
  AlertTriangle,
  Flame,
  ShieldAlert,
  PhoneCall,
  CheckCircle2,
  Clock,
  MapPin,
  FileText,
  Radio,
  Building2,
  RefreshCw,
  Plus,
  Send,
  Zap,
  Activity,
  AlertOctagon
} from 'lucide-react';

export const EmergencyResponseUnit: React.FC = () => {
  const [events, setEvents] = useState<RadiologicalEmergencyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<RadiologicalEmergencyEvent | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isSitrepModalOpen, setIsSitrepModalOpen] = useState(false);
  const [filterCode, setFilterCode] = useState<'ALL' | 'CODE_RED' | 'CODE_ORANGE' | 'CODE_YELLOW'>('ALL');
  const [newActionLog, setNewActionLog] = useState('');

  // New emergency form state
  const [newHospital, setNewHospital] = useState('');
  const [newCity, setNewCity] = useState('Madurai');
  const [newEquipment, setNewEquipment] = useState('');
  const [newModality, setNewModality] = useState<RadiologicalEmergencyEvent['modality']>('FIXED_XRAY');
  const [newCode, setNewCode] = useState<RadiologicalEmergencyEvent['emergencyCode']>('CODE_RED');
  const [newDesc, setNewDesc] = useState('');
  const [newDoseRate, setNewDoseRate] = useState('');
  const [newZone, setNewZone] = useState('');

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/emergency-response/events');
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events || []);
        if (data.events?.length > 0 && !selectedEvent) {
          setSelectedEvent(data.events[0]);
        } else if (selectedEvent) {
          const updated = data.events.find((e: RadiologicalEmergencyEvent) => e.id === selectedEvent.id);
          if (updated) setSelectedEvent(updated);
        }
      }
    } catch (err) {
      console.error('Failed to load emergency events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleToggleChecklist = async (key: string, currentValue: boolean) => {
    if (!selectedEvent) return;
    try {
      const payload: any = {};
      payload[key] = !currentValue;

      // Determine updated status if all checklist items done
      const simulated = { ...selectedEvent, [key]: !currentValue };
      if (
        simulated.checklistMainsTripped &&
        simulated.checklistZoneCordoned &&
        simulated.checklistBaffleInstalled &&
        simulated.checklistSurveyConducted
      ) {
        payload.responseStatus = 'MITIGATED_SAFE';
      } else {
        payload.responseStatus = 'ON_SITE_CONTAINMENT';
      }

      const res = await fetch(`/api/emergency-response/${selectedEvent.id}/checklist`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedEvent(data.event);
        setEvents(prev => prev.map(e => e.id === data.event.id ? data.event : e));
      }
    } catch (err) {
      console.error('Checklist toggle error:', err);
    }
  };

  const handleAddActionLog = async () => {
    if (!selectedEvent || !newActionLog.trim()) return;
    try {
      const res = await fetch(`/api/emergency-response/${selectedEvent.id}/action-log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: newActionLog.trim(), actor: 'Field Physicist (AQAS Mobile Unit)' })
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedEvent(data.event);
        setEvents(prev => prev.map(e => e.id === data.event.id ? data.event : e));
        setNewActionLog('');
      }
    } catch (err) {
      console.error('Failed to add action log:', err);
    }
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHospital || !newDesc) return;
    try {
      const res = await fetch('/api/emergency-response/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hospitalName: newHospital,
          city: newCity,
          equipmentModel: newEquipment || 'Diagnostic Radiology System',
          modality: newModality,
          emergencyCode: newCode,
          incidentDescription: newDesc,
          radiationBreachDoseRate: newDoseRate || 'Under Active Physical Survey',
          affectedZone: newZone || 'Radiology Suite'
        })
      });
      if (res.ok) {
        const data = await res.json();
        setIsReportModalOpen(false);
        fetchEvents();
        setSelectedEvent(data.event);
        // Reset form
        setNewHospital('');
        setNewDesc('');
        setNewDoseRate('');
        setNewZone('');
      }
    } catch (err) {
      console.error('Create report failed:', err);
    }
  };

  const filtered = events.filter(e => filterCode === 'ALL' || e.emergencyCode === filterCode);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950 via-rose-900 to-red-900 rounded-xl shadow-lg border border-red-800 p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 opacity-10 pointer-events-none">
          <AlertOctagon className="w-96 h-96 text-white" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-600/40 rounded-lg border border-red-500/50 backdrop-blur-sm">
                <Radio className="w-7 h-7 text-red-300 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black tracking-tight">Radiological Emergency & Breach Mitigation Unit</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-red-500 text-white shadow-sm border border-red-400">
                    AERB Crisis Response 24x7
                  </span>
                </div>
                <p className="text-sm text-red-200 mt-0.5 font-medium">
                  Statutory Rapid Incident Containment • AERB/SC/MED-2 Unusual Occurrences • 10m Perimeter Cordon & SITREP Filing
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 active:scale-95 text-white text-sm font-bold rounded-lg shadow-md border border-red-400 transition"
            >
              <PhoneCall className="w-4 h-4 animate-bounce" />
              Log Emergency Incident
            </button>
            <button
              onClick={fetchEvents}
              className="p-2.5 bg-red-900/60 hover:bg-red-800 text-red-200 hover:text-white rounded-lg border border-red-700 transition"
              title="Refresh Crisis Radar"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Severity Legend */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-red-800/80">
          <div className="bg-red-900/50 p-3 rounded-lg border border-red-700/50 flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
            <div>
              <p className="text-xs font-bold text-red-200">CODE RED: Active Radiation Breach</p>
              <p className="text-[11px] text-red-300">Continuous beam, unshielded aperture, tube housing explosion</p>
            </div>
          </div>
          <div className="bg-orange-950/50 p-3 rounded-lg border border-orange-700/50 flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-orange-400"></span>
            <div>
              <p className="text-xs font-bold text-orange-200">CODE ORANGE: Monoblock / High-Voltage Fire</p>
              <p className="text-[11px] text-orange-300">Transformer dielectric rupture, smoke, severe electric arc</p>
            </div>
          </div>
          <div className="bg-amber-950/50 p-3 rounded-lg border border-amber-700/50 flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-amber-400"></span>
            <div>
              <p className="text-xs font-bold text-amber-200">CODE YELLOW: Shielding Wall Damage</p>
              <p className="text-[11px] text-amber-300">Civil drilling breach, lead glass crack, barrier leak &gt;2.5 µSv/h</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Events Registry List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                Active & Mitigated Incidents ({filtered.length})
              </h2>
              {/* Filter Pills */}
              <div className="flex gap-1">
                {(['ALL', 'CODE_RED', 'CODE_ORANGE', 'CODE_YELLOW'] as const).map(code => (
                  <button
                    key={code}
                    onClick={() => setFilterCode(code)}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition ${
                      filterCode === code
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {code === 'ALL' ? 'ALL' : code.replace('CODE_', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
              {filtered.map(event => {
                const isSelected = selectedEvent?.id === event.id;
                const isCodeRed = event.emergencyCode === 'CODE_RED';
                const isCodeOrange = event.emergencyCode === 'CODE_ORANGE';

                return (
                  <div
                    key={event.id}
                    onClick={() => setSelectedEvent(event)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition relative ${
                      isSelected
                        ? 'border-red-500 bg-red-50/40 shadow-sm ring-1 ring-red-400'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isCodeRed
                            ? 'bg-red-100 text-red-800 border border-red-300 animate-pulse'
                            : isCodeOrange
                            ? 'bg-orange-100 text-orange-800 border border-orange-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {event.emergencyCode.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {event.reportedAt}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-gray-900 line-clamp-1">{event.hospitalName}</h3>
                    <p className="text-[11px] text-gray-600 font-medium">{event.equipmentModel} • {event.city}</p>

                    <div className="mt-2 text-[11px] text-gray-700 bg-gray-50 p-2 rounded-lg border border-gray-100 line-clamp-2">
                      {event.incidentDescription}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                        {event.radiationBreachDoseRate}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          event.responseStatus === 'MITIGATED_SAFE'
                            ? 'bg-green-100 text-green-800 border border-green-200'
                            : event.responseStatus === 'ON_SITE_CONTAINMENT'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-blue-100 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {event.responseStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="text-center py-10 text-gray-400 text-xs">
                  No emergency events found under selected filter.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Active Emergency Operations & Checklist Desk */}
        <div className="lg:col-span-7 space-y-4">
          {selectedEvent ? (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-5">
              {/* Header Details */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-red-700 bg-red-100 px-2.5 py-1 rounded-md border border-red-200">
                      {selectedEvent.caseCode}
                    </span>
                    <span className="text-xs font-mono text-gray-600 bg-gray-100 px-2.5 py-1 rounded-md">
                      SITREP: {selectedEvent.aerbSitrepRef}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsSitrepModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-lg transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-red-400" />
                    View Official AERB SITREP
                  </button>
                </div>

                <h2 className="text-lg font-bold text-gray-900 mt-2">{selectedEvent.hospitalName}</h2>
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 mt-1 font-medium">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {selectedEvent.city} (Zone: {selectedEvent.affectedZone})
                  </span>
                  <span className="flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-gray-400" />
                    {selectedEvent.equipmentModel}
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                    Physicist: {selectedEvent.leadPhysicist}
                  </span>
                </div>
              </div>

              {/* Radiation Level Callout */}
              <div className="p-3.5 bg-red-50/70 border border-red-200 rounded-xl flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-red-900 uppercase tracking-wider">Measured Breach Dose Rate</p>
                  <p className="text-base font-extrabold text-red-700 mt-0.5">{selectedEvent.radiationBreachDoseRate}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-bold text-red-800">Assigned Dispatch Squad</p>
                  <p className="text-xs font-medium text-red-950">{selectedEvent.dispatchTeam}</p>
                </div>
              </div>

              {/* Statutory Rapid Containment Protocol Checklist */}
              <div>
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-2.5">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Statutory 4-Point Emergency Containment Protocol (AERB/SC/MED-2)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Step 1: Mains Tripped */}
                  <div
                    onClick={() => handleToggleChecklist('checklistMainsTripped', selectedEvent.checklistMainsTripped)}
                    className={`p-3 rounded-lg border cursor-pointer transition flex items-start gap-3 ${
                      selectedEvent.checklistMainsTripped
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 mt-0.5 ${selectedEvent.checklistMainsTripped ? 'text-emerald-600' : 'text-gray-400'}`} />
                    <div>
                      <p className="text-xs font-bold">1. Primary Mains Breaker (EPO) Tripped</p>
                      <p className="text-[11px] text-gray-600">Electrical isolation of generator, tube & console</p>
                    </div>
                  </div>

                  {/* Step 2: Zone Cordoned */}
                  <div
                    onClick={() => handleToggleChecklist('checklistZoneCordoned', selectedEvent.checklistZoneCordoned)}
                    className={`p-3 rounded-lg border cursor-pointer transition flex items-start gap-3 ${
                      selectedEvent.checklistZoneCordoned
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 mt-0.5 ${selectedEvent.checklistZoneCordoned ? 'text-emerald-600' : 'text-gray-400'}`} />
                    <div>
                      <p className="text-xs font-bold">2. 10m Perimeter Warning Cordon Tape</p>
                      <p className="text-[11px] text-gray-600">Prohibit public, patient & unauthorized clinical entry</p>
                    </div>
                  </div>

                  {/* Step 3: Baffle Installed */}
                  <div
                    onClick={() => handleToggleChecklist('checklistBaffleInstalled', selectedEvent.checklistBaffleInstalled)}
                    className={`p-3 rounded-lg border cursor-pointer transition flex items-start gap-3 ${
                      selectedEvent.checklistBaffleInstalled
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 mt-0.5 ${selectedEvent.checklistBaffleInstalled ? 'text-emerald-600' : 'text-gray-400'}`} />
                    <div>
                      <p className="text-xs font-bold">3. Temporary Lead Shield Baffle Deployed</p>
                      <p className="text-[11px] text-gray-600">3.0mm Pb mobile barrier or collimator lead lock</p>
                    </div>
                  </div>

                  {/* Step 4: Survey Conducted */}
                  <div
                    onClick={() => handleToggleChecklist('checklistSurveyConducted', selectedEvent.checklistSurveyConducted)}
                    className={`p-3 rounded-lg border cursor-pointer transition flex items-start gap-3 ${
                      selectedEvent.checklistSurveyConducted
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 mt-0.5 ${selectedEvent.checklistSurveyConducted ? 'text-emerald-600' : 'text-gray-400'}`} />
                    <div>
                      <p className="text-xs font-bold">4. Ion Chamber Radiation Survey Cleared</p>
                      <p className="text-[11px] text-gray-600">Verify boundary dose rate &lt; 1.0 µSv/h</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Time-Stamped Action Audit Log */}
              <div>
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-gray-600" />
                  Time-Stamped Incident Action Log
                </h3>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2 max-h-48 overflow-y-auto">
                  {selectedEvent.actionLogs?.map((log, idx) => (
                    <div key={idx} className="text-xs flex items-start gap-2 border-b border-gray-200/60 pb-1.5 last:border-none">
                      <span className="font-mono font-bold text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-200 text-[10px]">
                        {log.timestamp}
                      </span>
                      <div className="flex-1">
                        <span className="text-gray-800 font-medium">{log.action}</span>
                        <span className="text-gray-400 text-[10px] ml-2">— {log.actor}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add new log entry */}
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newActionLog}
                    onChange={e => setNewActionLog(e.target.value)}
                    placeholder="Log immediate on-site physicist action or containment finding..."
                    className="flex-1 text-xs border border-gray-300 rounded-lg px-3 py-2 focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none"
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddActionLog();
                    }}
                  />
                  <button
                    onClick={handleAddActionLog}
                    className="px-3 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-lg flex items-center gap-1 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Log
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400 text-xs">
              Select an incident from the registry to view containment operations.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Log New Emergency Incident */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h3 className="font-bold text-gray-900 text-base">Log Radiological Emergency</h3>
              </div>
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Hospital / Medical Center *</label>
                <input
                  type="text"
                  required
                  value={newHospital}
                  onChange={e => setNewHospital(e.target.value)}
                  placeholder="e.g. Apollo Speciality Hospitals, Madurai"
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">City</label>
                  <select
                    value={newCity}
                    onChange={e => setNewCity(e.target.value)}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none"
                  >
                    <option value="Madurai">Madurai</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Coimbatore">Coimbatore</option>
                    <option value="Trichy">Trichy</option>
                    <option value="Kochi">Kochi</option>
                    <option value="Bengaluru">Bengaluru</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Severity Code *</label>
                  <select
                    value={newCode}
                    onChange={e => setNewCode(e.target.value as any)}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none font-bold text-red-700"
                  >
                    <option value="CODE_RED">CODE RED (Active Radiation Breach)</option>
                    <option value="CODE_ORANGE">CODE ORANGE (High-Voltage Fire / Arc)</option>
                    <option value="CODE_YELLOW">CODE YELLOW (Shielding Wall Breach)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Modality</label>
                  <select
                    value={newModality}
                    onChange={e => setNewModality(e.target.value as any)}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none"
                  >
                    <option value="FIXED_XRAY">Fixed Diagnostic X-Ray</option>
                    <option value="C_ARM">Mobile C-Arm</option>
                    <option value="CATH_LAB">Interventional Cath Lab</option>
                    <option value="CT_SCANNER">Computed Tomography (CT)</option>
                    <option value="MAMMOGRAPHY">Mammography</option>
                    <option value="NUCLEAR_PET_CT">PET-CT / Nuclear Medicine</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Equipment Model</label>
                  <input
                    type="text"
                    value={newEquipment}
                    onChange={e => setNewEquipment(e.target.value)}
                    placeholder="e.g. Siemens Multix Select DR"
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Estimated Dose Rate / Physical Finding</label>
                <input
                  type="text"
                  value={newDoseRate}
                  onChange={e => setNewDoseRate(e.target.value)}
                  placeholder="e.g. 15.2 mGy/h at patient couch / Smell of ozone"
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Affected Room / Zone</label>
                <input
                  type="text"
                  value={newZone}
                  onChange={e => setNewZone(e.target.value)}
                  placeholder="e.g. Cath Lab 2 & Pre-Op Holding Area"
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Incident Description *</label>
                <textarea
                  required
                  rows={3}
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Describe failure sequence, beam status, staff present, and immediate actions taken..."
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 outline-none focus:border-red-500"
                />
              </div>

              <div className="pt-3 border-t border-gray-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-lg shadow-md transition"
                >
                  Confirm & Dispatch Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Official AERB SITREP (Situation Report) Document View */}
      {isSitrepModalOpen && selectedEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-red-600" />
                <h3 className="font-bold text-gray-900 text-sm">AERB Form MED-4 Situation Report (SITREP)</h3>
              </div>
              <button
                onClick={() => setIsSitrepModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {/* Official Report Document */}
            <div className="mt-4 p-6 border-2 border-gray-800 rounded-lg font-serif text-gray-900 bg-amber-50/20 text-xs space-y-4">
              <div className="text-center border-b border-gray-300 pb-3">
                <p className="font-sans font-bold text-[10px] tracking-widest uppercase text-gray-600">
                  Government of India • Atomic Energy Regulatory Board (AERB)
                </p>
                <h4 className="font-sans font-extrabold text-sm text-gray-900 mt-1">
                  RADIOLOGICAL UNUSUAL OCCURRENCE SITUATION REPORT (SITREP)
                </h4>
                <p className="font-sans text-[10px] text-gray-500">
                  Issued under Atomic Energy (Radiation Protection) Rules 2004, Rule 18 & AERB/SC/MED-2
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-[11px] font-sans">
                <div>
                  <p className="text-gray-500 text-[10px]">SITREP REFERENCE NUMBER</p>
                  <p className="font-bold font-mono text-gray-900">{selectedEvent.aerbSitrepRef}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px]">INCIDENT DATE & TIME</p>
                  <p className="font-bold">{selectedEvent.reportedAt} IST</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px]">INSTITUTION & CITY</p>
                  <p className="font-bold">{selectedEvent.hospitalName}, {selectedEvent.city}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px]">EQUIPMENT MODALITY & MODEL</p>
                  <p className="font-bold">{selectedEvent.equipmentModel} ({selectedEvent.modality})</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px]">SEVERITY CLASSIFICATION</p>
                  <p className="font-bold text-red-700">{selectedEvent.emergencyCode}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px]">MEASURED RADIATION LEVEL</p>
                  <p className="font-bold text-red-700">{selectedEvent.radiationBreachDoseRate}</p>
                </div>
              </div>

              <div className="font-sans border-t border-gray-200 pt-3">
                <p className="text-gray-500 text-[10px] uppercase font-bold">Nature of Incident & Equipment Failure</p>
                <p className="mt-1 leading-relaxed text-gray-800">{selectedEvent.incidentDescription}</p>
              </div>

              <div className="font-sans border-t border-gray-200 pt-3">
                <p className="text-gray-500 text-[10px] uppercase font-bold">Physical Containment Verification</p>
                <ul className="mt-1 space-y-1 text-[11px]">
                  <li>• Primary Mains Isolation (EPO): {selectedEvent.checklistMainsTripped ? 'VERIFIED COMPLETED' : 'PENDING'}</li>
                  <li>• 10-Meter Radiation Perimeter Cordon: {selectedEvent.checklistZoneCordoned ? 'VERIFIED COMPLETED' : 'PENDING'}</li>
                  <li>• Auxiliary 3.0mm Lead Shield Baffle: {selectedEvent.checklistBaffleInstalled ? 'DEPLOYED' : 'NOT REQUIRED / PENDING'}</li>
                  <li>• Boundary Dose Survey (&lt; 1.0 µSv/h): {selectedEvent.checklistSurveyConducted ? 'CONFIRMED PASS' : 'PENDING'}</li>
                </ul>
              </div>

              <div className="font-sans border-t border-gray-300 pt-4 flex justify-between items-end text-[11px]">
                <div>
                  <p className="text-gray-500 text-[10px]">REPORTING TECHNICAL AGENCY</p>
                  <p className="font-bold">Advanced QA Services (OPC) Private Limited</p>
                  <p className="text-[10px] text-gray-500">AERB Recognized Diagnostic Radiology QA Bureau</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{selectedEvent.leadPhysicist}</p>
                  <p className="text-[10px] text-gray-500">Lead Medical Physicist & RSO Level-III</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-lg transition"
              >
                Print Official SITREP Copy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
