import React from 'react';
import { Skeleton } from './Skeleton';

export const AdminTableSkeletonRows: React.FC<{ rowCount?: number }> = ({ rowCount = 6 }) => {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <tr key={`admin-skel-row-${index}`} className="border-b border-gray-100 last:border-b-0">
          {/* Employee Name */}
          <td className="py-3 px-3">
            <div className="flex items-center gap-2.5">
              <Skeleton variant="circular" className="w-7 h-7 shrink-0 bg-slate-200" />
              <div className="space-y-1">
                <Skeleton className="h-3.5 w-28 bg-slate-200" />
                <Skeleton className="h-2.5 w-16 bg-slate-100" />
              </div>
            </div>
          </td>

          {/* Username */}
          <td className="py-3 px-3">
            <Skeleton className="h-3 w-20 bg-slate-200 font-mono" />
          </td>

          {/* Role */}
          <td className="py-3 px-3">
            <Skeleton className="h-5 w-20 rounded-md bg-slate-200" />
          </td>

          {/* Designation / Department */}
          <td className="py-3 px-3">
            <div className="space-y-1">
              <Skeleton className="h-3.5 w-32 bg-slate-200" />
              <Skeleton className="h-2.5 w-20 bg-slate-100" />
            </div>
          </td>

          {/* Status */}
          <td className="py-3 px-3">
            <Skeleton className="h-5 w-16 rounded-full bg-slate-200" />
          </td>

          {/* Actions */}
          <td className="py-3 px-3 text-right">
            <div className="flex justify-end">
              <Skeleton className="h-6 w-6 rounded bg-slate-200" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
};

export const AdminPortalSkeleton: React.FC<{ isInitialLoad?: boolean }> = ({ isInitialLoad = true }) => {
  return (
    <div
      id="admin-portal-skeleton"
      aria-busy="true"
      aria-label="Loading Admin Portal Data from Google Sheet backend..."
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200"
    >
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-44 rounded bg-slate-700" />
              <Skeleton className="h-4 w-32 rounded bg-slate-800" />
            </div>
            <Skeleton className="h-7 w-80 rounded bg-slate-700" />
            <Skeleton className="h-3.5 w-full max-w-xl rounded bg-slate-800" />
            <Skeleton className="h-3.5 w-3/4 max-w-md rounded bg-slate-800" />
          </div>

          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-36 rounded-lg bg-slate-800" />
          </div>
        </div>
      </div>

      {/* Google Sheets Synchronizing Indicator */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          <span className="font-medium text-slate-600">Fetching live personnel records from USER_MASTER Google Sheet...</span>
        </div>
        <Skeleton className="h-4 w-28 rounded bg-slate-200" />
      </div>

      {/* Operational Highlights: 4 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Supervised Institutes', sub: 'INSTITUTE_MASTER' },
          { label: 'Tracked Equipment', sub: 'EQUIPMENT_MASTER' },
          { label: 'Active Workflows', sub: 'TASK_MASTER' },
          { label: 'Operational Team', sub: 'USER_MASTER' }
        ].map((item, i) => (
          <div key={`admin-skel-stat-${i}`} className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-28 bg-slate-200" />
              <Skeleton variant="circular" className="w-6 h-6 bg-slate-200" />
            </div>
            <Skeleton className="h-7 w-20 bg-slate-200" />
            <div className="flex items-center gap-1.5">
              <Skeleton variant="circular" className="w-2.5 h-2.5 bg-slate-200" />
              <Skeleton className="h-2.5 w-24 bg-slate-100" />
            </div>
          </div>
        ))}
      </div>

      {/* Team Member Oversight Table Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <Skeleton className="w-9 h-9 rounded-lg bg-slate-200" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-48 bg-slate-200" />
              <Skeleton className="h-3 w-64 bg-slate-100" />
            </div>
          </div>

          <Skeleton className="h-7 w-20 rounded-md bg-slate-200" />
        </div>

        <div className="mt-4 overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-400 font-semibold">
                <th className="py-2.5 px-3">Employee Name</th>
                <th className="py-2.5 px-3">Username</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Designation / Department</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <AdminTableSkeletonRows rowCount={6} />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPortalSkeleton;
