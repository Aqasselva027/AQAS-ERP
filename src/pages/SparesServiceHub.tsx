import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { SparePart, ServiceTicket } from '../types';
import { 
  Wrench, 
  Package, 
  Search, 
  Plus, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  User, 
  Building2, 
  RefreshCw, 
  X, 
  Radio, 
  Send,
  IndianRupee,
  ShieldAlert
} from 'lucide-react';

export const SparesServiceHub: React.FC = () => {
  const { token, permissions, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'tickets' | 'spares'>('tickets');

  // Service Tickets state
  const [tickets, setTickets] = useState<ServiceTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [ticketSearch, setTicketSearch] = useState('');
  const [selectedTicketPriority, setSelectedTicketPriority] = useState('');
  const [selectedTicketStatus, setSelectedTicketStatus] = useState('');

  // Spares state
  const [spares, setSpares] = useState<SparePart[]>([]);
  const [loadingSpares, setLoadingSpares] = useState(true);
  const [sparesSearch, setSparesSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modals
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [isNewSpareModalOpen, setIsNewSpareModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(null);
  const [isUpdateTicketModalOpen, setIsUpdateTicketModalOpen] = useState(false);

  // Forms
  const [newTicketData, setNewTicketData] = useState({
    instituteName: '',
    city: '',
    equipmentModel: '',
    issueDescription: '',
    priority: 'NORMAL' as any,
    assignedEngineer: 'Sudhakar'
  });

  const [newSpareData, setNewSpareData] = useState({
    name: '',
    category: 'X-Ray Tube' as any,
    unitPrice: 5000,
    stockQuantity: 5,
    minStockLevel: 2,
    location: 'Warehouse Shelf A-1',
    compatibleOEMs: 'ALLENGERS, SIEMENS'
  });

  const [updateTicketData, setUpdateTicketData] = useState({
    status: 'OPEN' as any,
    assignedEngineer: '',
    charges: 0
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchTickets = async () => {
    if (!token) return;
    setLoadingTickets(true);
    try {
      const res = await fetch('/api/service-tickets', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTickets(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingTickets(false);
    }
  };

  const fetchSpares = async () => {
    if (!token) return;
    setLoadingSpares(true);
    try {
      const res = await fetch('/api/spares', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSpares(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingSpares(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    fetchSpares();
  }, [token]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/service-tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newTicketData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Technical service ticket raised successfully!' });
        fetchTickets();
        setIsNewTicketModalOpen(false);
        setNewTicketData({
          instituteName: '',
          city: '',
          equipmentModel: '',
          issueDescription: '',
          priority: 'NORMAL',
          assignedEngineer: 'Sudhakar'
        });
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to create ticket' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleCreateSpare = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...newSpareData,
        compatibleOEMs: newSpareData.compatibleOEMs.split(',').map(s => s.trim())
      };
      const res = await fetch('/api/spares', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'New spare part registered in inventory!' });
        fetchSpares();
        setIsNewSpareModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to add spare' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleOpenUpdateTicket = (ticket: ServiceTicket) => {
    setSelectedTicket(ticket);
    setUpdateTicketData({
      status: ticket.status,
      assignedEngineer: ticket.assignedEngineer,
      charges: ticket.charges || 0
    });
    setIsUpdateTicketModalOpen(true);
  };

  const handleUpdateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/service-tickets/${selectedTicket.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updateTicketData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: `Ticket ${selectedTicket.ticketNo} updated!` });
        fetchTickets();
        setIsUpdateTicketModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to update ticket' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredTickets = tickets.filter(t => {
    if (ticketSearch) {
      const q = ticketSearch.toLowerCase();
      const match = t.ticketNo.toLowerCase().includes(q) ||
                    t.instituteName.toLowerCase().includes(q) ||
                    t.equipmentModel.toLowerCase().includes(q) ||
                    t.assignedEngineer.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (selectedTicketPriority && t.priority !== selectedTicketPriority) return false;
    if (selectedTicketStatus && t.status !== selectedTicketStatus) return false;
    return true;
  });

  const filteredSpares = spares.filter(s => {
    if (sparesSearch) {
      const q = sparesSearch.toLowerCase();
      const match = s.name.toLowerCase().includes(q) ||
                    s.partCode.toLowerCase().includes(q) ||
                    s.category.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (selectedCategory && s.category !== selectedCategory) return false;
    return true;
  });

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'CRITICAL': return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'HIGH': return 'bg-amber-100 text-amber-800 border-amber-300';
      default: return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'RESOLVED': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'PARTS_AWAITED': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'ASSIGNED': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  return (
    <div id="spares-service-hub-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-slate-900 via-teal-950 to-indigo-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-teal-800 text-teal-200 text-xs font-semibold border border-teal-700">
                TECHNICAL SERVICE & SPARE SUPPORT
              </span>
              <span className="text-xs text-teal-300">South India Diagnostic Radiology Fleet</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Radiology Equipment Service & Spares Hub</h1>
            <p className="text-xs text-teal-200 mt-1 max-w-2xl">
              Breakdown ticketing, rapid engineer dispatch, OEM spare parts stock (tubes, HT cables, collimator assemblies, lead aprons), and service billing.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { fetchTickets(); fetchSpares(); }}
              className="p-2 text-teal-200 hover:text-white hover:bg-teal-700/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Service Data"
            >
              <RefreshCw className={`w-4 h-4 ${loadingTickets || loadingSpares ? 'animate-spin' : ''}`} />
            </button>

            {activeTab === 'tickets' ? (
              <button
                id="btn-raise-service-ticket"
                onClick={() => setIsNewTicketModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-400 text-teal-950 hover:bg-teal-300 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Log Breakdown Ticket</span>
              </button>
            ) : (
              (user?.role === 'DEVELOPER' || user?.role === 'ADMIN') && (
                <button
                  id="btn-add-spare-part"
                  onClick={() => setIsNewSpareModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-400 text-teal-950 hover:bg-teal-300 font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Spare Catalog Item</span>
                </button>
              )
            )}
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

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
        <button
          onClick={() => setActiveTab('tickets')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'tickets' ? 'bg-teal-700 text-white shadow-xs' : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>Breakdown & Service Tickets ({tickets.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('spares')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'spares' ? 'bg-teal-700 text-white shadow-xs' : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Radiology Spares Inventory ({spares.length})</span>
        </button>
      </div>

      {/* Tab Content 1: Service Tickets */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={ticketSearch}
                onChange={(e) => setTicketSearch(e.target.value)}
                placeholder="Search ticket #, hospital, equipment, or engineer..."
                className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={selectedTicketPriority}
                onChange={(e) => setSelectedTicketPriority(e.target.value)}
                className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800"
              >
                <option value="">All Priorities</option>
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="NORMAL">NORMAL</option>
              </select>

              <select
                value={selectedTicketStatus}
                onChange={(e) => setSelectedTicketStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800"
              >
                <option value="">All Statuses</option>
                <option value="OPEN">OPEN</option>
                <option value="ASSIGNED">ASSIGNED</option>
                <option value="PARTS_AWAITED">PARTS AWAITED</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>
          </div>

          {loadingTickets ? (
            <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-teal-700 mb-2" />
              <p className="text-xs font-semibold">Loading service tickets...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
              <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-gray-800">No open breakdown tickets in this view</p>
              <p className="text-xs text-gray-500 mt-1">All registered issues have been serviced.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTickets.map((tk) => (
                <div
                  key={tk.id}
                  className="bg-white rounded-xl border border-gray-200 hover:border-teal-400 hover:shadow-xs transition-all p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                        {tk.ticketNo}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getPriorityBadge(tk.priority)}`}>
                        {tk.priority}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusBadge(tk.status)}`}>
                        {tk.status}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-gray-900">
                      {tk.instituteName} <span className="text-xs font-normal text-gray-500">({tk.city})</span>
                    </h3>

                    <p className="text-xs text-teal-800 font-semibold flex items-center gap-1">
                      <Radio className="w-3.5 h-3.5" />
                      <span>{tk.equipmentModel}</span>
                    </p>

                    <p className="text-xs text-gray-600">
                      <span className="font-medium text-gray-700">Issue:</span> {tk.issueDescription}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap pt-1">
                      <span className="flex items-center gap-1 font-semibold text-gray-700">
                        <User className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Engineer: {tk.assignedEngineer}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>Created: {tk.createdDate}</span>
                      </span>
                      {tk.charges && tk.charges > 0 && (
                        <span className="font-semibold text-emerald-700">
                          Charges: ₹{tk.charges.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      onClick={() => handleOpenUpdateTicket(tk)}
                      className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-lg text-xs font-bold border border-teal-200 cursor-pointer"
                    >
                      Update / Resolve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content 2: Spares Inventory */}
      {activeTab === 'spares' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={sparesSearch}
                onChange={(e) => setSparesSearch(e.target.value)}
                placeholder="Search spare part, catalog code, or category..."
                className="w-full pl-9 pr-4 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
              />
            </div>

            <div className="text-xs">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800"
              >
                <option value="">All Categories</option>
                <option value="X-Ray Tube">X-Ray Tube</option>
                <option value="HT Cable">HT Cable</option>
                <option value="Collimator Lamp">Collimator Lamp</option>
                <option value="Hand Switch">Hand Switch</option>
                <option value="Timer / PCB">Timer / PCB</option>
                <option value="Lead Shielding">Lead Shielding</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSpares.map((sp) => {
              const isLowStock = sp.stockQuantity <= sp.minStockLevel;
              return (
                <div
                  key={sp.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 hover:border-teal-400 transition-all flex flex-col justify-between shadow-2xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                        {sp.partCode}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isLowStock ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {isLowStock ? 'LOW STOCK' : 'IN STOCK'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-gray-900 leading-snug">{sp.name}</h4>
                    
                    <div className="text-xs text-gray-500">
                      <span className="font-semibold text-gray-700">Category:</span> {sp.category}
                    </div>

                    <div className="text-[11px] text-gray-500">
                      <span className="font-semibold text-gray-600">OEM:</span> {sp.compatibleOEMs.join(', ')}
                    </div>

                    <div className="text-[11px] text-gray-400">
                      📍 {sp.location}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <div>
                      <div className="text-[10px] text-gray-400">Unit Price</div>
                      <div className="text-base font-extrabold text-emerald-700">₹{sp.unitPrice.toLocaleString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-gray-400">Stock Qty</div>
                      <div className="text-sm font-bold text-gray-900">{sp.stockQuantity} Units</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* New Breakdown Ticket Modal */}
      {isNewTicketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Log Equipment Breakdown Ticket</h3>
              <button onClick={() => setIsNewTicketModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Hospital / Center *</label>
                <input
                  type="text"
                  required
                  value={newTicketData.instituteName}
                  onChange={(e) => setNewTicketData({ ...newTicketData, instituteName: e.target.value })}
                  placeholder="e.g. Shifa Multi Speciality Hospital"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={newTicketData.city}
                    onChange={(e) => setNewTicketData({ ...newTicketData, city: e.target.value })}
                    placeholder="e.g. Tirunelveli"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Equipment Model *</label>
                  <input
                    type="text"
                    required
                    value={newTicketData.equipmentModel}
                    onChange={(e) => setNewTicketData({ ...newTicketData, equipmentModel: e.target.value })}
                    placeholder="e.g. Allengers Rolliflex C-Arm"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Severity / Priority</label>
                  <select
                    value={newTicketData.priority}
                    onChange={(e) => setNewTicketData({ ...newTicketData, priority: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="CRITICAL">CRITICAL (Equipment down)</option>
                    <option value="HIGH">HIGH (Partial breakdown)</option>
                    <option value="NORMAL">NORMAL (Service maintenance)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Assign Engineer</label>
                  <select
                    value={newTicketData.assignedEngineer}
                    onChange={(e) => setNewTicketData({ ...newTicketData, assignedEngineer: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="Sudhakar">Sudhakar (North Hub)</option>
                    <option value="Agilan">Agilan (South Hub)</option>
                    <option value="Gokul">Gokul (Middle Hub)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Fault Description *</label>
                <textarea
                  rows={3}
                  required
                  value={newTicketData.issueDescription}
                  onChange={(e) => setNewTicketData({ ...newTicketData, issueDescription: e.target.value })}
                  placeholder="e.g. High voltage arcing sound when taking exposure above 80kV..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsNewTicketModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Dispatching...' : 'Dispatch Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Ticket Modal */}
      {isUpdateTicketModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Update Service Ticket</h3>
                <p className="text-xs text-gray-500">{selectedTicket.ticketNo} - {selectedTicket.instituteName}</p>
              </div>
              <button onClick={() => setIsUpdateTicketModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateTicket} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Status</label>
                <select
                  value={updateTicketData.status}
                  onChange={(e) => setUpdateTicketData({ ...updateTicketData, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white font-semibold"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="PARTS_AWAITED">PARTS AWAITED</option>
                  <option value="RESOLVED">RESOLVED (Repaired & Certified)</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Assigned Field Engineer</label>
                <select
                  value={updateTicketData.assignedEngineer}
                  onChange={(e) => setUpdateTicketData({ ...updateTicketData, assignedEngineer: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="Sudhakar">Sudhakar</option>
                  <option value="Agilan">Agilan</option>
                  <option value="Gokul">Gokul</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Service & Spare Charges (₹ INR)</label>
                <input
                  type="number"
                  value={updateTicketData.charges}
                  onChange={(e) => setUpdateTicketData({ ...updateTicketData, charges: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsUpdateTicketModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Spare Part Modal */}
      {isNewSpareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Add Spare Part to Catalog</h3>
              <button onClick={() => setIsNewSpareModalOpen(false)} className="p-1 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSpare} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Part Name *</label>
                <input
                  type="text"
                  required
                  value={newSpareData.name}
                  onChange={(e) => setNewSpareData({ ...newSpareData, name: e.target.value })}
                  placeholder="e.g. 24V 150W Collimator Lamp"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={newSpareData.category}
                    onChange={(e) => setNewSpareData({ ...newSpareData, category: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="X-Ray Tube">X-Ray Tube</option>
                    <option value="HT Cable">HT Cable</option>
                    <option value="Collimator Lamp">Collimator Lamp</option>
                    <option value="Hand Switch">Hand Switch</option>
                    <option value="Timer / PCB">Timer / PCB</option>
                    <option value="Lead Shielding">Lead Shielding</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Unit Price (₹)</label>
                  <input
                    type="number"
                    value={newSpareData.unitPrice}
                    onChange={(e) => setNewSpareData({ ...newSpareData, unitPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    value={newSpareData.stockQuantity}
                    onChange={(e) => setNewSpareData({ ...newSpareData, stockQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Min Alert Level</label>
                  <input
                    type="number"
                    value={newSpareData.minStockLevel}
                    onChange={(e) => setNewSpareData({ ...newSpareData, minStockLevel: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Compatible Manufacturers</label>
                <input
                  type="text"
                  value={newSpareData.compatibleOEMs}
                  onChange={(e) => setNewSpareData({ ...newSpareData, compatibleOEMs: e.target.value })}
                  placeholder="e.g. ALLENGERS, SIEMENS, PHILIPS"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Warehouse Location</label>
                <input
                  type="text"
                  value={newSpareData.location}
                  onChange={(e) => setNewSpareData({ ...newSpareData, location: e.target.value })}
                  placeholder="e.g. Warehouse Bin C-12"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsNewSpareModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Saving...' : 'Add to Inventory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
