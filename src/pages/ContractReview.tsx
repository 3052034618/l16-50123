import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Users, CheckCircle, MessageSquare, Eye, FileText } from 'lucide-react';
import { useContractStore } from '../store/useContractStore';
import { useAnnotationStore } from '../store/useAnnotationStore';
import { useAuthStore } from '../store/useAuthStore';
import { DocumentViewer } from '../components/features/DocumentViewer';
import { AnnotationPanel } from '../components/features/AnnotationPanel';
import { AnnotationToolbar } from '../components/features/AnnotationToolbar';
import { StatusBadge } from '../components/features/StatusBadge';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import type { Annotation } from '../types';

export default function ContractReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentContract, currentVersionId, actions: contractActions } = useContractStore();
  const { annotations, selectedAnnotation, activeAnnotationTool, actions: annotationActions } = useAnnotationStore();
  const currentUser = useAuthStore((state) => state.currentUser);
  const [showReviewSummary, setShowReviewSummary] = useState(false);

  useEffect(() => {
    if (id) {
      contractActions.fetchContract(id);
      annotationActions.fetchAnnotations(id);
    }
    return () => {
      annotationActions.clearAnnotations();
      annotationActions.setActiveAnnotationTool(null);
      annotationActions.setSelectedAnnotation(null);
    };
  }, [id, contractActions, annotationActions]);

  useEffect(() => {
    if (currentContract && currentVersionId) {
      annotationActions.setCurrentVersion(currentVersionId);
    }
  }, [currentContract, currentVersionId, annotationActions]);

  const contractAnnotations = useMemo(() => {
    if (!currentContract) return [];
    return annotations.filter(
      (a) => a.contractId === currentContract.id && a.versionId === currentVersionId
    );
  }, [annotations, currentContract, currentVersionId]);

  const currentVersion = currentContract?.versions.find((v) => v.id === currentVersionId);

  const contractUsers = useMemo(() => {
    const users = new Map<string, { id: string; name: string }>();
    if (currentContract?.submitter) {
      users.set(currentContract.submitter.id, {
        id: currentContract.submitter.id,
        name: currentContract.submitter.name,
      });
    }
    if (currentContract?.currentLawyer) {
      users.set(currentContract.currentLawyer.id, {
        id: currentContract.currentLawyer.id,
        name: currentContract.currentLawyer.name,
      });
    }
    contractAnnotations.forEach((a) => {
      if (a.author) {
        users.set(a.author.id, { id: a.author.id, name: a.author.name });
      }
    });
    return Array.from(users.values());
  }, [currentContract, contractAnnotations]);

  const isLawyer = currentUser.role === 'lawyer' || currentUser.role === 'lead';
  const readOnly = !isLawyer || currentContract?.status !== 'reviewing';

  const handleAnnotationClick = (annotation: Annotation) => {
    annotationActions.setSelectedAnnotation(annotation);
  };

  const handleCompleteReview = () => {
    setShowReviewSummary(true);
  };

  const handleSubmitRevision = () => {
    if (currentContract) {
      contractActions.updateStatus(currentContract.id, 'revising');
      setShowReviewSummary(false);
      navigate(`/contracts/${currentContract.id}`);
    }
  };

  if (!currentContract || !currentVersion) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mr-3" />
        加载中...
      </div>
    );
  }

  const openRisks = contractAnnotations.filter((a) => a.type === 'risk' && a.status === 'open');
  const openSuggestions = contractAnnotations.filter((a) => a.type === 'suggestion' && a.status === 'open');
  const openSupplements = contractAnnotations.filter((a) => a.type === 'supplement' && a.status === 'open');

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(`/contracts/${currentContract.id}`)} className="p-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-slate-900" style={{ fontFamily: "'Noto Serif SC', serif" }}>
                {currentContract.title}
              </h1>
              <StatusBadge status={currentContract.status} />
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {currentVersion.version} · {currentVersion.fileName}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-slate-400" />
              <span className="text-slate-600">批注 {contractAnnotations.length}</span>
            </div>
            {openRisks.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-red-600">风险 {openRisks.length}</span>
              </div>
            )}
          </div>

          <div className="w-px h-6 bg-slate-200" />

          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {[currentContract.submitter, currentContract.currentLawyer].map(
                (user) =>
                  user && (
                    <Avatar
                      key={user.id}
                      src={user.avatar}
                      name={user.name}
                      size="sm"
                      className="ring-2 ring-white"
                    />
                )
              )}
            </div>
          </div>

          <div className="w-px h-6 bg-slate-200" />

          {isLawyer && !readOnly && (
            <Button onClick={handleCompleteReview}>
              <CheckCircle className="w-4 h-4 mr-2" />
              完成审查
            </Button>
          )}
        </div>
      </div>

      {!readOnly && (
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-200">
          <AnnotationToolbar
            activeTool={activeAnnotationTool}
            onToolSelect={annotationActions.setActiveAnnotationTool}
            onToolChange={annotationActions.setActiveAnnotationTool}
          />
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <DocumentViewer
            fileContent={currentVersion.fileContent}
            fileName={currentVersion.fileName}
            annotations={contractAnnotations}
            contractId={currentContract.id}
            versionId={currentVersionId!}
            onAnnotationClick={handleAnnotationClick}
            selectedAnnotationId={selectedAnnotation?.id}
            readOnly={readOnly}
          />
        </div>

        <div className="w-80 border-l border-slate-200 bg-white">
          <AnnotationPanel
            annotations={contractAnnotations}
            contractUsers={contractUsers}
            onAnnotationClick={handleAnnotationClick}
            selectedAnnotationId={selectedAnnotation?.id}
          />
        </div>
      </div>

      {showReviewSummary && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600">
              <h2 className="text-lg font-semibold text-white">审查完成确认</h2>
              <p className="text-sm text-indigo-100 mt-1">请确认审查意见后提交给业务部门修改</p>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-red-50 rounded-xl">
                  <div className="text-2xl font-bold text-red-600">{openRisks.length}</div>
                  <div className="text-sm text-red-600 mt-1">风险提示</div>
                </div>
                <div className="text-center p-4 bg-amber-50 rounded-xl">
                  <div className="text-2xl font-bold text-amber-600">{openSuggestions.length}</div>
                  <div className="text-sm text-amber-600 mt-1">修改建议</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-xl">
                  <div className="text-2xl font-bold text-blue-600">{openSupplements.length}</div>
                  <div className="text-sm text-blue-600 mt-1">需补充</div>
                </div>
              </div>

              {contractAnnotations.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-slate-700 mb-3">审查人员</h3>
                  <div className="space-y-2">
                    {Array.from(new Set(contractAnnotations.map((a) => a.authorId)))
                    .map((authorId) =>
                      contractAnnotations.find((a) => a.authorId === authorId)?.author
                    )
                    .filter(Boolean)
                    .map((author) => (
                      <div key={author!.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar src={author!.avatar} name={author!.name} size="sm" />
                          <span className="font-medium text-slate-700">{author!.name}</span>
                        </div>
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: author!.color }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {openRisks.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-slate-700 mb-3">主要风险点</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {openRisks.slice(0, 5).map((risk) => (
                      <div
                        key={risk.id}
                        className="p-3 bg-red-50 rounded-lg border border-red-100"
                      >
                        <div className="flex items-start gap-2">
                          <div
                            className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                            style={{ backgroundColor: risk.color }}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-800">{risk.content}</p>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                              "{risk.selectedText}"
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowReviewSummary(false)}>
                  返回继续审查
                </Button>
                <Button onClick={handleSubmitRevision}>
                  <ArrowRight className="w-4 h-4 mr-2" />
                  提交修改意见
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
