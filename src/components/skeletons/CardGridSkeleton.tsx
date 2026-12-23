import React from 'react';
import { Skeleton } from './Skeleton';

interface CardGridSkeletonProps {
  count?: number;
  columns?: string; // Tailwind grid class like "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
  className?: string;
}

export const CardGridSkeleton: React.FC<CardGridSkeletonProps> = ({
  count = 6,
  columns = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  className = '',
}) => {
  return (
    <div className={`grid ${columns} gap-4 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={`card-skel-${i}`}
          className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <Skeleton variant="rounded" className="h-5 w-24" />
              <Skeleton variant="rounded" className="h-5 w-16" />
            </div>
            <Skeleton variant="text" className="h-5 w-4/5 mb-2" />
            <Skeleton variant="text" className="h-3.5 w-3/5 mb-3" />
            
            <div className="space-y-2 mt-4">
              <Skeleton variant="text" className="h-3.5 w-full" />
              <Skeleton variant="text" className="h-3.5 w-2/3" />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <Skeleton variant="text" className="h-3.5 w-24" />
            <Skeleton variant="rounded" className="h-7 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
};
