import React from 'react';
import { Skeleton } from './Skeleton';

export const StaffPortalSkeleton: React.FC = () => {
  return (
    <div
      id="staff-portal-skeleton"
      aria-busy="true"
      aria-label="Loading Staff Workspace from Google Sheet backend..."
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200"
    >
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-36 rounded bg-slate-700" />
              <Skeleton className="h-4 w-28 rounded bg-slate-800" />
            </div>
            <Skeleton className="h-7 w-80 rounded bg-slate-700" />
            <Skeleton className="h-3.5 w-full max-w-xl rounded bg-slate-800" />
          </div>

          <div className="space-y-1 text-right hidden sm:block">
            <Skeleton className="h-3 w-20 bg-slate-800 ml-auto" />
            <Skeleton className="h-4 w-28 bg-slate-700 ml-auto" />
            <Skeleton className="h-2.5 w-32 bg-slate-800 ml-auto" />
          </div>
        </div>
      </div>

      {/* Syncing status */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          <span className="font-medium text-slate-600">Connecting to Google Sheet backend queues & verification desks...</span>
        </div>
        <Skeleton className="h-4 w-24 rounded bg-slate-200" />
      </div>

      {/* 4 Departmental Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((idx) => (
          <div key={`staff-card-skel-${idx}`} className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Skeleton variant="circular" className="w-5 h-5 bg-slate-200" />
                <Skeleton className="h-4 w-32 bg-slate-200" />
              </div>
              <Skeleton className="h-3 w-full bg-slate-100" />
              <Skeleton className="h-3 w-4/5 bg-slate-100" />

              <div className="mt-4 space-y-2 pt-2 border-t border-gray-100">
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-24 bg-slate-200" />
                  <Skeleton className="h-3 w-8 bg-slate-200" />
                </div>
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-24 bg-slate-200" />
                  <Skeleton className="h-3 w-8 bg-slate-200" />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100">
              <Skeleton className="h-3 w-24 bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StaffPortalSkeleton;
