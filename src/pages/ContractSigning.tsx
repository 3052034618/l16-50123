import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Signature, CheckCircle, RotateCcw, User, Calendar, FileText, Save, Download, Archive } from 'lucide-react';
import { useContractStore } from '../store/useContractStore';
import { useAuthStore } from '../store/useAuthStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { StatusBadge } from '../components/features/StatusBadge';
import { ProcessStepper } from '../components/features/ProcessStepper';
import { formatDate, formatDateTime } from '../utils/date';
import SignatureCanvas from 'react-signature-canvas';

export default function ContractSigning() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentContract, actions } = useContractStore();
  const currentUser = useAuthStore((state) => state.currentUser);
  const { updateSignature } = useAuthStore((state) => state.actions);
  const [signingStep, setSigningStep] = useState<'preview' | 'sign' | 'complete'>('preview');
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const sigCanvasRef = useRef<SignatureCanvas>(null);
  const [signatures, setSignatures] = useState<Array<{ signerId: string; signerName: string; signatureData: string; signedAt: string }>>([]);

  useEffect(() => {
    if (id) {
      actions.fetchContract(id);
    }
  }, [id, actions]);

  useEffect(() => {
    if (currentContract) {
      const existingSignatures = actions.getSignaturesForContract(currentContract.id);
      setSignatures(existingSignatures);
      if (existingSignatures.length > 0 && currentContract.status !== 'completed') {
        actions.updateStatus(currentContract.id, 'signing');
      }
    }
  }, [currentContract, actions]);

  useEffect(() => {
    if (currentUser.signatureData) {
      setSignatureData(currentUser.signatureData);
    }
  }, [currentUser]);

  if (!currentContract) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full mr-3" />
        加载中...
      </div>
    );
  }

  const currentVersion = currentContract.versions[currentContract.versions.length - 1];
  const hasSigned = signatures.some((s) => s.signerId === currentUser.id);
  const isSubmitter = currentContract.submitterId === currentUser.id;
  const isLawyer = currentContract.currentLawyerId === currentUser.id;
  const canSign = !hasSigned && (isSubmitter || isLawyer);

  const handleBeginSign = () => {
    setSigningStep('sign');
  };

  const handleClear = () => {
    sigCanvasRef.current?.clear();
    setIsDrawing(false);
  };

  const handleSaveSignature = () => {
    if (sigCanvasRef.current && !sigCanvasRef.current.isEmpty()) {
      const data = sigCanvasRef.current.toDataURL('image/png');
      setSignatureData(data);
      updateSignature(data);
      setIsDrawing(true);
    }
  };

  const handleSign = () => {
    if (!signatureData) return;

    actions.addSignature({
      contractId: currentContract.id,
      signerId: currentUser.id,
      signerName: currentUser.name,
      signatureData,
      position: { x: 100, y: 700, page: 1 },
    });

    const newSignature = {
      signerId: currentUser.id,
      signerName: currentUser.name,
      signatureData,
      signedAt: new Date().toISOString(),
    };

    const updatedSignatures = [...signatures, newSignature];
    setSignatures(updatedSignatures);

    const allSigned =
      updatedSignatures.some((s) => s.signerId === currentContract.submitterId) &&
      updatedSignatures.some((s) => s.signerId === currentContract.currentLawyerId);

    if (allSigned) {
      actions.updateStatus(currentContract.id, 'completed');
      setSigningStep('complete');
    } else {
      setSigningStep('preview');
    }
  };

  const handleArchive = () => {
    actions.updateStatus(currentContract.id, 'archived');
    navigate('/contracts');
  };

  const handleDownload = () => {
    if (signatureData) {
      const link = document.createElement('a');
      link.download = `${currentContract.title}-签名.png`;
      link.href = signatureData;
      link.click();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(`/contracts/${currentContract.id}`)} className="p-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: "'Noto Serif SC', serif" }}>
              {currentContract.title}
            </h1>
            <StatusBadge status={currentContract.status} />
          </div>
          <p className="text-sm text-slate-500 mt-1">电子签署流程</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <ProcessStepper currentStatus={currentContract.status} />
        </CardContent>
      </Card>

      {signingStep === 'preview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">合同预览</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 rounded-lg p-8 min-h-[500px]">
                  <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-lg p-8 border border-slate-200">
                    <h2 className="text-2xl font-bold text-center mb-8" style={{ fontFamily: "'Noto Serif SC', serif" }}>
                      {currentContract.title}
                    </h2>
                    <div className="text-sm text-slate-600 space-y-4 leading-relaxed">
                      <div>
                        <p className="font-medium text-slate-700 mb-2">甲方：</p>
                        <p className="text-slate-600">{currentContract.department}（业务部门）</p>
                      </div>
                      <div>
                        <p className="font-medium text-slate-700 mb-2">乙方：</p>
                        <p className="text-slate-600">__________________</p>
                      </div>
                      <div className="border-t border-slate-200 pt-4 mt-4">
                        <p className="font-medium text-slate-700 mb-2">第一条 合同内容</p>
                        <p>{currentContract.background}</p>
                      </div>
                      <div>
                        <p className="font-medium text-slate-700 mb-2">第二条 合同金额</p>
                        <p>人民币：¥{currentContract.amount.toLocaleString()} 元整</p>
                      </div>
                      <div>
                        <p className="font-medium text-slate-700 mb-2">第三条 签署日期</p>
                        <p>本合同应于 {formatDate(currentContract.expectedSignDate)} 前签署完成。</p>
                      </div>
                    </div>

                    <div className="mt-12 pt-8 border-t border-slate-200">
                      <h3 className="text-sm font-medium text-slate-700 mb-6">签署页</h3>
                      <div className="grid grid-cols-2 gap-8">
                        <div>
                          <p className="text-sm text-slate-600 mb-2">甲方（业务部门）</p>
                          <div className="h-24 border-b-2 border-slate-300 flex items-end justify-center pb-2">
                            {signatures.find((s) => s.signerId === currentContract.submitterId) ? (
                              <img
                                src={signatures.find((s) => s.signerId === currentContract.submitterId)!.signatureData}
                                alt="签名"
                                className="h-full object-contain"
                              />
                            ) : (
                              <span className="text-slate-400 text-sm">（未签署）</span>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 mt-2">
                            签字：{currentContract.submitter?.name || ''}
                          </p>
                          <p className="text-xs text-slate-400">
                            {signatures.find((s) => s.signerId === currentContract.submitterId)?.signedAt
                              ? formatDateTime(signatures.find((s) => s.signerId === currentContract.submitterId)!.signedAt)
                              : ''}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600 mb-2">乙方（法务审核）</p>
                          <div className="h-24 border-b-2 border-slate-300 flex items-end justify-center pb-2">
                            {signatures.find((s) => s.signerId === currentContract.currentLawyerId) ? (
                              <img
                                src={signatures.find((s) => s.signerId === currentContract.currentLawyerId)!.signatureData}
                                alt="签名"
                                className="h-full object-contain"
                              />
                            ) : (
                              <span className="text-slate-400 text-sm">（未签署）</span>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 mt-2">
                            签字：{currentContract.currentLawyer?.name || ''}
                          </p>
                          <p className="text-xs text-slate-400">
                            {signatures.find((s) => s.signerId === currentContract.currentLawyerId)?.signedAt
                              ? formatDateTime(signatures.find((s) => s.signerId === currentContract.currentLawyerId)!.signedAt)
                              : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">签署状态</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={currentContract.submitter?.avatar}
                      name={currentContract.submitter?.name}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-700">{currentContract.submitter?.name}</p>
                      <p className="text-xs text-slate-400">业务部门 · 甲方</p>
                    </div>
                  </div>
                  {signatures.some((s) => s.signerId === currentContract.submitterId) ? (
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                  )}
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={currentContract.currentLawyer?.avatar}
                      name={currentContract.currentLawyer?.name}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-700">{currentContract.currentLawyer?.name}</p>
                      <p className="text-xs text-slate-400">法务 · 乙方</p>
                    </div>
                  </div>
                  {signatures.some((s) => s.signerId === currentContract.currentLawyerId) ? (
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">合同信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    版本
                  </span>
                  <span className="font-medium text-slate-700">{currentVersion.version}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    上传人
                  </span>
                  <span className="font-medium text-slate-700">{currentVersion.uploader?.name}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    上传时间
                  </span>
                  <span className="font-medium text-slate-700">{formatDate(currentVersion.createdAt)}</span>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {canSign && (
                <Button className="w-full" size="lg" onClick={handleBeginSign}>
                  <Signature className="w-5 h-5 mr-2" />
                  {hasSigned ? '重新签署' : '立即签署'}
                </Button>
              )}
              {hasSigned && !canSign && (
                <div className="text-center p-4 bg-emerald-50 rounded-lg">
                  <CheckCircle className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                  <p className="text-emerald-700 font-medium">您已完成签署</p>
                </div>
              )}
              <Button variant="outline" className="w-full">
                <Download className="w-4 h-4 mr-2" />
                下载合同
              </Button>
            </div>
          </div>
        </div>
      )}

      {signingStep === 'sign' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">电子签名</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    请在下方签名区域签署您的名字
                  </label>
                  <div className="border-2 border-dashed border-slate-200 rounded-xl bg-white p-2">
                    <SignatureCanvas
                      ref={sigCanvasRef}
                      canvasProps={{
                        className: 'w-full h-48 rounded-lg bg-white cursor-crosshair',
                      }}
                      penColor="#1e293b"
                      onBegin={() => setIsDrawing(true)}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    使用鼠标或触控笔在上方区域签名
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleClear}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    清除
                  </Button>
                  <Button onClick={handleSaveSignature} disabled={!isDrawing}>
                    <Save className="w-4 h-4 mr-2" />
                    保存签名
                  </Button>
                </div>

                {signatureData && (
                  <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                    <p className="text-sm text-emerald-700 font-medium mb-2">已保存的签名：</p>
                    <div className="bg-white rounded-lg p-2 inline-block">
                      <img src={signatureData} alt="我的签名" className="h-12" />
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="outline" onClick={handleDownload}>
                        <Download className="w-3.5 h-3.5 mr-1.5" />
                        下载签名
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl">
                  <h3 className="font-medium text-slate-900 mb-4">签署确认</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                        <User className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{currentUser.name}</p>
                        <p className="text-slate-500">{currentUser.department}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                        <FileText className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{currentContract.title}</p>
                        <p className="text-slate-500">{currentContract.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{formatDateTime(new Date().toISOString())}</p>
                        <p className="text-slate-500">签署时间</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-700">
                    <strong>重要提示：</strong>点击"确认签署"后，即表示您已阅读并同意本合同的全部条款，您的电子签名将与手写签名具有同等法律效力。
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setSigningStep('preview')}>
                    取消
                  </Button>
                  <Button className="flex-1" size="lg" onClick={handleSign} disabled={!signatureData}>
                    <Signature className="w-5 h-5 mr-2" />
                    确认签署
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {signingStep === 'complete' && (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
              签署完成
            </h2>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">
              合同已成功签署，所有签署方均已确认。合同将自动归档，您可以随时查看和下载。
            </p>

            <div className="max-w-2xl mx-auto bg-slate-50 rounded-xl p-6 mb-8">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-slate-500 mb-2">合同名称</p>
                  <p className="font-medium text-slate-800">{currentContract.title}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-2">合同编号</p>
                  <p className="font-medium text-slate-800">{currentContract.id}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-2">签署时间</p>
                  <p className="font-medium text-slate-800">
                    {formatDateTime(new Date().toISOString())}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-2">签署状态</p>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    全部签署完成
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => navigate('/contracts')}>
                返回到列表
              </Button>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                下载合同
              </Button>
              <Button onClick={handleArchive}>
                <Archive className="w-4 h-4 mr-2" />
                归档合同
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
