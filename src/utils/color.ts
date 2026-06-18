import type { AnnotationType, ContractStatus, ContractUrgency } from '../types';
import type { UserRole } from '../types/user';

export const annotationColors: Record<AnnotationType, { bg: string; text: string; border: string; light: string; label: string }> = {
  risk: {
    bg: 'bg-red-500',
    text: 'text-red-600',
    border: 'border-red-500',
    light: 'bg-red-50',
    label: '风险提示'
  },
  suggestion: {
    bg: 'bg-amber-500',
    text: 'text-amber-600',
    border: 'border-amber-500',
    light: 'bg-amber-50',
    label: '建议修改'
  },
  supplement: {
    bg: 'bg-blue-500',
    text: 'text-blue-600',
    border: 'border-blue-500',
    light: 'bg-blue-50',
    label: '需补充'
  }
};

export const annotationLabels: Record<AnnotationType, string> = {
  risk: '风险提示',
  suggestion: '建议修改',
  supplement: '需补充'
};

export const statusColors: Record<ContractStatus, { bg: string; text: string; dot: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' },
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  reviewing: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  revising: { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500' },
  approved: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
  signing: { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500' },
  completed: { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  archived: { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' }
};

export const statusLabels: Record<ContractStatus, string> = {
  draft: '草稿',
  pending: '待分配',
  reviewing: '审查中',
  revising: '修改中',
  approved: '审查通过',
  signing: '签署中',
  completed: '已完成',
  archived: '已归档'
};

export const urgencyColors: Record<ContractUrgency, { bg: string; text: string }> = {
  normal: { bg: 'bg-gray-100', text: 'text-gray-600' },
  urgent: { bg: 'bg-orange-100', text: 'text-orange-700' },
  critical: { bg: 'bg-red-100', text: 'text-red-700' }
};

export const urgencyLabels: Record<ContractUrgency, string> = {
  normal: '普通',
  urgent: '紧急',
  critical: '特急'
};

export const hexToRgba = (hex: string, alpha: number = 0.3): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const roleLabels: Record<UserRole, string> = {
  business: '业务人员',
  lawyer: '法务人员',
  lead: '法务主管',
  admin: '系统管理员',
};

export const departmentLabels = [
  '技术部',
  '市场部',
  '销售部',
  '人力资源部',
  '财务部',
  '法务部',
  '运营部',
  '产品部',
];
