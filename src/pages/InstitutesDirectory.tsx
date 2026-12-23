import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CardGridSkeleton } from '../components/skeletons';
import { Institute, Equipment, TaskItem } from '../types';
import { 
  Building2, 
  Search, 
  Filter, 
  MapPin, 
  Phone, 
  Mail, 
  Key, 
  Radio, 
  Plus, 
  ExternalLink, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  AlertCircle, 
  ChevronRight, 
  Edit3, 
  Trash2, 
  X,
  FileText,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

export const InstitutesDirectory: React.FC = () => {
  const { token, permissions, user } = useAuth();
  
  // List state
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [regions, setRegions] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  // Institute Detail Drawer
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [instituteEquipment, setInstituteEquipment] = useState<Equipment[]>([]);
  const [instituteTasks, setInstituteTasks] = useState<TaskItem[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    hospitalName: '',
    region: 'TVL',
    district: '',
    cityTown: '',
    address1: '',
    pincode: '',
    hospitalContactNo: '',
    drContact: '',
    technicianContact: '',
    instEmailId: '',
    username: '',
    password: '',
    rsoUserName: '',
    rsoPassword: '',
    rsoRegNo: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchInstitutes = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const query = new URLSearchParams();
      query.set('page', String(page));
      query.set('limit', '20');
      if (search) query.set('search', search);
      if (selectedRegion) query.set('region', selectedRegion);
      if (selectedDistrict) query.set('district', selectedDistrict);

      const res = await fetch(`/api/institutes?${query.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setInstitutes(data.institutes || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.regions) setRegions(data.regions);
        if (data.districts) setDistricts(data.districts);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutes();
  }, [page, selectedRegion, selectedDistrict, token]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchInstitutes();
  };

  const handleOpenDetails = async (inst: Institute) => {
    setSelectedInstitute(inst);
    setShowPassword(false);
    setLoadingDetails(true);
    try {
      const res = await fetch(`/api/institutes/${inst.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedInstitute(data.institute);
        setInstituteEquipment(data.equipment || []);
        setInstituteTasks(data.tasks || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCopy = (text: string, field: string) => {
    if (!text || text.includes('••')) return;
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setFormData({
      hospitalName: '',
      region: 'MDU',
      district: 'Madurai',
      cityTown: 'Madurai',
      address1: '',
      pincode: '',
      hospitalContactNo: '',
      drContact: '',
      technicianContact: '',
      instEmailId: '',
      username: '',
      password: '',
      rsoUserName: '',
      rsoPassword: '',
      rsoRegNo: '',
    });
    setErrorMsg('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (inst: Institute) => {
    setIsEditing(true);
    setFormData({
      hospitalName: inst.hospitalName,
      region: inst.region,
      district: inst.district || '',
      cityTown: inst.cityTown || '',
      address1: inst.address1 || '',
      pincode: String(inst.pincode || ''),
      hospitalContactNo: inst.hospitalContactNo || '',
      drContact: inst.drContact || '',
      technicianContact: inst.technicianContact || '',
      instEmailId: inst.instEmailId || '',
      username: inst.username || '',
      password: inst.password?.includes('••') ? '' : (inst.password || ''),
      rsoUserName: inst.rsoUserName || '',
      rsoPassword: inst.rsoPassword?.includes('••') ? '' : (inst.rsoPassword || ''),
      rsoRegNo: inst.rsoRegNo || '',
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
      const url = isEditing && selectedInstitute 
        ? `/api/institutes/${selectedInstitute.id}` 
        : '/api/institutes';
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
        setErrorMsg(data.error || 'Failed to save institute');
      } else {
        setSuccessMsg(isEditing ? 'Institute updated successfully!' : 'New institute registered successfully!');
        fetchInstitutes();
        if (isEditing && data.institute) {
          setSelectedInstitute(data.institute);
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

  return (
    <div id="institutes-directory-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header */}
      <div className="bg-linear-to-r from-teal-900 via-teal-800 to-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-teal-800 text-teal-200 text-xs font-semibold border border-teal-700">
                MASTER REGISTRY
              </span>
              <span className="text-xs text-teal-300">Total: {total.toLocaleString()} Hospitals & Centers</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Hospitals & Diagnostic Centers Directory</h1>
            <p className="text-xs text-teal-200 mt-1 max-w-2xl">
              South India radiology centers master data: eLORA portal credentials, technical contacts, installed radiation equipment, and regulatory safety status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchInstitutes}
              className="p-2 text-teal-200 hover:text-white hover:bg-teal-700/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Directory"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {permissions?.institutes?.create && (
              <button
                id="btn-add-new-institute"
                onClick={handleOpenCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-teal-950 hover:bg-teal-50 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Onboard Center</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters & Search Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by hospital name, AQAS ID, city, or district..."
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
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Region:</span>
          </div>
          <select
            value={selectedRegion}
            onChange={(e) => {
              setSelectedRegion(e.target.value);
              setPage(1);
            }}
            className="text-xs border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800 focus:ring-1 focus:ring-teal-600 focus:outline-none"
          >
            <option value="">All Regions ({regions.length})</option>
            {regions.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) => {
              setSelectedDistrict(e.target.value);
              setPage(1);
            }}
            className="text-xs border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800 focus:ring-1 focus:ring-teal-600 focus:outline-none max-w-[150px] truncate"
          >
            <option value="">All Districts</option>
            {districts.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Grid / List */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : institutes.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No diagnostic centers found</p>
          <p className="text-xs text-gray-500 mt-1">Try broadening your search query or reset region filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {institutes.map((inst) => (
            <div
              key={inst.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-teal-400 hover:shadow-md transition-all p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {inst.region} #{inst.code || '—'}
                      </span>
                      <span className="font-mono text-[10px] text-teal-800 font-semibold bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100 truncate max-w-[160px]">
                        {inst.aqasId}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-gray-900 mt-2 line-clamp-2" title={inst.hospitalName}>
                      {inst.hospitalName}
                    </h3>
                  </div>

                  <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
                    {inst.equipmentCount || 0} Eqp
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span className="truncate">{inst.cityTown || inst.district}, {inst.district}</span>
                  </div>

                  {inst.hospitalContactNo && (
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">{inst.hospitalContactNo}</span>
                    </div>
                  )}

                  {inst.drContact && (
                    <div className="text-[11px] text-gray-500 truncate pl-5">
                      <span className="font-medium text-gray-700">Contact:</span> {inst.drContact}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <div className="text-[11px] font-mono text-gray-500">
                  eLORA: <span className="font-semibold text-gray-800">{inst.username || 'Unregistered'}</span>
                </div>

                <button
                  id={`btn-view-inst-${inst.id}`}
                  onClick={() => handleOpenDetails(inst)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-800 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Profile</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-600">
        <div>
          Showing page <span className="font-bold">{page}</span> of <span className="font-bold">{totalPages}</span> ({total.toLocaleString()} total centers)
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

      {/* Institute Detail Drawer Modal */}
      {selectedInstitute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            
            {/* Drawer Header */}
            <div className="sticky top-0 bg-teal-900 text-white p-5 rounded-t-2xl flex items-start justify-between z-10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-teal-800 text-teal-200 text-[10px] font-bold font-mono">
                    {selectedInstitute.region} • ID: {selectedInstitute.aqasId}
                  </span>
                  {selectedInstitute.dateOfSafetyStatus && (
                    <span className="text-[11px] text-teal-300">
                      Safety Certified: {selectedInstitute.dateOfSafetyStatus}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold">{selectedInstitute.hospitalName}</h2>
                <p className="text-xs text-teal-200 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{selectedInstitute.address1 || selectedInstitute.cityTown}, {selectedInstitute.district} - {selectedInstitute.pincode}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                {permissions?.institutes?.edit && (
                  <button
                    onClick={() => handleOpenEditModal(selectedInstitute)}
                    className="p-2 rounded-lg bg-teal-800 hover:bg-teal-700 text-white transition-colors cursor-pointer"
                    title="Edit Details"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setSelectedInstitute(null)}
                  className="p-2 rounded-lg bg-teal-800 hover:bg-teal-700 text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="p-6 space-y-6 text-xs text-gray-700">
              
              {/* eLORA Regulatory Credentials Box (Protected by RBAC) */}
              <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/70 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-teal-900 font-bold text-sm">
                    <Key className="w-4 h-4 text-teal-700" />
                    <span>AERB eLORA Portal Access Credentials</span>
                  </div>

                  {!permissions?.institutes?.viewSecrets && (
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold text-[10px] flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-amber-600" />
                      <span>Redacted (Requires 'viewSecrets' permission)</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-3 rounded-lg border border-teal-100 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-semibold text-gray-400">eLORA User ID</div>
                      <div className="font-mono font-bold text-gray-900 text-xs">{selectedInstitute.username || 'Not Provided'}</div>
                    </div>
                    {selectedInstitute.username && (
                      <button
                        onClick={() => handleCopy(selectedInstitute.username!, 'user')}
                        className="p-1.5 hover:bg-gray-100 rounded text-gray-500 cursor-pointer"
                        title="Copy Username"
                      >
                        {copiedField === 'user' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-teal-100 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-semibold text-gray-400">eLORA Password</div>
                      <div className="font-mono font-bold text-gray-900 text-xs">
                        {permissions?.institutes?.viewSecrets ? (
                          showPassword ? selectedInstitute.password || '—' : '••••••••'
                        ) : (
                          '••••••••'
                        )}
                      </div>
                    </div>
                    {permissions?.institutes?.viewSecrets && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="p-1.5 hover:bg-gray-100 rounded text-gray-500 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleCopy(selectedInstitute.password!, 'pass')}
                          className="p-1.5 hover:bg-gray-100 rounded text-gray-500 cursor-pointer"
                        >
                          {copiedField === 'pass' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {(selectedInstitute.rsoUserName || selectedInstitute.rsoRegNo) && (
                  <div className="mt-3 pt-3 border-t border-teal-200/60 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                    <div>
                      <span className="text-gray-500">RSO User:</span> <strong>{selectedInstitute.rsoUserName || '—'}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500">RSO Reg No:</span> <strong>{selectedInstitute.rsoRegNo || '—'}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Approval Date:</span> <strong>{selectedInstitute.rsoApprovalDate || '—'}</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Hospital Contacts Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-gray-200 space-y-3">
                <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider">Hospital Contact Directory</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                    <div>
                      <div className="text-[10px] text-gray-400">Hospital Phone</div>
                      <div className="font-semibold text-gray-800">{selectedInstitute.hospitalContactNo || 'Not recorded'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-teal-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-gray-400">Doctor / Radiologist</div>
                      <div className="font-semibold text-gray-800">{selectedInstitute.drContact || 'Not recorded'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-gray-400">Technician / Sister</div>
                      <div className="font-semibold text-gray-800">{selectedInstitute.technicianContact || 'Not recorded'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-gray-400">Official Email</div>
                      <div className="font-semibold text-gray-800 truncate max-w-[200px]" title={selectedInstitute.instEmailId}>
                        {selectedInstitute.instEmailId || 'Not recorded'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Installed Radiation Equipment */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-teal-700" />
                    <span>Registered Medical Radiation Equipment ({instituteEquipment.length})</span>
                  </h3>
                </div>

                {instituteEquipment.length === 0 ? (
                  <p className="text-gray-400 italic p-3 bg-gray-50 rounded-lg">No equipment currently registered under this hospital code.</p>
                ) : (
                  <div className="space-y-2">
                    {instituteEquipment.map((eq) => (
                      <div key={eq.id} className="p-3 bg-white border border-gray-200 rounded-lg flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-bold text-teal-700">{eq.equipmentId}</span>
                            <span className="font-bold text-gray-900">{eq.equipmentType}</span>
                            <span className="text-gray-500">({eq.equipmentMake} - {eq.equipmentModel})</span>
                          </div>
                          <div className="text-[11px] text-gray-400 mt-0.5">
                            Status: <span className="font-semibold text-emerald-700">{eq.equipmentStatus}</span> • 
                            License: {eq.equipmentLicenseDate || 'Active'}
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                            QA-2026: {eq.qa2026 || 'Due'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Tasks */}
              {instituteTasks.length > 0 && (
                <div>
                  <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-700" />
                    <span>Operational QA Tasks & Services ({instituteTasks.length})</span>
                  </h3>
                  <div className="space-y-1.5">
                    {instituteTasks.slice(0, 3).map((t) => (
                      <div key={t.id} className="p-2.5 bg-gray-50 rounded-lg flex items-center justify-between text-[11px]">
                        <div>
                          <span className="font-mono font-bold text-gray-600">{t.taskCode}</span>: {t.enquiries}
                          <div className="text-gray-400">Assignee: {t.taskAssignee} ({t.department})</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          t.taskStatus === 'WORK DONE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {t.taskStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Institute Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">
                {isEditing ? 'Edit Diagnostic Center' : 'Onboard New Diagnostic Center'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-gray-400 hover:text-gray-600"
              >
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

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">Hospital / Diagnostic Center Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.hospitalName}
                    onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                    placeholder="e.g. Apollo Speciality Hospital"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Operational Region *</label>
                  <select
                    value={formData.region}
                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-1 focus:ring-teal-600 focus:outline-none"
                  >
                    <option value="MDU">MDU - Madurai Corridor</option>
                    <option value="TVL">TVL - Tirunelveli & South</option>
                    <option value="CHI">CHI - Chennai Metro</option>
                    <option value="CBE">CBE - Coimbatore & West</option>
                    <option value="ERD">ERD - Erode Region</option>
                    <option value="KUM">KUM - Kumbakonam & Delta</option>
                    <option value="SLM">SLM - Salem Region</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">District *</label>
                  <input
                    type="text"
                    required
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="e.g. Madurai"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City / Town</label>
                  <input
                    type="text"
                    value={formData.cityTown}
                    onChange={(e) => setFormData({ ...formData, cityTown: e.target.value })}
                    placeholder="e.g. K.K. Nagar, Madurai"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Postal Pincode</label>
                  <input
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    placeholder="e.g. 625020"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <h4 className="font-bold text-gray-800 text-xs mb-2">Hospital Contacts</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 mb-1">Hospital Phone</label>
                    <input
                      type="text"
                      value={formData.hospitalContactNo}
                      onChange={(e) => setFormData({ ...formData, hospitalContactNo: e.target.value })}
                      placeholder="0452-2589001"
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 mb-1">Doctor Contact</label>
                    <input
                      type="text"
                      value={formData.drContact}
                      onChange={(e) => setFormData({ ...formData, drContact: e.target.value })}
                      placeholder="Dr. Senthil - 9842144550"
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 mb-1">Technician / Sister</label>
                    <input
                      type="text"
                      value={formData.technicianContact}
                      onChange={(e) => setFormData({ ...formData, technicianContact: e.target.value })}
                      placeholder="Murugan - 9443211090"
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 mb-1">Hospital Email</label>
                    <input
                      type="email"
                      value={formData.instEmailId}
                      onChange={(e) => setFormData({ ...formData, instEmailId: e.target.value })}
                      placeholder="hospital@gmail.com"
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <h4 className="font-bold text-gray-800 text-xs mb-2">AERB eLORA Credentials</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 mb-1">eLORA Username</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder="e.g. SR99240"
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 mb-1">eLORA Password</label>
                    <input
                      type="text"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder={isEditing ? 'Leave blank to keep current' : 'e.g. AQASaqas1$'}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg font-mono"
                    />
                  </div>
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
                  {submitting ? 'Saving...' : isEditing ? 'Update Institute' : 'Confirm Registration'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
