import { useState } from 'react';
import { Filter, CheckCircle, XCircle, MessageSquare, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import type { Annotation, AnnotationType } from '../../types';
import { AnnotationBadge } from './StatusBadge';
import { DiscussionThread } from './DiscussionThread';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { useAnnotationStore } from '../../store/useAnnotationStore';
import { formatRelativeTime } from '../../utils/date';
import { annotationLabels } from '../../utils/color';

interface AnnotationPanelProps {
  annotations: Annotation[];
  contractUsers?: { id: string; name: string }[];
  onAnnotationClick?: (annotation: Annotation) => void;
  selectedAnnotationId?: string;
}

export function AnnotationPanel({
  annotations,
  contractUsers = [],
  onAnnotationClick,
  selectedAnnotationId,
}: AnnotationPanelProps) {
  const { actions } = useAnnotationStore();
  const [filterType, setFilterType] = useState<AnnotationType | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredAnnotations =
    filterType === 'all'
      ? annotations
      : annotations.filter((a) => a.type === filterType);

  const typeCounts: Record<string, number> = {
    all: annotations.length,
    risk: annotations.filter((a) => a.type === 'risk').length,
    suggestion: annotations.filter((a) => a.type === 'suggestion').length,
    supplement: annotations.filter((a) => a.type === 'supplement').length,
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            批注列表
            <span className="text-sm font-normal text-slate-400">({annotations.length})</span>
          </h3>
        </div>

        <div className="flex gap-1">
          {(['all', 'risk', 'suggestion', 'supplement'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
                filterType === type
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {type === 'all' ? '全部' : annotationLabels[type]}
              <span className="ml-1">({typeCounts[type]})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredAnnotations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
            <Filter className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm">暂无批注</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredAnnotations.map((annotation) => {
              const isExpanded = expandedId === annotation.id;
              const isSelected = selectedAnnotationId === annotation.id;

              return (
                <div
                  key={annotation.id}
                  className={`p-4 cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-indigo-50 border-l-4 border-indigo-600'
                      : 'hover:bg-slate-50 border-l-4 border-transparent'
                  }`}
                  onClick={() => onAnnotationClick?.(annotation)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <AnnotationBadge type={annotation.type} status={annotation.status} />
                        <span className="text-xs text-slate-400">
                          第 {annotation.pageNumber} 页
                        </span>
                      </div>

                      <div
                        className={`text-sm ${
                          annotation.status !== 'open' ? 'line-through opacity-60' : ''
                        }`}
                      >
                        <p className="font-medium text-slate-800 mb-1">{annotation.content}</p>
                        <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded mb-2 line-clamp-2">
                          "{annotation.selectedText}"
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Avatar
                          src={annotation.author?.avatar}
                          name={annotation.author?.name}
                          size="sm"
                          className="w-5 h-5"
                        />
                        <span>{annotation.author?.name}</span>
                        <span>·</span>
                        <span>{formatRelativeTime(annotation.createdAt)}</span>
                        {annotation.discussions.length > 0 && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {annotation.discussions.length}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-1">
                      {annotation.status === 'open' && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              actions.resolveAnnotation(annotation.id);
                            }}
                            className="h-7 w-7 p-0 text-emerald-600 hover:bg-emerald-50"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              actions.rejectAnnotation(annotation.id);
                            }}
                            className="h-7 w-7 p-0 text-red-600 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpand(annotation.id);
                        }}
                        className="h-7 w-7 p-0"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                      <DiscussionThread
                        discussions={annotation.discussions}
                        onAddDiscussion={(content, mentions) =>
                          actions.addDiscussion(annotation.id, content, mentions)
                        }
                        contractUsers={contractUsers}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
