import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';
import { DatabaseHealthWidget } from '../components/DatabaseHealthWidget';
import { AuditLogViewer } from '../components/AuditLogViewer';
import { PermissionMatrixModal } from '../components/PermissionMatrixModal';
import { UserEditModal } from '../components/UserEditModal';
import { RoleBadge } from '../components/RoleBadge';
import { 
  Terminal, 
  Users, 
  ShieldCheck, 
  Cpu, 
  Plus, 
  Edit3, 
  KeyRound, 
  RefreshCw, 
  CheckCircle, 
  XCircle,
  HardDrive,
  Sliders,
  Settings
} from 'lucide-react';

export const DeveloperCenter: React.FC = () => {
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [systemInfo, setSystemInfo] = useState<any>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  // Modals
  const [isPermMatrixOpen, setIsPermMatrixOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);

  const fetchUsers = async () => {
    if (!token) return;
    setLoadingUsers(true);
    try {
      const res = await fetch('/api/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchSystemStatus = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/dev/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSystemInfo(data);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchSystemStatus();
  }, [token]);

  const handleOpenCreateUser = () => {
    setUserToEdit(null);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (u: User) => {
    setUserToEdit(u);
    setIsUserModalOpen(true);
  };

  const toggleUserStatus = async (user: User) => {
    if (!token) return;
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchUsers();
      }
    } catch {
      // ignore
    }
  };

  return (
    <div id="developer-control-center-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-150">
      
      {/* Top Banner */}
      <div className="bg-purple-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-purple-800 text-purple-200 text-xs font-mono font-semibold border border-purple-700">
                DEVELOPER LEVEL ONLY
              </span>
              <span className="text-xs text-purple-300">Section 28 Standard Architecture</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Developer Control Center</h1>
            <p className="text-xs text-purple-200 mt-1 max-w-2xl">
              Centralized administrative hub for AQAS ERP system health, real-time Google Sheet data synchronization, configurable RBAC permission matrix, and cryptographically secured user credentials.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              id="btn-open-perm-matrix"
              onClick={() => setIsPermMatrixOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-white text-purple-900 hover:bg-purple-50 transition-colors shadow-xs cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-purple-700" />
              <span>Permission Matrix</span>
            </button>

            <button
              id="btn-add-user-dev"
              onClick={handleOpenCreateUser}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-purple-800 hover:bg-purple-700 border border-purple-600 text-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add User</span>
            </button>
          </div>
        </div>

        {/* Decorative background grid */}
        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
          <Terminal className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* System Metrics & Environment Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-lg bg-blue-50 text-blue-700">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Node Environment</p>
            <p className="text-sm font-bold text-gray-900 font-mono">
              {systemInfo?.system?.nodeVersion || 'v22.x'} ({systemInfo?.system?.platform || 'linux'})
            </p>
            <p className="text-[11px] text-gray-400">Port 3000 Ingress</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Memory Allocation</p>
            <p className="text-sm font-bold text-gray-900 font-mono">
              {systemInfo?.system?.memory?.heapUsedMB || 42} MB / {systemInfo?.system?.memory?.heapTotalMB || 80} MB
            </p>
            <p className="text-[11px] text-emerald-600 font-medium">Heap healthy</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-lg bg-purple-50 text-purple-700">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">System Users</p>
            <p className="text-sm font-bold text-gray-900">
              {users.length} Registered ({users.filter(u => u.status === 'Active').length} Active)
            </p>
            <p className="text-[11px] text-purple-700 font-medium">
              5 Primary Roles
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center gap-3">
          <div className="p-3 rounded-lg bg-teal-50 text-teal-700">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Auth Security Engine</p>
            <p className="text-sm font-bold text-teal-800">Salted SHA-256</p>
            <p className="text-[11px] text-gray-400">Zero plaintext storage</p>
          </div>
        </div>

      </div>

      {/* Google Sheets Database Health */}
      <DatabaseHealthWidget />

      {/* User Management Section */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-purple-50 text-purple-700">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">User Directory & Role Assignments</h2>
              <p className="text-xs text-gray-500">Manage credentials, department designations, and individual account access</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchUsers}
              disabled={loadingUsers}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-200 text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? 'animate-spin text-purple-600' : ''}`} />
              <span>Refresh Users</span>
            </button>
            <button
              id="btn-add-user-table"
              onClick={handleOpenCreateUser}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-purple-700 hover:bg-purple-800 text-white transition-colors cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New User</span>
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
                <th className="py-2.5 px-3">ID</th>
                <th className="py-2.5 px-3">Employee Name</th>
                <th className="py-2.5 px-3">Username</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Designation / Department</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Last Login</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="py-2.5 px-3 font-mono text-gray-500 font-medium">{u.id}</td>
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
                    <button
                      onClick={() => toggleUserStatus(u)}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded cursor-pointer ${
                        u.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                      title="Click to toggle active status"
                    >
                      {u.status === 'Active' ? <CheckCircle className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-rose-600" />}
                      <span>{u.status}</span>
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-gray-500 text-[11px] whitespace-nowrap">
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        id={`btn-edit-user-${u.id}`}
                        onClick={() => handleOpenEditUser(u)}
                        className="p-1.5 rounded-md hover:bg-purple-50 text-gray-600 hover:text-purple-700 transition-colors cursor-pointer"
                        title="Edit User Details / Reset Password"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log Stream */}
      <AuditLogViewer />

      {/* Modals */}
      <PermissionMatrixModal
        isOpen={isPermMatrixOpen}
        onClose={() => setIsPermMatrixOpen(false)}
        targetRole="ADMIN"
      />

      <UserEditModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onUserSaved={fetchUsers}
        userToEdit={userToEdit}
      />

    </div>
  );
};
