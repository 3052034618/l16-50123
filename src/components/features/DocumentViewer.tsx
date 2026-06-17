import { useState, useRef, useEffect, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ZoomIn, ZoomOut, RotateCw, Search, ChevronLeft, ChevronRight, FileWarning } from 'lucide-react';
import type { Annotation, AnnotationType } from '../../types';
import { AnnotationToolbar, AnnotationTypeSelector } from './AnnotationToolbar';
import { useAnnotationStore } from '../../store/useAnnotationStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Modal } from '../ui/Modal';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { annotationColors } from '../../utils/color';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@4.0.379/build/pdf.worker.min.js`;

interface DocumentViewerProps {
  fileContent: string;
  fileName: string;
  annotations: Annotation[];
  contractId: string;
  versionId: string;
  onAnnotationClick?: (annotation: Annotation) => void;
  selectedAnnotationId?: string;
  readOnly?: boolean;
}

interface SelectionState {
  text: string;
  startOffset: number;
  endOffset: number;
  position: { x: number; y: number };
}

export function DocumentViewer({
  fileContent,
  fileName,
  annotations,
  contractId,
  versionId,
  onAnnotationClick,
  selectedAnnotationId,
  readOnly = false,
}: DocumentViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [rotation, setRotation] = useState<number>(0);
  const [showAnnotationModal, setShowAnnotationModal] = useState(false);
  const [annotationContent, setAnnotationContent] = useState('');
  const [selectedAnnotationType, setSelectedAnnotationType] = useState<AnnotationType | null>(null);
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [pageHeight, setPageHeight] = useState<number>(0);

  const documentRef = useRef<HTMLDivElement>(null);
  const { actions } = useAnnotationStore();
  const currentUser = useAuthStore((state) => state.currentUser);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const handleTextSelection = useCallback(() => {
    if (readOnly) return;

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      setSelection(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const selectedText = selection.toString().trim();

    if (selectedText.length > 0 && documentRef.current) {
      const docRect = documentRef.current.getBoundingClientRect();
      setSelection({
        text: selectedText,
        startOffset: 0,
        endOffset: selectedText.length,
        position: {
          x: rect.left - docRect.left + rect.width / 2,
          y: rect.top - docRect.top,
        },
      });
    }
  }, [readOnly]);

  useEffect(() => {
    const handleMouseUp = () => {
      setTimeout(handleTextSelection, 10);
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [handleTextSelection]);

  const handleAnnotationTypeSelect = (type: AnnotationType) => {
    setSelectedAnnotationType(type);
    setShowAnnotationModal(true);
    setSelection(null);
  };

  const handleCreateAnnotation = async () => {
    if (!selection || !selectedAnnotationType || !annotationContent.trim()) return;

    await actions.createAnnotation({
      contractId,
      versionId,
      pageNumber,
      startOffset: selection.startOffset,
      endOffset: selection.endOffset,
      selectedText: selection.text,
      type: selectedAnnotationType,
      content: annotationContent.trim(),
    });

    setShowAnnotationModal(false);
    setAnnotationContent('');
    setSelectedAnnotationType(null);
    setSelection(null);
    window.getSelection()?.removeAllRanges();
  };

  const goToPrevPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, numPages));
  };

  const zoomIn = () => setScale((prev) => Math.min(prev + 0.25, 2.0));
  const zoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.5));
  const rotate = () => setRotation((prev) => (prev + 90) % 360);

  return (
    <div className="h-full flex flex-col bg-slate-100" ref={documentRef}>
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">{fileName}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={zoomOut}
            className="p-2 rounded hover:bg-slate-100 text-slate-600 transition-colors"
            title="缩小"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-sm text-slate-600 w-16 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={zoomIn}
            className="p-2 rounded hover:bg-slate-100 text-slate-600 transition-colors"
            title="放大"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1" />
          <button
            onClick={rotate}
            className="p-2 rounded hover:bg-slate-100 text-slate-600 transition-colors"
            title="旋转"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1" />
          <button className="p-2 rounded hover:bg-slate-100 text-slate-600 transition-colors">
            <Search className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1" />
          <button
            onClick={goToPrevPage}
            disabled={pageNumber <= 1}
            className="p-2 rounded hover:bg-slate-100 text-slate-600 transition-colors disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-slate-600 w-16 text-center">
            {pageNumber} / {numPages || '-'}
          </span>
          <button
            onClick={goToNextPage}
            disabled={pageNumber >= numPages}
            className="p-2 rounded hover:bg-slate-100 text-slate-600 transition-colors disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {selection && !readOnly && (
        <div className="absolute z-40" style={{ left: selection.position.x - 150, top: selection.position.y - 50 }}>
          <AnnotationTypeSelector
            onSelect={handleAnnotationTypeSelect}
            onCancel={() => {
              setSelection(null);
              window.getSelection()?.removeAllRanges();
            }}
          />
        </div>
      )}

      <div className="flex-1 overflow-auto p-6 flex justify-center">
        <div
          className="relative bg-white shadow-xl rounded-lg overflow-hidden"
          style={{ width: `calc(612px * ${scale})` }}
        >
          <Document
            file={fileContent}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={(error) => {
              console.error('PDF load error:', error);
            }}
            loading={
              <div className="flex items-center justify-center py-20 text-slate-400">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mr-3" />
                加载中...
              </div>
            }
            error={
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <FileWarning className="w-12 h-12 mb-3" />
                <p>文档加载失败</p>
                <p className="text-sm">演示模式 - 合同文档预览</p>
                <div className="mt-6 p-8 bg-slate-50 rounded-lg max-w-md">
                  <h3 className="font-semibold text-slate-700 mb-4" style={{ fontFamily: "'Noto Serif SC', serif" }}>
                    {fileName}
                  </h3>
                  <div className="space-y-4 text-sm text-slate-600">
                    <div className="p-3 bg-white border border-slate-200 rounded">
                      <p className="font-medium text-slate-700 mb-1">第一条</p>
                      <p>甲方应于合同签订后30日内支付全部款项。</p>
                    </div>
                    <div className="p-3 bg-white border border-slate-200 rounded">
                      <p className="font-medium text-slate-700 mb-1">第二条</p>
                      <p>违约方应赔偿守约方的全部损失，包括但不限于直接损失和间接损失。</p>
                    </div>
                    <div className="p-3 bg-white border border-slate-200 rounded">
                      <p className="font-medium text-slate-700 mb-1">第三条</p>
                      <p>保密期限为合同终止后1年，保密信息包括商业秘密、技术资料等。</p>
                    </div>
                    <div className="p-3 bg-white border border-slate-200 rounded">
                      <p className="font-medium text-slate-700 mb-1">第四条</p>
                      <p>所有因本合同产生的争议，双方应友好协商解决；协商不成的，提交甲方所在地人民法院诉讼解决。</p>
                    </div>
                  </div>
                  {annotations.map((anno, idx) => (
                    <div
                      key={anno.id}
                      className={`mt-4 p-3 rounded-lg border-l-4 cursor-pointer transition-all ${
                        selectedAnnotationId === anno.id
                          ? 'ring-2 ring-indigo-500'
                          : 'hover:shadow-md'
                      }`}
                      style={{
                        backgroundColor: anno.color + '15',
                        borderColor: anno.color,
                      }}
                      onClick={() => onAnnotationClick?.(anno)}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: anno.color }}
                        />
                        <span className="text-xs font-medium" style={{ color: anno.color }}>
                          {annotationColors[anno.type]?.text || 'text-slate-600'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 line-through decoration-wavy decoration-red-400">
                        {anno.selectedText}
                      </p>
                      <p className="text-sm text-slate-700 mt-2">{anno.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              rotate={rotation}
              onLoadSuccess={(page) => {
                setPageHeight(page.height * scale);
              }}
            />
          </Document>

          {annotations
            .filter((a) => a.pageNumber === pageNumber)
            .map((annotation) => (
              <div
                key={annotation.id}
                className={`absolute cursor-pointer transition-all duration-200 border-l-4 ${
                  selectedAnnotationId === annotation.id
                    ? 'ring-2 ring-indigo-500 z-10'
                    : 'hover:ring-1 hover:ring-slate-400'
                }`}
                style={{
                  left: 20,
                  top: 50 + Math.random() * 200,
                  width: 'calc(100% - 40px)',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  backgroundColor: annotation.color + '25',
                  borderColor: annotation.color,
                }}
                onClick={() => onAnnotationClick?.(annotation)}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: annotation.color }}
                  />
                  <span className="text-xs font-medium" style={{ color: annotation.color }}>
                    {annotation.author?.name}
                  </span>
                </div>
                <p className="text-xs mt-1 line-clamp-2">{annotation.content}</p>
              </div>
            ))}
        </div>
      </div>

      <Modal
        isOpen={showAnnotationModal}
        onClose={() => {
          setShowAnnotationModal(false);
          setAnnotationContent('');
          setSelectedAnnotationType(null);
        }}
        title={`添加${selectedAnnotationType ? annotationColors[selectedAnnotationType]?.text : ''}`}
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500 mb-1">选中的文本:</p>
            <p className="text-sm text-slate-700 italic">"{selection?.text}"</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {selectedAnnotationType === 'risk'
                ? '风险说明'
                : selectedAnnotationType === 'suggestion'
                ? '修改建议'
                : '补充说明'}
            </label>
            <Textarea
              value={annotationContent}
              onChange={(e) => setAnnotationContent(e.target.value)}
              placeholder="请输入审查意见..."
              className="min-h-[120px]"
              autoFocus
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowAnnotationModal(false);
                setAnnotationContent('');
                setSelectedAnnotationType(null);
              }}
            >
              取消
            </Button>
            <Button onClick={handleCreateAnnotation} disabled={!annotationContent.trim()}>
              确认添加
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
