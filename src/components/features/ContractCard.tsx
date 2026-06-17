import { Link } from 'react-router-dom';
import { Clock, DollarSign, User, Calendar, AlertTriangle } from 'lucide-react';
import type { Contract } from '../../types';
import { Card } from '../ui/Card';
import { StatusBadge, UrgencyBadge } from './StatusBadge';
import { formatDate, formatRelativeTime, getDaysRemaining, isOverdue } from '../../utils/date';
import { Avatar } from '../ui/Avatar';

interface ContractCardProps {
  contract: Contract;
}

export function ContractCard({ contract }: ContractCardProps) {
  const daysRemaining = getDaysRemaining(contract.expectedSignDate);
  const overdue = isOverdue(contract.expectedSignDate);

  return (
    <Card className="p-5 hover:shadow-lg transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <StatusBadge status={contract.status} />
            <UrgencyBadge urgency={contract.urgency} />
          </div>
          <Link
            to={`/contracts/${contract.id}`}
            className="text-lg font-semibold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-2"
            style={{ fontFamily: "'Noto Serif SC', serif" }}
          >
            {contract.title}
          </Link>
        </div>
      </div>

      <p className="text-sm text-slate-500 mb-4 line-clamp-2">{contract.background}</p>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <DollarSign className="w-4 h-4 text-slate-400" />
          <span>¥{contract.amount.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>{contract.type}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <User className="w-4 h-4 text-slate-400" />
          <span>{contract.department}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Clock className="w-4 h-4 text-slate-400" />
          <span>{formatRelativeTime(contract.createdAt)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <div className="flex items-center gap-3">
          <Avatar
            src={contract.currentLawyer?.avatar}
            name={contract.currentLawyer?.name}
            size="sm"
          />
          <div>
            <p className="text-sm font-medium text-slate-700">{contract.currentLawyer?.name}</p>
            <p className="text-xs text-slate-400">负责法务</p>
          </div>
        </div>
        <div className="text-right">
          <div
            className={`flex items-center gap-1 text-sm font-medium ${
              overdue ? 'text-red-600' : daysRemaining <= 3 ? 'text-amber-600' : 'text-slate-600'
            }`}
          >
            {overdue && <AlertTriangle className="w-4 h-4" />}
            {formatDate(contract.expectedSignDate)}
          </div>
          <p className="text-xs text-slate-400">
            {overdue ? `已逾期 ${Math.abs(daysRemaining)} 天` : `剩余 ${daysRemaining} 天`}
          </p>
        </div>
      </div>
    </Card>
  );
}
