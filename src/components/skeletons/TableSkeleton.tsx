import React from 'react';
import { Skeleton } from './Skeleton';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  showHeader?: boolean;
  className?: string;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 6,
  columns = 6,
  showHeader = true,
  className = '',
}) => {
  return (
    <div className={`w-full overflow-hidden bg-white rounded-xl border border-slate-200/80 shadow-xs ${className}`}>
      {showHeader && (
        <div className="bg-slate-50 border-b border-slate-200/80 px-4 py-3 flex items-center justify-between gap-4">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={`head-${i}`} variant="text" className="h-3.5 flex-1 max-w-[120px]" />
          ))}
        </div>
      )}
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={`row-${rIdx}`} className="px-4 py-3.5 flex items-center justify-between gap-4">
            {Array.from({ length: columns }).map((_, cIdx) => (
              <Skeleton
                key={`cell-${rIdx}-${cIdx}`}
                variant="rounded"
                className={`h-4 flex-1 ${
                  cIdx === 0 ? 'max-w-[80px]' : cIdx === 1 ? 'max-w-[200px]' : 'max-w-[140px]'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
