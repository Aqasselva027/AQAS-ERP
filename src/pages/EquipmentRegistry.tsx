import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { TableSkeleton } from '../components/skeletons';
import { Equipment } from '../types';
import { 
  Radio, 
  Search, 
  Filter, 
  Plus, 
  Building2, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ChevronRight, 
  Edit3, 
  Trash2, 
  X,
  Zap
} from 'lucide-react';

export const EquipmentRegistry: React.FC = () => {
  const { token, permissions } = useAuth();

  // List State
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedMake, setSelectedMake] = useState('');
  const [allTypes, setAllTypes] = useState<string[]>([]);
  const [allMakes, setAllMakes] = useState<string[]>([]);

  // Modals
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    hospitalName: '',
    aqasId: '',
    equipmentType: 'FIXED X-RAY',
    equipmentMake: 'SIEMENS',
    equipmentModel: '',
    equipmentStatus: 'LICENCED',
    equipmentLicenseDate: '',
    region: 'MDU',
  });

  const fetchEquipment = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const query = new URLSearchParams();
      query.set('page', String(page));
      query.set('limit', '25');
      if (search) query.set('search', search);
      if (selectedType) query.set('type', selectedType);
      if (selectedMake) query.set('make', selectedMake);

      const res = await fetch(`/api/equipment?${query.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEquipment(data.equipment || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.types) setAllTypes(data.types);
        if (data.makes) setAllMakes(data.makes);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [page, selectedType, selectedMake, token]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchEquipment();
  };

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setFormData({
      hospitalName: '',
      aqasId: '',
      equipmentType: 'FIXED X-RAY',
      equipmentMake: 'SIEMENS',
      equipmentModel: '',
      equipmentStatus: 'LICENCED',
      equipmentLicenseDate: new Date().toISOString().split('T')[0],
      region: 'MDU',
    });
    setErrorMsg('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (eq: Equipment) => {
    setIsEditing(true);
    setFormData({
      hospitalName: eq.hospitalName,
      aqasId: eq.aqasId,
      equipmentType: eq.equipmentType,
      equipmentMake: eq.equipmentMake,
      equipmentModel: eq.equipmentModel,
      equipmentStatus: eq.equipmentStatus,
      equipmentLicenseDate: eq.equipmentLicenseDate || '',
      region: eq.region,
    });
    setErrorMsg('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const url = isEditing && selectedEquipment
        ? `/api/equipment/${selectedEquipment.id}`
        : '/api/equipment';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to save equipment');
      } else {
        setSuccessMsg(isEditing ? 'Equipment updated successfully!' : 'Equipment registered successfully!');
        fetchEquipment();
        if (isEditing && data.equipment) {
          setSelectedEquipment(data.equipment);
        }
        setTimeout(() => {
          setIsModalOpen(false);
          setSuccessMsg('');
        }, 1200);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const getTypeBadgeColor = (type: string) => {
    const t = type.toUpperCase();
    if (t.includes('FIXED')) return 'bg-teal-50 text-teal-800 border-teal-200';
    if (t.includes('C-ARM')) return 'bg-blue-50 text-blue-800 border-blue-200';
    if (t.includes('CT')) return 'bg-purple-50 text-purple-800 border-purple-200';
    if (t.includes('MOBILE')) return 'bg-amber-50 text-amber-800 border-amber-200';
    if (t.includes('MAMMO')) return 'bg-rose-50 text-rose-800 border-rose-200';
    if (t.includes('DENTAL') || t.includes('OPG')) return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    return 'bg-slate-50 text-slate-800 border-slate-200';
  };

  return (
    <div id="equipment-registry-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-slate-900 via-teal-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-teal-800 text-teal-200 text-xs font-semibold border border-teal-700">
                AERB RADIATION REGISTRY
              </span>
              <span className="text-xs text-teal-300">Total: {total.toLocaleString()} Diagnostic Units</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Radiation Equipment & Compliance Registry</h1>
            <p className="text-xs text-teal-200 mt-1 max-w-2xl">
              South India medical radiological equipment master registry: Fixed X-Ray, C-Arm, CT, Mobile Units, Mammography & OPG safety compliance tracking.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchEquipment}
              className="p-2 text-teal-200 hover:text-white hover:bg-teal-700/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Equipment List"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {permissions?.equipment?.create && (
              <button
                id="btn-add-equipment"
                onClick={handleOpenCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-400 text-teal-950 hover:bg-teal-300 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Register Equipment</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs by Equipment Category */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
        {[
          { label: 'All Modalities', value: '' },
          { label: 'Fixed X-Ray', value: 'FIXED' },
          { label: 'C-Arm', value: 'C-ARM' },
          { label: 'CT Scanners', value: 'CT' },
          { label: 'Mobile Units', value: 'MOBILE' },
          { label: 'Mammography', value: 'MAMMO' },
          { label: 'Dental / OPG', value: 'DENTAL' },
          { label: 'Cath Lab', value: 'CATH' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setSelectedType(tab.value);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              selectedType === tab.value
                ? 'bg-teal-800 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search equipment ID, hospital name, make (Siemens, Allengers, GE), or model..."
            className="w-full pl-9 pr-20 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-teal-700 text-white rounded text-xs font-semibold hover:bg-teal-800 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Make:</span>
          </div>
          <select
            value={selectedMake}
            onChange={(e) => {
              setSelectedMake(e.target.value);
              setPage(1);
            }}
            className="text-xs border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800 focus:ring-1 focus:ring-teal-600 focus:outline-none max-w-[170px]"
          >
            <option value="">All Makes ({allMakes.length})</option>
            {allMakes.slice(0, 20).map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Equipment Table */}
      {loading ? (
        <TableSkeleton rows={8} columns={7} />
      ) : equipment.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <Radio className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No equipment found matching criteria</p>
          <p className="text-xs text-gray-500 mt-1">Try broadening your search term or select another make/type tab.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-700">
              <thead className="bg-gray-50 text-gray-600 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">Equipment ID</th>
                  <th className="px-4 py-3">Modality / Type</th>
                  <th className="px-4 py-3">Make & Model</th>
                  <th className="px-4 py-3">Installed Hospital & Region</th>
                  <th className="px-4 py-3">AERB Status</th>
                  <th className="px-4 py-3 text-center">QA 2026</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-sans">
                {equipment.map((eq) => (
                  <tr key={eq.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-teal-800 whitespace-nowrap">
                      {eq.equipmentId}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getTypeBadgeColor(eq.equipmentType)}`}>
                        {eq.equipmentType}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-bold text-gray-900">{eq.equipmentMake}</div>
                      <div className="text-[11px] text-gray-500">{eq.equipmentModel || 'Standard'}</div>
                    </td>
                    <td className="px-4 py-3 max-w-[280px]">
                      <div className="font-semibold text-gray-900 truncate" title={eq.hospitalName}>
                        {eq.hospitalName}
                      </div>
                      <div className="text-[11px] text-gray-400 flex items-center gap-1.5">
                        <span className="font-mono text-[10px] font-semibold text-slate-600 bg-slate-100 px-1 py-0.2 rounded">
                          {eq.region}
                        </span>
                        <span className="truncate">{eq.aqasId}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-semibold border border-emerald-200">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        <span>{eq.equipmentStatus || 'LICENCED'}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                        eq.qa2026?.includes('DONE') 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : eq.qa2026?.includes('SCHED') 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {eq.qa2026 || 'DUE'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedEquipment(eq)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-teal-800 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded transition-colors cursor-pointer"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-xs text-gray-600">
            <div>
              Showing page <span className="font-bold">{page}</span> of <span className="font-bold">{totalPages}</span> ({total.toLocaleString()} total units)
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1.5 rounded-lg border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 font-medium"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1.5 rounded-lg border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 font-medium"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Equipment Details Drawer / Modal */}
      {selectedEquipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-start justify-between pb-3 border-b border-gray-100">
              <div>
                <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                  {selectedEquipment.equipmentId}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mt-1">
                  {selectedEquipment.equipmentMake} {selectedEquipment.equipmentModel}
                </h3>
                <p className="text-xs text-gray-500 font-semibold">{selectedEquipment.equipmentType}</p>
              </div>

              <div className="flex items-center gap-1">
                {permissions?.equipment?.edit && (
                  <button
                    onClick={() => handleOpenEditModal(selectedEquipment)}
                    className="p-1.5 rounded text-gray-500 hover:text-gray-800 hover:bg-gray-100"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setSelectedEquipment(null)}
                  className="p-1.5 rounded text-gray-500 hover:text-gray-800 hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                <div className="text-[10px] font-bold text-gray-400 uppercase">Installed Facility</div>
                <div className="text-sm font-bold text-gray-900 mt-0.5">{selectedEquipment.hospitalName}</div>
                <div className="text-xs text-gray-500 font-mono mt-0.5">
                  AQAS Code: {selectedEquipment.aqasId} • Region: {selectedEquipment.region}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg border border-gray-200">
                  <div className="text-[10px] text-gray-400 font-semibold">Regulatory Status</div>
                  <div className="font-bold text-emerald-800 text-xs mt-0.5">{selectedEquipment.equipmentStatus}</div>
                </div>

                <div className="p-3 rounded-lg border border-gray-200">
                  <div className="text-[10px] text-gray-400 font-semibold">AERB License Date</div>
                  <div className="font-bold text-gray-900 text-xs mt-0.5">{selectedEquipment.equipmentLicenseDate || 'Active'}</div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">
                  Quality Assurance Track Record
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-2 rounded bg-teal-50 border border-teal-200">
                    <div className="text-[10px] text-teal-800 font-semibold">QA 2026</div>
                    <div className="font-bold text-xs text-teal-950 font-mono mt-0.5">{selectedEquipment.qa2026 || 'Due'}</div>
                  </div>

                  <div className="p-2 rounded bg-gray-50 border border-gray-200">
                    <div className="text-[10px] text-gray-500 font-semibold">QA 2025</div>
                    <div className="font-bold text-xs text-gray-800 font-mono mt-0.5">{selectedEquipment.qa2025 || '—'}</div>
                  </div>

                  <div className="p-2 rounded bg-gray-50 border border-gray-200">
                    <div className="text-[10px] text-gray-500 font-semibold">QA 2024</div>
                    <div className="font-bold text-xs text-gray-800 font-mono mt-0.5">{selectedEquipment.qa2024 || '—'}</div>
                  </div>

                  <div className="p-2 rounded bg-gray-50 border border-gray-200">
                    <div className="text-[10px] text-gray-500 font-semibold">Prior QA</div>
                    <div className="font-bold text-xs text-gray-800 font-mono mt-0.5">{selectedEquipment.qa2023OrBefore || '—'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedEquipment(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-semibold text-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Equipment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">
                {isEditing ? 'Update Medical Equipment' : 'Register New Medical Equipment'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-700">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Equipment Modality / Type *</label>
                <select
                  value={formData.equipmentType}
                  onChange={(e) => setFormData({ ...formData, equipmentType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="FIXED X-RAY">FIXED X-RAY</option>
                  <option value="C-ARM">C-ARM (SURGICAL)</option>
                  <option value="CT SCANNER">CT SCANNER</option>
                  <option value="MOBILE X-RAY">MOBILE X-RAY</option>
                  <option value="MAMMOGRAPHY">MAMMOGRAPHY</option>
                  <option value="DENTAL / OPG">DENTAL / OPG / CBCT</option>
                  <option value="CATH LAB">CATH LAB (ANGIOGRAPHY)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Manufacturer / Make *</label>
                  <input
                    type="text"
                    required
                    value={formData.equipmentMake}
                    onChange={(e) => setFormData({ ...formData, equipmentMake: e.target.value })}
                    placeholder="e.g. SIEMENS, ALLENGERS, GE"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Model Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.equipmentModel}
                    onChange={(e) => setFormData({ ...formData, equipmentModel: e.target.value })}
                    placeholder="e.g. Multix Select, HF 49"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Installed Hospital Name *</label>
                <input
                  type="text"
                  required
                  value={formData.hospitalName}
                  onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                  placeholder="e.g. Our Lady of Pillar Hospital"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Hospital AQAS ID</label>
                  <input
                    type="text"
                    value={formData.aqasId}
                    onChange={(e) => setFormData({ ...formData, aqasId: e.target.value })}
                    placeholder="e.g. OURLADY-TVL-1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Region</label>
                  <select
                    value={formData.region}
                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="MDU">MDU</option>
                    <option value="TVL">TVL</option>
                    <option value="CHI">CHI</option>
                    <option value="CBE">CBE</option>
                    <option value="ERD">ERD</option>
                    <option value="KUM">KUM</option>
                    <option value="SLM">SLM</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold shadow-xs transition-colors"
                >
                  {submitting ? 'Saving...' : isEditing ? 'Update Unit' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
