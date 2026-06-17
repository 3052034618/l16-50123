import { AlertTriangle, Edit3, FilePlus, X } from 'lucide-react';
import type { AnnotationType } from '../../types';
import { annotationColors, annotationLabels } from '../../utils/color';
import { cn } from '../../lib/utils';

interface AnnotationToolbarProps {
  activeTool: AnnotationType | null;
  onToolSelect: (tool: AnnotationType | null) => void;
  onToolChange?: (tool: AnnotationType | null) => void;
  position?: { x: number; y: number };
  selectedText?: string;
}

const tools: { type: AnnotationType; icon: typeof AlertTriangle }[] = [
  { type: 'risk', icon: AlertTriangle },
  { type: 'suggestion', icon: Edit3 },
  { type: 'supplement', icon: FilePlus },
];

export function AnnotationToolbar({
  activeTool,
  onToolSelect,
  onToolChange,
  position,
  selectedText,
}: AnnotationToolbarProps) {
  const handleToolSelect = (tool: AnnotationType | null) => {
    onToolSelect(tool);
    onToolChange?.(tool);
  };
  const style = position
    ? {
        left: `${position.x}px`,
        top: `${position.y - 60}px`,
      }
    : undefined;

  return (
    <div
      className={cn(
        'fixed z-50 flex items-center gap-1 p-1 bg-white rounded-lg shadow-xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150',
        position ? 'absolute' : ''
      )}
      style={style}
    >
      {selectedText && (
        <div className="px-2 py-1 text-xs text-slate-500 max-w-[200px] truncate border-r border-slate-200 mr-1">
          已选择: "{selectedText.slice(0, 20)}..."
        </div>
      )}
      {tools.map(({ type, icon: Icon }) => {
        const colors = annotationColors[type];
        const isActive = activeTool === type;

        return (
          <button
            key={type}
            onClick={() => handleToolSelect(isActive ? null : type)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200',
              isActive
                ? `${colors.light} ${colors.text} shadow-inner`
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <Icon className="w-4 h-4" />
            {annotationLabels[type]}
          </button>
        );
      })}
      <div className="w-px h-6 bg-slate-200 mx-1" />
      <button
        onClick={() => handleToolSelect(null)}
        className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

interface AnnotationTypeSelectorProps {
  onSelect: (type: AnnotationType) => void;
  onCancel: () => void;
}

export function AnnotationTypeSelector({ onSelect, onCancel }: AnnotationTypeSelectorProps) {
  return (
    <div className="flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-200">
      <span className="text-sm text-slate-500">选择标注类型:</span>
      {tools.map(({ type, icon: Icon }) => {
        const colors = annotationColors[type];
        return (
          <button
            key={type}
            onClick={() => onSelect(type)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${colors.light} ${colors.text} hover:shadow-md hover:-translate-y-0.5`}
          >
            <Icon className="w-4 h-4" />
            {annotationLabels[type]}
          </button>
        );
      })}
      <button
        onClick={onCancel}
        className="px-3 py-2 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
      >
        取消
      </button>
    </div>
  );
}
