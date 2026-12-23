import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  variant?: 'rectangular' | 'circular' | 'rounded' | 'text';
  width?: string | number;
  height?: string | number;
  shimmer?: boolean;
}

/**
 * Reusable Skeleton component using Tailwind CSS that provides
 * shimmer-effect loading placeholders.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rounded',
  width,
  height,
  shimmer = true,
  style,
  ...props
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'circular':
        return 'rounded-full';
      case 'text':
        return 'rounded-md h-3.5 my-1';
      case 'rectangular':
        return 'rounded-none';
      case 'rounded':
      default:
        return 'rounded-lg';
    }
  };

  const inlineStyles: React.CSSProperties = {
    ...(width !== undefined ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...(height !== undefined ? { height: typeof height === 'number' ? `${height}px` : height } : {}),
    ...style,
  };

  return (
    <div
      role="status"
      aria-hidden="true"
      className={`bg-slate-200/90 dark:bg-slate-700/60 ${shimmer ? 'animate-shimmer' : 'animate-pulse'} ${getVariantClasses()} ${className}`}
      style={inlineStyles}
      {...props}
    />
  );
};

export default Skeleton;

