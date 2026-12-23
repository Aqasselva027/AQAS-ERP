import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import { Shield, X, Save, Check, RefreshCw } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  targetRole?: Role;
}

export const PermissionMatrixModal: React.FC<Props> = ({ isOpen, onClose, targetRole = 'ADMIN' }) => {
  const { token, refreshProfile } = useAuth();
  const [selectedRole, setSelectedRole] = useState<Role>(targetRole);
  const [permissionsData, setPermissionsData] = useState<Record<string, any>>({});
  const [rolePerms, setRolePerms] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (targetRole) {
      setSelectedRole(targetRole);
    }
  }, [targetRole]);

  useEffect(() => {
    if (!isOpen || !token) return;
    const fetchPerms = async () => {
      try {
        const res = await fetch('/api/permissions', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setPermissionsData(data.defaultRolePermissions || {});
          if (data.defaultRolePermissions && data.defaultRolePermissions[selectedRole]) {
            setRolePerms(JSON.parse(JSON.stringify(data.defaultRolePermissions[selectedRole])));
          }
        }
      } catch {
        // ignore
      }
    };
    fetchPerms();
  }, [isOpen, selectedRole, token]);

  if (!isOpen) return null;

  const handleToggle = (moduleName: string, action: string) => {
    setRolePerms((prev) => {
      const currentMod = prev[moduleName] || {};
      return {
        ...prev,
        [moduleName]: {
          ...currentMod,
          [action]: !currentMod[action],
        },
      };
    });
  };

  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/permissions/role/${selectedRole}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ permissions: rolePerms }),
      });
      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2500);
        await refreshProfile();
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  const modulesList = [
    { key: 'dashboard', label: 'Dashboard', actions: ['view', 'export'] },
    { key: 'institutes', label: 'Institutes Master', actions: ['view', 'create', 'edit', 'delete', 'viewSecrets'] },
    { key: 'equipment', label: 'Equipment Master', actions: ['view', 'create', 'edit', 'delete'] },
    { key: 'tasks', label: 'Tasks & Workflow', actions: ['viewAll', 'viewAssigned', 'create', 'edit', 'delete', 'approve'] },
    { key: 'qa', label: 'QA Testing', actions: ['view', 'create', 'edit', 'approve', 'export'] },
    { key: 'service', label: 'Technical Service', actions: ['view', 'create', 'edit', 'approve'] },
    { key: 'elora', label: 'eLORA Regulatory', actions: ['view', 'manage', 'accessCredentials'] },
    { key: 'reports', label: 'Reports & CJR', actions: ['view', 'create', 'edit', 'dispatch', 'export'] },
    { key: 'accounts', label: 'Accounts & Ledger', actions: ['view', 'createInvoice', 'recordPayment', 'export'] },
    { key: 'trips', label: 'Engineer Trips', actions: ['viewAll', 'viewOwn', 'create', 'approve'] },
    { key: 'expenses', label: 'Expense Claims', actions: ['viewAll', 'viewOwn', 'create', 'approve'] },
    { key: 'engineerLocation', label: 'Check-In / Location', actions: ['checkIn', 'viewLocations'] },
    { key: 'users', label: 'User Directory', actions: ['view', 'create', 'edit', 'delete', 'manage'] },
    { key: 'developerCenter', label: 'Developer Center', actions: ['access', 'systemHealth', 'dbConfig', 'auditLogs', 'runMigrations'] },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-purple-50 text-purple-700">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Developer Permission Matrix Configuration</h2>
              <p className="text-xs text-gray-500">Define operational access, viewing scope, and management privileges</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Selector Tabs */}
        <div className="px-6 pt-4 pb-2 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['DEVELOPER', 'ADMIN', 'MD', 'STAFF', 'ENGINEER'] as Role[]).map((r) => (
              <button
                key={r}
                id={`perm-tab-${r.toLowerCase()}`}
                onClick={() => setSelectedRole(r)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  selectedRole === r
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="text-xs text-gray-500 hidden sm:block">
            Configuring: <strong className="text-purple-900">{selectedRole}</strong>
          </div>
        </div>

        {/* Matrix Table */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 font-semibold">
                  <th className="py-2.5 px-4 w-48">Module</th>
                  <th className="py-2.5 px-4">Configurable Privileges & Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {modulesList.map((m) => {
                  const currentMod = rolePerms[m.key] || {};
                  return (
                    <tr key={m.key} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-4 font-semibold text-gray-900 align-top">
                        {m.label}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex flex-wrap gap-2">
                          {m.actions.map((act) => {
                            const isAllowed = Boolean(currentMod[act]);
                            return (
                              <button
                                key={act}
                                type="button"
                                id={`perm-toggle-${selectedRole.toLowerCase()}-${m.key}-${act}`}
                                onClick={() => handleToggle(m.key, act)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-all cursor-pointer ${
                                  isAllowed
                                    ? 'bg-purple-50 text-purple-800 border-purple-300 shadow-2xs'
                                    : 'bg-gray-50 text-gray-400 border-gray-200 hover:bg-gray-100 hover:text-gray-600'
                                }`}
                              >
                                <span className={`w-3.5 h-3.5 rounded flex items-center justify-center ${
                                  isAllowed ? 'bg-purple-600 text-white' : 'bg-gray-200 text-transparent'
                                }`}>
                                  ✓
                                </span>
                                <span className="capitalize">{act.replace(/([A-Z])/g, ' $1').toLowerCase()}</span>
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50/50">
          <div className="text-xs text-gray-500">
            {savedSuccess && (
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <Check className="w-4 h-4" /> Permissions updated and applied live!
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
            >
              Close
            </button>
            <button
              id="btn-save-role-permissions"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              {saving ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save {selectedRole} Matrix</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
