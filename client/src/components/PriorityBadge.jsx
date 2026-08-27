import React from 'react';
import { AlertTriangle, Clock, Info, ShieldAlert } from 'lucide-react';

export default function PriorityBadge({ priority = 'medium' }) {
  const p = priority.toLowerCase();

  const configs = {
    immediate: {
      label: 'IMMEDIATE',
      bg: 'bg-rose-600 text-white border-rose-700',
      icon: ShieldAlert
    },
    high: {
      label: 'HIGH PRIORITY',
      bg: 'bg-amber-500 text-white border-amber-600',
      icon: AlertTriangle
    },
    medium: {
      label: 'MEDIUM PRIORITY',
      bg: 'bg-emerald-600 text-white border-emerald-700',
      icon: Clock
    },
    low: {
      label: 'LOW PRIORITY',
      bg: 'bg-slate-600 text-white border-slate-700',
      icon: Info
    }
  };

  const config = configs[p] || configs.medium;
  const IconComponent = config.icon;

  return (
    <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase border shadow-xs ${config.bg}`}>
      <IconComponent className="w-3.5 h-3.5" />
      <span>{config.label}</span>
    </span>
  );
}
