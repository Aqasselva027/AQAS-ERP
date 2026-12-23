import React from 'react';
import { Skeleton } from './Skeleton';

export const MdKpiWidgetsSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Loading KPI statistics...">
      {[
        { label: 'DIAGNOSTIC CENTERS' },
        { label: 'RADIATION EQUIPMENT' },
        { label: 'QA PENDING CENTERS' },
        { label: 'EXECUTED TASKS' }
      ].map((_, i) => (
        <div key={`md-kpi-skel-${i}`} className="bg-white p-5 rounded-xl border border-gray-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-32 bg-slate-200" />
            <Skeleton variant="circular" className="w-6 h-6 bg-slate-200" />
          </div>
          <Skeleton className="h-9 w-28 bg-slate-200 rounded-md" />
          <div className="flex items-center gap-1.5">
            <Skeleton variant="circular" className="w-3.5 h-3.5 bg-slate-200" />
            <Skeleton className="h-3 w-36 bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const MdModalityChartSkeleton: React.FC = () => {
  return (
    <div className="space-y-3.5" aria-label="Loading equipment modality chart...">
      {[82, 64, 46, 32, 22, 14].map((widthPct, idx) => (
        <div key={`modality-skel-${idx}`} className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Skeleton className="h-3.5 w-28 bg-slate-200 rounded" shimmer={true} />
            <Skeleton className="h-3.5 w-24 bg-slate-100 rounded" shimmer={true} />
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <Skeleton
              className="h-full rounded-full bg-teal-500/50"
              style={{ width: `${widthPct}%` }}
              shimmer={true}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const MdManufacturerChartSkeleton: React.FC = () => {
  return (
    <div className="space-y-3.5" aria-label="Loading manufacturers chart...">
      {[86, 72, 54, 38, 26, 16].map((widthPct, idx) => (
        <div key={`mfr-skel-${idx}`} className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Skeleton className="h-3.5 w-32 bg-slate-200 rounded" shimmer={true} />
            <Skeleton className="h-3.5 w-20 bg-slate-100 rounded" shimmer={true} />
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <Skeleton
              className="h-full rounded-full bg-indigo-500/50"
              style={{ width: `${widthPct}%` }}
              shimmer={true}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const MdStaffWorkloadSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="Loading field staff workload execution...">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={`staff-skel-${item}`} className="p-3 bg-gray-50/80 rounded-xl border border-gray-200 space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-28 bg-slate-200 rounded" />
            <Skeleton className="h-4 w-16 bg-slate-200 rounded-full" />
          </div>
          <Skeleton className="h-3 w-48 bg-slate-100 rounded" />
        </div>
      ))}
    </div>
  );
};

export const MdRegionalDensitySkeleton: React.FC = () => {
  return (
    <div className="space-y-2.5 text-xs" aria-label="Loading regional density distribution...">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={`reg-skel-${item}`} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-12 rounded bg-slate-200" />
            <Skeleton className="h-3.5 w-28 rounded bg-slate-200" />
          </div>
          <Skeleton className="h-3.5 w-16 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
};

export const MdDashboardSkeleton: React.FC = () => {
  return (
    <div
      id="md-dashboard-skeleton"
      aria-busy="true"
      aria-label="Loading Managing Director Executive Dashboard from Google Sheet backend..."
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-200"
    >
      {/* Executive Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-44 rounded bg-slate-700" />
              <Skeleton className="h-4 w-40 rounded bg-slate-800" />
            </div>
            <Skeleton className="h-7 w-88 rounded bg-slate-700" />
            <Skeleton className="h-3.5 w-full max-w-xl rounded bg-slate-800" />
          </div>

          <div className="flex items-center gap-3">
            <Skeleton className="w-8 h-8 rounded-lg bg-slate-800" />
            <div className="space-y-1 text-right hidden sm:block">
              <Skeleton className="h-3 w-20 bg-slate-800 ml-auto" />
              <Skeleton className="h-4 w-32 bg-slate-700 ml-auto" />
              <Skeleton className="h-2.5 w-24 bg-slate-800 ml-auto" />
            </div>
          </div>
        </div>
      </div>

      {/* Syncing with Google Sheets live state indicator */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="font-medium text-slate-600">Aggregating real-time KPI metrics from all 5 Google Sheet tables...</span>
        </div>
        <Skeleton className="h-4 w-32 rounded bg-slate-200" />
      </div>

      {/* 4 Core Company KPIs */}
      <MdKpiWidgetsSkeleton />

      {/* Analytics Breakdown: Modalities & Top Manufacturers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Modality Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <Skeleton className="h-4 w-52 bg-slate-200" />
            <Skeleton className="h-5 w-24 rounded bg-slate-100" />
          </div>
          <MdModalityChartSkeleton />
        </div>

        {/* Top Manufacturers */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <Skeleton className="h-4 w-60 bg-slate-200" />
            <Skeleton className="h-5 w-24 rounded bg-slate-100" />
          </div>
          <MdManufacturerChartSkeleton />
        </div>
      </div>

      {/* Regional Field Engineering & Assignee Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Field Team Workload */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <Skeleton className="h-4 w-64 bg-slate-200" />
            <Skeleton className="h-5 w-32 rounded bg-slate-100" />
          </div>
          <MdStaffWorkloadSkeleton />
        </div>

        {/* Regional Density */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <Skeleton className="h-4 w-36 bg-slate-200" />
            <Skeleton className="h-5 w-16 rounded bg-slate-100" />
          </div>
          <MdRegionalDensitySkeleton />
        </div>
      </div>
    </div>
  );
};

export default MdDashboardSkeleton;
