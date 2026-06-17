import { Check, FileText, Search, Edit, ThumbsUp, Signature, Archive } from 'lucide-react';
import type { ContractStatus } from '../../types';
import { statusLabels } from '../../utils/color';

interface ProcessStepperProps {
  currentStatus: ContractStatus;
}

const steps: { status: ContractStatus; label: string; icon: typeof FileText }[] = [
  { status: 'pending', label: '待分配', icon: FileText },
  { status: 'reviewing', label: '审查中', icon: Search },
  { status: 'revising', label: '修改中', icon: Edit },
  { status: 'approved', label: '审查通过', icon: ThumbsUp },
  { status: 'signing', label: '签署中', icon: Signature },
  { status: 'completed', label: '已完成', icon: Archive },
];

export function ProcessStepper({ currentStatus }: ProcessStepperProps) {
  const currentIndex = steps.findIndex((s) => s.status === currentStatus);

  const getStatus = (index: number) => {
    if (index < currentIndex) return 'completed';
    if (index === currentIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="flex items-center justify-between w-full">
      {steps.map((step, index) => {
        const status = getStatus(index);
        const Icon = step.icon;

        return (
          <div key={step.status} className="flex flex-col items-center flex-1 relative">
            {index < steps.length - 1 && (
              <div
                className={`absolute top-5 left-1/2 w-full h-0.5 ${
                  status === 'completed' ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            )}
            <div
              className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                status === 'completed'
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                  : status === 'current'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 ring-4 ring-indigo-100'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              {status === 'completed' ? (
                <Check className="w-5 h-5" />
              ) : (
                <Icon className="w-5 h-5" />
              )}
            </div>
            <span
              className={`mt-2 text-xs font-medium text-center ${
                status === 'current'
                  ? 'text-indigo-600'
                  : status === 'completed'
                  ? 'text-emerald-600'
                  : 'text-slate-400'
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
