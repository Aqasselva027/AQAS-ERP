import React from 'react';
import { Skeleton } from './Skeleton';

interface TaskWorkflowSkeletonProps {
  count?: number;
}

export const TaskWorkflowSkeleton: React.FC<TaskWorkflowSkeletonProps> = ({ count = 5 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={`task-skel-${i}`}
          className="bg-white rounded-xl border border-slate-200/80 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
        >
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <Skeleton variant="rounded" className="h-5 w-20" />
              <Skeleton variant="rounded" className="h-5 w-24" />
              <Skeleton variant="rounded" className="h-5 w-16" />
              <Skeleton variant="text" className="h-4 w-20" />
            </div>
            <Skeleton variant="text" className="h-5 w-3/5" />
            <Skeleton variant="text" className="h-4 w-4/5" />
            <div className="flex items-center gap-4 pt-1">
              <Skeleton variant="text" className="h-3.5 w-24" />
              <Skeleton variant="text" className="h-3.5 w-32" />
              <Skeleton variant="text" className="h-3.5 w-40" />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Skeleton variant="rounded" className="h-8 w-24" />
            <Skeleton variant="rounded" className="h-8 w-8" />
          </div>
        </div>
      ))}
    </div>
  );
};
