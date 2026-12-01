import React from 'react';
import type { SensorStatus, AlertSeverity, FarmStatus } from '../types';

type Status = SensorStatus | AlertSeverity | FarmStatus;

const config: Record<string, { color: string; dot: string; label: string }> = {
  NORMAL:        { color: 'bg-green-100 text-green-800',  dot: 'bg-green-500',  label: 'Normal' },
  HEALTHY:       { color: 'bg-green-100 text-green-800',  dot: 'bg-green-500',  label: 'Healthy' },
  MONITORING:    { color: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-500', label: 'Monitoring' },
  WARNING:       { color: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-500', label: 'Warning' },
  PEST_DETECTED: { color: 'bg-red-100 text-red-800',      dot: 'bg-red-500',    label: 'Pest Detected' },
  CRITICAL:      { color: 'bg-red-100 text-red-800',      dot: 'bg-red-500',    label: 'Critical' },
  OFFLINE:       { color: 'bg-gray-100 text-gray-600',    dot: 'bg-gray-400',   label: 'Offline' },
};

interface Props {
  status: Status;
  size?: 'sm' | 'md';
}

const StatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
  const c = config[status] ?? config['NORMAL'];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${c.color} ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'}`}>
      <span className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0`}></span>
      {c.label}
    </span>
  );
};

export default StatusBadge;
