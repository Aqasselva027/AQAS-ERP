import React from 'react';
import { Role } from '../types';
import { Shield, ShieldAlert, Briefcase, UserCheck, Wrench } from 'lucide-react';

interface Props {
  role: Role;
  size?: 'sm' | 'md' | 'lg';
}

export const RoleBadge: React.FC<Props> = ({ role, size = 'sm' }) => {
  const config = {
    DEVELOPER: {
      label: 'Developer',
      icon: ShieldAlert,
      bg: 'bg-purple-100 text-purple-800 border-purple-200',
    },
    ADMIN: {
      label: 'Admin',
      icon: Shield,
      bg: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    MD: {
      label: 'Managing Director',
      icon: Briefcase,
      bg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
    STAFF: {
      label: 'Staff',
      icon: UserCheck,
      bg: 'bg-amber-100 text-amber-800 border-amber-200',
    },
    ENGINEER: {
      label: 'Field Engineer',
      icon: Wrench,
      bg: 'bg-teal-100 text-teal-800 border-teal-200',
    },
  }[role] || {
    label: role,
    icon: UserCheck,
    bg: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  const Icon = config.icon;
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'md' ? 'px-2.5 py-1 text-sm' : 'px-3 py-1.5 text-base';

  return (
    <span id={`role-badge-${role.toLowerCase()}`} className={`inline-flex items-center gap-1.5 font-medium rounded-md border ${config.bg} ${sizeClasses}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{config.label}</span>
    </span>
  );
};
