import React from 'react';
import { Skeleton } from './Skeleton';

export const ClientPortalSkeleton: React.FC = () => {
  return (
    <div
      id="client-portal-skeleton"
      aria-busy="true"
      aria-label="Loading hospital compliance passport from Google Sheet backend..."
      className="space-y-6 animate-in fade-in duration-200"
    >
      {/* Syncing notice */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
          <span className="font-medium text-slate-600">Retrieving hospital records & QA certs from INSTITUTE_MASTER & TASK_MASTER...</span>
        </div>
        <Skeleton className="h-4 w-28 rounded bg-slate-200" />
      </div>

      {/* Institution Passport Header Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div className="space-y-2.5 max-w-xl">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-24 rounded bg-slate-200" />
              <Skeleton className="h-5 w-28 rounded bg-slate-200" />
              <Skeleton className="h-5 w-32 rounded bg-slate-200" />
            </div>
            <Skeleton className="h-6 w-80 rounded bg-slate-200" />
            <Skeleton className="h-3.5 w-64 rounded bg-slate-100" />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 p-3 rounded-xl min-w-[240px]">
            <div className="space-y-1">
              <Skeleton className="h-2.5 w-16 bg-slate-200" />
              <Skeleton className="h-4 w-24 bg-slate-300" />
            </div>
            <div className="space-y-1">
              <Skeleton className="h-2.5 w-16 bg-slate-200" />
              <Skeleton className="h-4 w-24 bg-slate-300" />
            </div>
          </div>
        </div>

        {/* 4 Compliance Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={`client-stat-skel-${i}`} className="p-4 rounded-xl border border-gray-200 bg-white space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-28 bg-slate-200" />
                <Skeleton variant="circular" className="w-5 h-5 bg-slate-200" />
              </div>
              <Skeleton className="h-6 w-20 bg-slate-200" />
              <Skeleton className="h-2.5 w-32 bg-slate-100" />
            </div>
          ))}
        </div>
      </div>

      {/* Equipment Table Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <Skeleton className="h-5 w-48 bg-slate-200" />
          <Skeleton className="h-6 w-24 rounded-full bg-slate-100" />
        </div>

        <div className="space-y-3">
          {[1, 2, 3].map((row) => (
            <div key={`client-eq-skel-${row}`} className="p-4 rounded-xl border border-gray-100 bg-gray-50/70 flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-28 bg-slate-200" />
                  <Skeleton className="h-4 w-20 bg-slate-200" />
                </div>
                <Skeleton className="h-3 w-64 bg-slate-100" />
              </div>
              <Skeleton className="h-8 w-28 rounded-lg bg-slate-200 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClientPortalSkeleton;
