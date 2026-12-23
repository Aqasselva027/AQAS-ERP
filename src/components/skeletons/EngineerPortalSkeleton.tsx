import React from 'react';
import { Skeleton } from './Skeleton';

export const EngineerTripSkeletonCards: React.FC<{ count?: number }> = ({ count = 2 }) => {
  return (
    <div className="space-y-3" aria-label="Loading trip status summaries...">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={`eng-trip-skel-${index}`}
          className="p-3.5 rounded-xl border border-slate-200/90 bg-white shadow-2xs space-y-3 animate-pulse"
        >
          {/* Top Line: Code & Status */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Skeleton className="h-5 w-24 bg-slate-200 rounded" />
              <Skeleton className="h-5 w-16 bg-slate-200 rounded" />
            </div>
            <Skeleton className="h-5 w-20 rounded-full bg-slate-200" />
          </div>

          {/* Destination & Location */}
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-3/4 bg-slate-200" />
            <div className="flex items-center gap-1.5">
              <Skeleton variant="circular" className="w-3.5 h-3.5 bg-slate-200" />
              <Skeleton className="h-3 w-40 bg-slate-100" />
            </div>
          </div>

          {/* Metrics Row (Km, Amount, Date) */}
          <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Skeleton className="h-2.5 w-12 bg-slate-200" />
              <Skeleton className="h-3.5 w-16 bg-slate-100" />
            </div>
            <div className="space-y-1">
              <Skeleton className="h-2.5 w-14 bg-slate-200" />
              <Skeleton className="h-3.5 w-20 bg-slate-100" />
            </div>
            <div className="space-y-1 text-right">
              <Skeleton className="h-2.5 w-10 ml-auto bg-slate-200" />
              <Skeleton className="h-3.5 w-16 ml-auto bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const EngineerTaskSkeletonCards: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="space-y-3" aria-label="Loading QA tasks...">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={`eng-task-skel-${index}`}
          className="p-3.5 rounded-xl border border-slate-200/90 bg-white shadow-2xs space-y-3 animate-pulse"
        >
          {/* Top Line: Badges */}
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-2 w-full max-w-md">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-24 bg-slate-200 rounded" />
                <Skeleton className="h-4 w-20 bg-slate-200 rounded" />
              </div>
              <Skeleton className="h-4 w-3/4 bg-slate-200" />
              <div className="flex items-center gap-1.5">
                <Skeleton variant="circular" className="w-3 h-3 bg-slate-200" />
                <Skeleton className="h-3 w-32 bg-slate-100" />
              </div>
            </div>
            <Skeleton className="h-6 w-16 rounded bg-slate-100 shrink-0" />
          </div>

          {/* Details */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3 w-16 bg-slate-200" />
              <Skeleton className="h-3 w-48 bg-slate-100" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-2.5 w-20 bg-slate-200" />
              <Skeleton className="h-2.5 w-36 bg-slate-100" />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5">
              <Skeleton variant="circular" className="w-3.5 h-3.5 bg-slate-200" />
              <Skeleton className="h-3 w-20 bg-slate-100" />
            </div>
            <Skeleton className="h-7 w-28 rounded-lg bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const EngineerPortalSkeleton: React.FC = () => {
  return (
    <div
      id="engineer-portal-skeleton"
      aria-busy="true"
      aria-label="Loading Engineer Portal Data from Google Sheet backend..."
      className="max-w-3xl mx-auto px-4 py-6 space-y-6 animate-in fade-in duration-200"
    >
      {/* Header Status Card Skeleton */}
      <div className="bg-linear-to-r from-teal-950 via-teal-900 to-slate-900 text-white rounded-2xl p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28 rounded bg-teal-800/80" />
            <Skeleton className="h-6 w-48 rounded bg-teal-800/60" />
            <Skeleton className="h-3.5 w-32 rounded bg-teal-800/40" />
          </div>
          <Skeleton className="h-10 w-28 rounded-xl bg-teal-800/70" />
        </div>
      </div>

      {/* Syncing notice */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
          <span className="font-medium text-slate-600">Syncing field tasks & trip telemetry from Google Sheet...</span>
        </div>
        <Skeleton className="h-3.5 w-24 rounded bg-slate-200" />
      </div>

      {/* Quick Field Actions Skeleton */}
      <div className="grid grid-cols-2 gap-3">
        {[1, 2].map((idx) => (
          <div key={`eng-act-skel-${idx}`} className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-2xs space-y-3">
            <Skeleton className="w-9 h-9 rounded-lg bg-slate-200" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-28 bg-slate-200" />
              <Skeleton className="h-3 w-40 bg-slate-100" />
            </div>
          </div>
        ))}
      </div>

      {/* Trip Status Summary Section Skeleton */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="w-4 h-4 rounded bg-slate-200" />
            <Skeleton className="h-4 w-36 bg-slate-200" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="w-5 h-5 rounded bg-slate-200" />
            <Skeleton className="h-5 w-20 rounded-full bg-slate-200" />
          </div>
        </div>

        <div className="p-3">
          <EngineerTripSkeletonCards count={2} />
        </div>
      </div>

      {/* Assigned Tasks Section Skeleton */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="w-4 h-4 rounded bg-slate-200" />
            <Skeleton className="h-4 w-44 bg-slate-200" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="w-5 h-5 rounded bg-slate-200" />
            <Skeleton className="h-5 w-24 rounded-full bg-slate-200" />
          </div>
        </div>

        <div className="p-3">
          <EngineerTaskSkeletonCards count={3} />
        </div>
      </div>
    </div>
  );
};

export default EngineerPortalSkeleton;
