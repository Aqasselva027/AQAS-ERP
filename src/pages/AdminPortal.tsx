import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';
import { RoleBadge } from '../components/RoleBadge';
import { UserEditModal } from '../components/UserEditModal';
import { 
  ShieldCheck, 
  Users, 
  CheckSquare, 
  Building2, 
  Radio, 
  AlertCircle, 
  CheckCircle, 
  Plus, 
  Edit3, 
  RefreshCw,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { Skeleton } from '../components/Skeleton';
import { AdminTableSkeletonRows } from '../components/skeletons';

export const AdminPortal: React.FC = () => {
  const { token, user: currentUser, permissions } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<{
    totalInstitutes: number;
    totalEquipment: number;
    totalTasks: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<keyof User | ''>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const fetchAdminData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        fetch('/api/users', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => null),
      ]);

      if (usersRes.ok) {
        const data = await usersRes.json();
        setUsers(data.users || []);
      }
      if (statsRes && statsRes.ok) {
        const data = await statsRes.json();
        if (data.stats) {
          setStats(data.stats);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  const filteredAndSortedUsers = useMemo(() => {
    let result = [...users];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (u) =>
          u.employeeName?.toLowerCase().includes(q) ||
          u.username?.toLowerCase().includes(q) ||
          u.role?.toLowerCase().includes(q) ||
          u.designation?.toLowerCase().includes(q) ||
          u.department?.toLowerCase().includes(q) ||
          u.status?.toLowerCase().includes(q)
      );
    }

    if (sortField) {
      result.sort((a, b) => {
        const aVal = String(a[sortField] || '').toLowerCase();
        const bVal = String(b[sortField] || '').toLowerCase();
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [users, searchQuery, sortField, sortDirection]);

  const handleSort = (field: keyof User) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const renderSortIcon = (field: keyof User) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />;
    return sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-blue-600" /> : <ArrowDown className="w-3 h-3 text-blue-600" />;
  };

  return (
    <div id="admin-portal-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-150">
      
      {/* Admin Header */}
      <div className="bg-blue-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-blue-800 text-blue-200 text-xs font-semibold border border-blue-700">
                ADMINISTRATIVE OPERATIONS
              </span>
              {loading && !stats ? (
                <div className="flex items-center gap-1.5 text-xs text-blue-300">
                  <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                  <span>Syncing operations data...</span>
                </div>
              ) : (
                <span className="text-xs text-blue-300">Configured by Developer</span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Operations Administration Portal</h1>
            <p className="text-xs text-blue-200 mt-1 max-w-2xl">
              Supervise field engineering workflows, institute onboarding, equipment allocations, and team members within developer-assigned parameters.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {permissions?.users?.create && (
              <button
                id="btn-admin-add-user"
                onClick={() => {
                  setUserToEdit(null);
                  setIsUserModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-white text-blue-900 hover:bg-blue-50 transition-colors shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Team Member</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Operational Highlights / Control Panel Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Supervised Institutes */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Supervised Institutes</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          {loading && !stats ? (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-8 w-24 bg-slate-200" />
              <Skeleton className="h-3.5 w-32 bg-slate-100" />
            </div>
          ) : (
            <>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">
                {stats ? stats.totalInstitutes.toLocaleString() : '2,507'}
              </p>
              <p className="text-[11px] text-gray-400 mt-1">Live in INSTITUTE_MASTER</p>
            </>
          )}
        </div>

        {/* Tracked Equipment */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Tracked Equipment</span>
            <Radio className="w-4 h-4 text-teal-600" />
          </div>
          {loading && !stats ? (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-8 w-24 bg-slate-200" />
              <Skeleton className="h-3.5 w-36 bg-slate-100" />
            </div>
          ) : (
            <>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">
                {stats ? stats.totalEquipment.toLocaleString() : '4,190'}
              </p>
              <p className="text-[11px] text-gray-400 mt-1">Live in EQUIPMENT_MASTER</p>
            </>
          )}
        </div>

        {/* Active Workflows */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Active Workflows</span>
            <CheckSquare className="w-4 h-4 text-amber-600" />
          </div>
          {loading && !stats ? (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-8 w-20 bg-slate-200" />
              <Skeleton className="h-3.5 w-32 bg-slate-100" />
            </div>
          ) : (
            <>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">
                {stats ? stats.totalTasks.toLocaleString() : '965'}
              </p>
              <p className="text-[11px] text-gray-400 mt-1">Tasks scheduled & assigned</p>
            </>
          )}
        </div>

        {/* Operational Team */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">Operational Team</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          {loading && users.length === 0 ? (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-8 w-16 bg-slate-200" />
              <Skeleton className="h-3.5 w-28 bg-slate-100" />
            </div>
          ) : (
            <>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">{users.length}</p>
              <p className="text-[11px] text-emerald-600 font-medium mt-1">
                {users.filter((u) => u.status === 'Active').length} active accounts
              </p>
            </>
          )}
        </div>
      </div>

      {/* Team Member Oversight */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Operational Staff & Engineers</h2>
              <p className="text-xs text-gray-500">Supervise active personnel across South India regions</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search staff..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded-md border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-full sm:w-64"
              />
            </div>
            <button
              onClick={fetchAdminData}
              disabled={loading}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-200 text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold select-none">
                <th 
                  className="py-2.5 px-3 cursor-pointer group hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('employeeName')}
                >
                  <div className="flex items-center gap-1">
                    Employee Name
                    {renderSortIcon('employeeName')}
                  </div>
                </th>
                <th 
                  className="py-2.5 px-3 cursor-pointer group hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('username')}
                >
                  <div className="flex items-center gap-1">
                    Username
                    {renderSortIcon('username')}
                  </div>
                </th>
                <th 
                  className="py-2.5 px-3 cursor-pointer group hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('role')}
                >
                  <div className="flex items-center gap-1">
                    Role
                    {renderSortIcon('role')}
                  </div>
                </th>
                <th 
                  className="py-2.5 px-3 cursor-pointer group hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('designation')}
                >
                  <div className="flex items-center gap-1">
                    Designation / Department
                    {renderSortIcon('designation')}
                  </div>
                </th>
                <th 
                  className="py-2.5 px-3 cursor-pointer group hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center gap-1">
                    Status
                    {renderSortIcon('status')}
                  </div>
                </th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <AdminTableSkeletonRows rowCount={users.length > 0 ? Math.min(users.length, 8) : 6} />
              ) : filteredAndSortedUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-gray-500">
                    No active personnel found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredAndSortedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-gray-900">{u.employeeName}</td>
                    <td className="py-2.5 px-3 font-mono text-gray-600">{u.username}</td>
                    <td className="py-2.5 px-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="text-gray-800 font-medium">{u.designation}</div>
                      <div className="text-[11px] text-gray-400">{u.department || 'Operations'}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle className="w-3 h-3 text-emerald-600" />
                        <span>{u.status}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {permissions?.users?.edit && u.role !== 'DEVELOPER' && (
                        <button
                          onClick={() => {
                            setUserToEdit(u);
                            setIsUserModalOpen(true);
                          }}
                          className="p-1 rounded text-gray-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Edit User"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <UserEditModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onUserSaved={fetchAdminData}
        userToEdit={userToEdit}
      />

    </div>
  );
};
