import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, AlertCircle, ArrowLeft } from 'lucide-react';
import { useContractStore } from '../store/useContractStore';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import type { ContractType, ContractUrgency, CreateContractData } from '../types';
import { formatFileSize, isValidContractFile } from '../utils/file';
import { urgencyLabels, urgencyColors } from '../utils/color';

export default function NewContract() {
  const navigate = useNavigate();
  const { actions } = useContractStore();
  const [formData, setFormData] = useState({
    title: '',
    type: '服务合同' as ContractType,
    urgency: 'normal' as ContractUrgency,
    department: '市场部',
    project: '',
    amount: '',
    background: '',
    expectedSignDate: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!isValidContractFile(selectedFile)) {
      setFileError('请上传PDF或Word文档');
      return;
    }

    setFile(selectedFile);
    setFileError(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (!droppedFile) return;

    if (!isValidContractFile(droppedFile)) {
      setFileError('请上传PDF或Word文档');
      return;
    }

    setFile(droppedFile);
    setFileError(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      setFileError('请上传合同文件');
      return;
    }

    setIsSubmitting(true);

    try {
      const contractData: CreateContractData = {
        ...formData,
        amount: parseFloat(formData.amount) || 0,
        file,
      };

      const newContract = await actions.createContract(contractData);
      navigate(`/contracts/${newContract.id}`);
    } catch (error) {
      console.error('Failed to create contract:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const departments = ['市场部', '采购部', '技术部', '人事部', '行政部', '财务部', '销售部'];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => navigate('/contracts')}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回列表
      </button>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">新建合同审查申请</CardTitle>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  合同名称 <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  placeholder="请输入合同名称"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  合同类型 <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as ContractType })}
                >
                  <option value="服务合同">服务合同</option>
                  <option value="买卖合同">买卖合同</option>
                  <option value="租赁合同">租赁合同</option>
                  <option value="劳动合同">劳动合同</option>
                  <option value="采购合同">采购合同</option>
                  <option value="合作协议">合作协议</option>
                  <option value="其他">其他</option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  紧急程度 <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  {(['normal', 'urgent', 'critical'] as ContractUrgency[]).map((urgency) => (
                    <button
                      key={urgency}
                      type="button"
                      onClick={() => setFormData({ ...formData, urgency })}
                      className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                        formData.urgency === urgency
                          ? `${urgencyColors[urgency].bg} ${urgencyColors[urgency].text} border-transparent`
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {urgencyLabels[urgency]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  申请部门 <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  关联项目
                </label>
                <Input
                  placeholder="请输入关联项目名称"
                  value={formData.project}
                  onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  合同金额（元）
                </label>
                <Input
                  type="number"
                  placeholder="请输入合同金额"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  预计签署日期 <span className="text-red-500">*</span>
                </label>
                <Input
                  type="date"
                  required
                  value={formData.expectedSignDate}
                  onChange={(e) => setFormData({ ...formData, expectedSignDate: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  业务背景说明 <span className="text-red-500">*</span>
                </label>
                <Textarea
                  required
                  placeholder="请详细说明合同背景、交易目的、关键条款等信息，以便法务人员更好地理解和审查..."
                  rows={4}
                  value={formData.background}
                  onChange={(e) => setFormData({ ...formData, background: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                上传合同文件 <span className="text-red-500">*</span>
              </label>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                  fileError
                    ? 'border-red-300 bg-red-50'
                    : file
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50'
                }`}
              >
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  {file ? (
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                        <FileText className="w-8 h-8 text-emerald-600" />
                      </div>
                      <p className="font-medium text-slate-900">{file.name}</p>
                      <p className="text-sm text-slate-500 mt-1">{formatFileSize(file.size)}</p>
                      <p className="text-xs text-emerald-600 mt-2">点击重新选择文件</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                        <Upload className="w-8 h-8 text-slate-400" />
                      </div>
                      <p className="font-medium text-slate-700">拖拽文件到此处或点击上传</p>
                      <p className="text-sm text-slate-400 mt-1">支持 PDF、DOC、DOCX 格式</p>
                    </div>
                  )}
                </label>
              </div>
              {fileError && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {fileError}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/contracts')}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  提交中...
                </>
              ) : (
                '提交审查申请'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
