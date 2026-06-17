import type { ContractStatus, ContractUrgency, AnnotationType, AnnotationStatus } from '../../types';
import { statusColors, statusLabels, urgencyColors, urgencyLabels, annotationColors, annotationLabels } from '../../utils/color';

interface StatusBadgeProps {
  status: ContractStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colors = statusColors[status];
  const label = statusLabels[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} animate-pulse`} />
      {label}
    </span>
  );
}

interface UrgencyBadgeProps {
  urgency: ContractUrgency;
}

export function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  const colors = urgencyColors[urgency];
  const label = urgencyLabels[urgency];

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${colors.bg} ${colors.text}`}>
      {label}
    </span>
  );
}

interface AnnotationBadgeProps {
  type: AnnotationType;
  status?: AnnotationStatus;
}

export function AnnotationBadge({ type, status }: AnnotationBadgeProps) {
  const colors = annotationColors[type];
  const label = annotationLabels[type];

  const statusColorsMap = {
    open: '',
    resolved: 'opacity-60 line-through',
    rejected: 'opacity-40 line-through',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${colors.light} ${colors.text} ${status ? statusColorsMap[status] : ''}`}
    >
      <span className={`w-2 h-2 rounded-full ${colors.bg}`} />
      {label}
    </span>
  );
}
