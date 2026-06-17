import { Clock, FileText, User, ArrowLeftRight } from 'lucide-react';
import type { ContractVersion } from '../../types';
import { formatDateTime, formatRelativeTime } from '../../utils/date';
import { formatFileSize } from '../../utils/file';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';

interface VersionTimelineProps {
  versions: ContractVersion[];
  currentVersionId: string | null;
  onVersionSelect: (versionId: string) => void;
  onCompare?: (version1: string, version2: string) => void;
}

export function VersionTimeline({ versions, currentVersionId, onVersionSelect, onCompare }: VersionTimelineProps) {
  return (
    <div className="space-y-4">
      {versions.slice().reverse().map((version, index) => {
        const isCurrent = version.id === currentVersionId;
        const isLatest = index === 0;

        return (
          <div key={version.id} className="relative flex gap-4">
            {index < versions.length - 1 && (
              <div className="absolute left-5 top-12 w-0.5 h-full bg-slate-200 -z-10" />
            )}

            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                isCurrent
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              <FileText className="w-5 h-5" />
            </div>

            <div
              className={`flex-1 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                isCurrent
                  ? 'border-indigo-200 bg-indigo-50'
                  : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50'
              }`}
              onClick={() => onVersionSelect(version.id)}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{version.version}</span>
                    {isLatest && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-full">
                        最新
                      </span>
                    )}
                    {isCurrent && !isLatest && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full">
                        当前查看
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500">{version.fileName}</p>
                </div>
                {onCompare && versions.length >= 2 && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (versions[0].id !== version.id) {
                        onCompare(versions[0].id, version.id);
                      }
                    }}
                    disabled={isLatest}
                  >
                    <ArrowLeftRight className="w-4 h-4 mr-1" />
                    对比
                  </Button>
                )}
              </div>

              {version.changeLog && (
                <p className="text-sm text-slate-600 mb-3 bg-slate-50 p-2 rounded">
                  {version.changeLog}
                </p>
              )}

              <div className="flex items-center gap-4 text-xs text-slate-400">
                <div className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  <Avatar
                    src={version.uploader?.avatar}
                    name={version.uploader?.name}
                    size="sm"
                    className="w-5 h-5"
                  />
                  <span>{version.uploader?.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span title={formatDateTime(version.createdAt)}>
                    {formatRelativeTime(version.createdAt)}
                  </span>
                </div>
                <div>{formatFileSize(version.fileSize)}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
