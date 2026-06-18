import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileText, User, Calendar, Building, Projector, DollarSign, Clock, AlertTriangle, Upload, Eye, Edit3, ThumbsUp, Signature, MessageSquare, Gavel } from 'lucide-react';
import { useContractStore } from '../store/useContractStore';
import { useAnnotationStore } from '../store/useAnnotationStore';
import { useAuthStore } from '../store/useAuthStore';
import { ProcessStepper } from '../components/features/ProcessStepper';
import { VersionTimeline } from '../components/features/VersionTimeline';
import { StatusBadge, UrgencyBadge } from '../components/features/StatusBadge';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { Modal } from '../components/ui/Modal';
import { Textarea } from '../components/ui/Textarea';
import { formatDate, formatDateTime, getDaysRemaining } from '../utils/date';
import { formatFileSize } from '../utils/file';
import { statusLabels } from '../utils/color';

export default function ContractDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentContract, currentVersionId, actions } = useContractStore();
  const { annotations, actions: annotationActions } = useAnnotationStore();
  const currentUser = useAuthStore((state) => state.currentUser);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFinalOpinionModal, setShowFinalOpinionModal] = useState(false);
  const [changeLog, setChangeLog] = useState('');
  const [finalOpinion, setFinalOpinion] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareVersions, setCompareVersions] = useState<{ v1: string; v2: string } | null>(null);

  useEffect(() => {
    if (id) {
      actions.fetchContract(id);
    }
    return () => {
      annotationActions.clearAnnotations();
    };
  }, [id, actions, annotationActions]);

  useEffect(() => {
    if (currentContract && currentVersionId) {
      annotationActions.fetchAnnotations(currentContract.id, currentVersionId);
      annotationActions.setCurrentVersion(currentVersionId);
    }
  }, [currentContract?.id, currentVersionId, annotationActions]);

  if (!currentContract) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mr-3" />
        加载中...
      </div>
    );
  }

  const currentVersion = currentContract.versions.find((v) => v.id === currentVersionId);
  const contractAnnotations = annotations.filter((a) => a.contractId === currentContract.id);
  const openRisks = contractAnnotations.filter((a) => a.type === 'risk' && a.status === 'open');
  const isLawyer = currentUser.role === 'lawyer' || currentUser.role === 'lead';
  const isSubmitter = currentContract.submitterId === currentUser.id;
  const canEdit = isLawyer || isSubmitter;
  const canReview = isLawyer && currentContract.status === 'reviewing';
  const canApprove = isLawyer && currentContract.status === 'revising' && openRisks.length === 0;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadVersion = async () => {
    if (!selectedFile || !changeLog.trim()) return;
    await actions.uploadVersion(currentContract.id, selectedFile, changeLog);
    setShowUploadModal(false);
    setSelectedFile(null);
    setChangeLog('');
  };

  const handleVersionSelect = (versionId: string) => {
    actions.setCurrentVersion(versionId);
  };

  const handleCompare = (v1: string, v2: string) => {
    setCompareVersions({ v1, v2 });
    setCompareMode(true);
  };

  const handleStartReview = () => {
    actions.updateStatus(currentContract.id, 'reviewing');
  };

  const handleSubmitForRevision = () => {
    actions.updateStatus(currentContract.id, 'revising');
  };

  const handleApprove = async () => {
    if (!finalOpinion.trim()) return;
    actions.setFinalOpinion(currentContract.id, finalOpinion.trim());
    setShowFinalOpinionModal(false);
    setFinalOpinion('');
  };

  const handleStartSigning = () => {
    actions.updateStatus(currentContract.id, 'signing');
    navigate(`/contracts/${currentContract.id}/signing`);
  };

  const daysRemaining = getDaysRemaining(currentContract.expectedSignDate);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/contracts')} className="p-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: "'Noto Serif SC', serif" }}>
              {currentContract.title}
            </h1>
            <StatusBadge status={currentContract.status} />
            <UrgencyBadge urgency={currentContract.urgency} />
          </div>
          <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              {currentContract.type}
            </span>
            <span className="flex items-center gap-1">
              <Building className="w-4 h-4" />
              {currentContract.department}
            </span>
            <span className="flex items-center gap-1">
              <Projector className="w-4 h-4" />
              {currentContract.project}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {currentContract.status === 'pending' && canReview && (
            <Button onClick={handleStartReview}>
              <Eye className="w-4 h-4 mr-2" />
              开始审查
            </Button>
          )}
          {currentContract.status === 'reviewing' && canReview && (
            <Link to={`/contracts/${currentContract.id}/review`}>
              <Button>
                <Edit3 className="w-4 h-4 mr-2" />
                在线审查
              </Button>
            </Link>
          )}
          {currentContract.status === 'reviewing' && isLawyer && (
            <Button variant="secondary" onClick={handleSubmitForRevision}>
              <MessageSquare className="w-4 h-4 mr-2" />
              提交修改
            </Button>
          )}
          {(currentContract.status === 'revising' || currentContract.status === 'reviewing') && isSubmitter && (
            <Button onClick={() => setShowUploadModal(true)}>
              <Upload className="w-4 h-4 mr-2" />
              上传新版本
            </Button>
          )}
          {canApprove && (
            <Button onClick={() => setShowFinalOpinionModal(true)}>
              <ThumbsUp className="w-4 h-4 mr-2" />
              出具审查意见
            </Button>
          )}
          {currentContract.status === 'approved' && (
            <Button onClick={handleStartSigning}>
              <Signature className="w-4 h-4 mr-2" />
              进入签署
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <ProcessStepper currentStatus={currentContract.status} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">基本信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide">合同金额</label>
                  <p className="text-lg font-semibold text-slate-900 mt-1">
                    ¥{currentContract.amount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide">预计签署日期</label>
                  <p className="text-lg font-semibold text-slate-900 mt-1 flex items-center gap-2">
                    {formatDate(currentContract.expectedSignDate)}
                    {daysRemaining !== null && (
                      <span
                        className={`text-sm font-normal px-2 py-0.5 rounded-full ${
                          daysRemaining <= 3
                            ? 'bg-red-100 text-red-700'
                            : daysRemaining <= 7
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {daysRemaining > 0 ? `剩余 ${daysRemaining} 天` : daysRemaining === 0 ? '今天到期' : `已逾期 ${-daysRemaining} 天`}
                      </span>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide">提交人</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Avatar
                      src={currentContract.submitter?.avatar}
                      name={currentContract.submitter?.name}
                      size="sm"
                    />
                    <span className="font-medium text-slate-700">{currentContract.submitter?.name}</span>
                    <span className="text-sm text-slate-400">{currentContract.submitter?.department}</span>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide">负责法务</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Avatar
                      src={currentContract.currentLawyer?.avatar}
                      name={currentContract.currentLawyer?.name}
                      size="sm"
                    />
                    <span className="font-medium text-slate-700">{currentContract.currentLawyer?.name}</span>
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: currentContract.currentLawyer?.color }}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide">创建时间</label>
                  <p className="font-medium text-slate-700 mt-1">
                    {formatDateTime(currentContract.createdAt)}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-wide">更新时间</label>
                  <p className="font-medium text-slate-700 mt-1">
                    {formatDateTime(currentContract.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <label className="text-xs text-slate-500 uppercase tracking-wide">业务背景说明</label>
                <p className="mt-2 text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg">
                  {currentContract.background}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">版本历史</CardTitle>
              <span className="text-sm text-slate-500">共 {currentContract.versions.length} 个版本</span>
            </CardHeader>
            <CardContent>
              <VersionTimeline
                versions={currentContract.versions}
                currentVersionId={currentVersionId}
                onVersionSelect={handleVersionSelect}
                onCompare={handleCompare}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">当前版本</CardTitle>
            </CardHeader>
            <CardContent>
              {currentVersion && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 truncate">{currentVersion.fileName}</p>
                      <p className="text-sm text-slate-500">
                        {currentVersion.version} · {formatFileSize(currentVersion.fileSize)}
                      </p>
                    </div>
                  </div>
                  <Link to={`/contracts/${currentContract.id}/review`}>
                    <Button variant="outline" className="w-full">
                      <Eye className="w-4 h-4 mr-2" />
                      查看文档
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {currentContract.finalOpinion && (
            <Card className="border-2 border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Gavel className="w-4 h-4 text-indigo-600" />
                  最终审查意见
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-4 bg-white rounded-lg border border-slate-100 shadow-sm">
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {currentContract.finalOpinion.content}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Avatar
                        src={currentContract.finalOpinion.lawyer?.avatar}
                        name={currentContract.finalOpinion.lawyer?.name}
                        size="sm"
                      />
                      <div>
                        <p className="text-sm font-medium text-slate-700">
                          {currentContract.finalOpinion.lawyer?.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {currentContract.finalOpinion.lawyer?.department}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400">
                      {formatDateTime(currentContract.finalOpinion.createdAt)}
                    </p>
                  </div>
                  {currentContract.status === 'approved' && (
                    <div className="pt-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                        <ThumbsUp className="w-3 h-3" />
                        审查通过，可进入签署流程
                      </span>
                    </div>
                  )}
                  {currentContract.status === 'revising' && (
                    <div className="pt-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                        <AlertTriangle className="w-3 h-3" />
                        需业务部门修改后重新提交
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">审查概览</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    批注总数
                  </span>
                  <span className="font-semibold text-slate-900">{contractAnnotations.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    待处理风险
                  </span>
                  <span className={`font-semibold ${openRisks.length > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {openRisks.length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    已处理
                  </span>
                  <span className="font-semibold text-slate-900">
                    {contractAnnotations.filter((a) => a.status !== 'open').length}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${contractAnnotations.length > 0
                        ? ((contractAnnotations.filter((a) => a.status !== 'open').length / contractAnnotations.length) * 100)
                        : 0}%`,
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">快捷操作</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="ghost" className="w-full justify-start">
                <FileText className="w-4 h-4 mr-2" />
                下载当前版本
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <Clock className="w-4 h-4 mr-2" />
                查看操作日志
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <User className="w-4 h-4 mr-2" />
                重新分配法务
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={showUploadModal}
        onClose={() => {
          setShowUploadModal(false);
          setSelectedFile(null);
          setChangeLog('');
        }}
        title="上传新版本"
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">选择文件</label>
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center hover:border-indigo-400 transition-colors cursor-pointer">
              <input
                type="file"
                id="file-upload"
                className="hidden"
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                {selectedFile ? (
                  <div>
                    <FileText className="w-10 h-10 mx-auto mb-2 text-indigo-500" />
                    <p className="font-medium text-slate-700">{selectedFile.name}</p>
                    <p className="text-sm text-slate-500">{formatFileSize(selectedFile.size)}</p>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-10 h-10 mx-auto mb-2 text-slate-400" />
                    <p className="text-slate-600">点击或拖拽文件到此处上传</p>
                    <p className="text-sm text-slate-400 mt-1">支持 PDF、DOC、DOCX 格式</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">修改说明</label>
            <Textarea
              value={changeLog}
              onChange={(e) => setChangeLog(e.target.value)}
              placeholder="请描述本次修改的主要内容..."
              className="min-h-[100px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowUploadModal(false);
                setSelectedFile(null);
                setChangeLog('');
              }}
            >
              取消
            </Button>
            <Button onClick={handleUploadVersion} disabled={!selectedFile || !changeLog.trim()}>
              上传
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showFinalOpinionModal}
        onClose={() => {
          setShowFinalOpinionModal(false);
          setFinalOpinion('');
        }}
        title="出具最终审查意见"
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
            <div className="flex items-center gap-2 text-emerald-700">
              <ThumbsUp className="w-5 h-5" />
              <span className="font-medium">确认合同审查通过</span>
            </div>
            <p className="text-sm text-emerald-600 mt-1">
              所有风险点已处理完毕，合同可以进入签署流程。
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">审查意见</label>
            <Textarea
              value={finalOpinion}
              onChange={(e) => setFinalOpinion(e.target.value)}
              placeholder="请输入最终审查意见..."
              className="min-h-[120px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowFinalOpinionModal(false);
                setFinalOpinion('');
              }}
            >
              取消
            </Button>
            <Button onClick={handleApprove} disabled={!finalOpinion.trim()}>
              确认出具意见
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
