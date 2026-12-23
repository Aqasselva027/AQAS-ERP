import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Role } from '../types';
import { UserPlus, UserCheck, KeyRound, X, RefreshCw, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onUserSaved: () => void;
  userToEdit?: User | null;
}

export const UserEditModal: React.FC<Props> = ({ isOpen, onClose, onUserSaved, userToEdit }) => {
  const { token, user: currentUser } = useAuth();
  const isEditing = Boolean(userToEdit);

  const [username, setUsername] = useState(userToEdit?.username || '');
  const [employeeName, setEmployeeName] = useState(userToEdit?.employeeName || '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(userToEdit?.role || 'STAFF');
  const [designation, setDesignation] = useState(userToEdit?.designation || '');
  const [department, setDepartment] = useState(userToEdit?.department || 'Operations');
  const [email, setEmail] = useState(userToEdit?.email || '');
  const [mobile, setMobile] = useState(userToEdit?.mobile || '');
  const [status, setStatus] = useState<'Active' | 'Inactive'>(userToEdit?.status || 'Active');

  // Password reset state
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setLoading(true);

    try {
      if (isEditing && userToEdit) {
        // Update user
        const res = await fetch(`/api/users/${userToEdit.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            employeeName,
            role,
            designation,
            department,
            email,
            mobile,
            status,
          }),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to update user');
        }

        // Check if password reset was requested during edit
        if (isResettingPassword && newPassword) {
          const passRes = await fetch(`/api/users/${userToEdit.id}/reset-password`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ newPassword }),
          });
          if (!passRes.ok) {
            const passErr = await passRes.json();
            throw new Error(passErr.error || 'Failed to reset password');
          }
        }
      } else {
        // Create user
        if (!password) {
          throw new Error('Password is required for new accounts');
        }

        const res = await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            username,
            password,
            employeeName,
            role,
            designation,
            department,
            email,
            mobile,
          }),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to create user');
        }
      }

      onUserSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-gray-200 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
              {isEditing ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                {isEditing ? `Edit User: ${userToEdit?.username}` : 'Add New ERP User'}
              </h2>
              <p className="text-xs text-gray-500">
                {isEditing ? 'Update profile, operational role and active status' : 'Create individual credential with salted SHA-256 security'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Full Employee Name *
              </label>
              <input
                type="text"
                required
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                System Username *
              </label>
              <input
                type="text"
                required
                disabled={isEditing}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. ramesh.qa"
                className={`w-full text-xs px-3 py-2 border rounded-lg focus:outline-none ${
                  isEditing ? 'bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed' : 'border-gray-300 focus:ring-1 focus:ring-teal-600'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                System Role *
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-1 focus:ring-teal-600 focus:outline-none"
              >
                {currentUser?.role === 'DEVELOPER' && (
                  <option value="DEVELOPER">DEVELOPER (Full System Access)</option>
                )}
                <option value="ADMIN">ADMIN (Operations & Supervisor)</option>
                <option value="MD">MD (Management Visibility)</option>
                <option value="STAFF">STAFF (Departmental)</option>
                <option value="ENGINEER">ENGINEER (Field Operations)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Designation
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Senior QA Inspector"
                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Quality Assurance"
                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Account Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-1 focus:ring-teal-600 focus:outline-none"
              >
                <option value="Active">Active (Permitted)</option>
                <option value="Inactive">Inactive (Disabled)</option>
              </select>
            </div>
          </div>

          {!isEditing ? (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Initial Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 4 characters"
                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-teal-600 focus:outline-none"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Securely salted and hashed with SHA-256 before storage. Never exposed via API.
              </p>
            </div>
          ) : (
            <div className="pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsResettingPassword(!isResettingPassword)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{isResettingPassword ? 'Cancel Password Reset' : 'Reset User Password'}</span>
              </button>

              {isResettingPassword && (
                <div className="mt-2 p-3 bg-amber-50/60 rounded-lg border border-amber-200/80">
                  <label className="block text-xs font-semibold text-amber-900 mb-1">
                    New Secure Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full text-xs px-3 py-2 border border-amber-300 rounded-lg bg-white focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Create User'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
