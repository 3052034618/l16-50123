import { useState, useRef } from 'react';
import { User, Mail, Building, Shield, Edit3, Save, RotateCcw, Download, Signature, FileText, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useContractStore } from '../store/useContractStore';
import { useAnnotationStore } from '../store/useAnnotationStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import SignatureCanvas from 'react-signature-canvas';
import { roleLabels, departmentLabels } from '../utils/color';
import { formatDate } from '../utils/date';

export default function Profile() {
  const { currentUser, allUsers, actions } = useAuthStore();
  const { contracts } = useContractStore();
  const { annotations } = useAnnotationStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: currentUser.name,
    email: currentUser.email,
    department: currentUser.department,
  });
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const sigCanvasRef = useRef<SignatureCanvas>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const userStats = {
    submitted: contracts.filter((c) => c.submitterId === currentUser.id).length,
    reviewing: contracts.filter(
      (c) => c.currentLawyerId === currentUser.id && c.status === 'reviewing'
    ).length,
    completed: contracts.filter(
      (c) =>
        (c.currentLawyerId === currentUser.id || c.submitterId === currentUser.id) &&
        (c.status === 'completed' || c.status === 'archived')
    ).length,
    annotations: annotations.filter((a) => a.authorId === currentUser.id).length,
    risks: annotations.filter((a) => a.authorId === currentUser.id && a.type === 'risk').length,
  };

  const recentContracts = contracts
    .filter(
      (c) => c.submitterId === currentUser.id || c.currentLawyerId === currentUser.id
    )
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const handleSave = () => {
    actions.updateCurrentUser(editData);
    setIsEditing(false);
  };

  const handleClearSignature = () => {
    sigCanvasRef.current?.clear();
    setIsDrawing(false);
  };

  const handleSaveSignature = () => {
    if (sigCanvasRef.current && !sigCanvasRef.current.isEmpty()) {
      const data = sigCanvasRef.current.toDataURL('image/png');
      actions.updateSignature(data);
      setShowSignatureModal(false);
      setIsDrawing(false);
    }
  };

  const handleDownloadSignature = () => {
    if (currentUser.signatureData) {
      const link = document.createElement('a');
      link.download = `${currentUser.name}-签名.png`;
      link.href = currentUser.signatureData;
      link.click();
    }
  };

  const handleSwitchUser = (userId: string) => {
    actions.switchUser(userId);
    setEditData({
      name: allUsers.find((u) => u.id === userId)?.name || '',
      email: allUsers.find((u) => u.id === userId)?.email || '',
      department: allUsers.find((u) => u.id === userId)?.department || '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            个人中心
          </h1>
          <p className="text-slate-500 mt-1">管理您的个人信息和查看工作数据</p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>
            <Edit3 className="w-4 h-4 mr-2" />
            编辑资料
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsEditing(false);
                setEditData({
                  name: currentUser.name,
                  email: currentUser.email,
                  department: currentUser.department,
                });
              }}
            >
              取消
            </Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              保存
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="relative inline-block">
                  <Avatar
                    src={currentUser.avatar}
                    name={currentUser.name}
                    size="xl"
                    className="w-24 h-24 mx-auto ring-4 ring-indigo-100"
                  />
                  <div
                    className="absolute bottom-0 right-0 w-6 h-6 rounded-full border-2 border-white"
                    style={{ backgroundColor: currentUser.color }}
                  />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-4" style={{ fontFamily: "'Noto Serif SC', serif" }}>
                  {isEditing ? (
                    <Input
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="text-center"
                    />
                  ) : (
                    currentUser.name
                  )}
                </h2>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Badge variant="secondary">
                    <Shield className="w-3 h-3 mr-1" />
                    {roleLabels[currentUser.role]}
                  </Badge>
                  <Badge variant="outline">
                    <Building className="w-3 h-3 mr-1" />
                    {currentUser.department}
                  </Badge>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-400">邮箱</p>
                    {isEditing ? (
                      <Input
                        value={editData.email}
                        onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-sm text-slate-700 font-medium">{currentUser.email}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <Building className="w-5 h-5 text-slate-400" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-400">所属部门</p>
                    {isEditing ? (
                      <Select
                        value={editData.department}
                        onChange={(e) => setEditData({ ...editData, department: e.target.value })}
                        className="mt-1"
                      >
                        {departmentLabels.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <p className="text-sm text-slate-700 font-medium">{currentUser.department}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <User className="w-5 h-5 text-slate-400" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-400">用户ID</p>
                    <p className="text-sm text-slate-700 font-medium font-mono">{currentUser.id}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Signature className="w-5 h-5 text-indigo-600" />
                电子签名
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentUser.signatureData ? (
                <div className="space-y-4">
                  <div className="bg-slate-50 rounded-lg p-4 flex items-center justify-center min-h-[100px]">
                    <img src={currentUser.signatureData} alt="我的签名" className="h-16" />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={handleDownloadSignature}>
                      <Download className="w-4 h-4 mr-2" />
                      下载
                    </Button>
                    <Button className="flex-1" onClick={() => setShowSignatureModal(true)}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      更新
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <Signature className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 mb-4">您还没有设置电子签名</p>
                  <Button onClick={() => setShowSignatureModal(true)}>
                    设置签名
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">用户切换（演示）</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {allUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleSwitchUser(user.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                      user.id === currentUser.id
                        ? 'bg-indigo-50 border-2 border-indigo-200'
                        : 'bg-slate-50 hover:bg-slate-100 border-2 border-transparent'
                    }`}
                  >
                    <Avatar src={user.avatar} name={user.name} size="sm" />
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-slate-700">{user.name}</p>
                      <p className="text-xs text-slate-400">{roleLabels[user.role]} · {user.department}</p>
                    </div>
                    {user.id === currentUser.id && (
                      <CheckCircle className="w-4 h-4 text-indigo-600" />
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{userStats.submitted}</div>
                  <div className="text-sm text-slate-500 mt-1">提交的合同</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Clock className="w-6 h-6 text-amber-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{userStats.reviewing}</div>
                  <div className="text-sm text-slate-500 mt-1">待审查</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{userStats.completed}</div>
                  <div className="text-sm text-slate-500 mt-1">已完成</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{userStats.risks}</div>
                  <div className="text-sm text-slate-500 mt-1">风险提示</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">最近处理的合同</CardTitle>
            </CardHeader>
            <CardContent>
              {recentContracts.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>暂无处理的合同</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentContracts.map((contract) => (
                    <div
                      key={contract.id}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{contract.title}</p>
                          <p className="text-sm text-slate-500">
                            {contract.type} · {contract.department}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge
                          className={`${
                            contract.status === 'completed' || contract.status === 'archived'
                              ? 'bg-emerald-100 text-emerald-700'
                              : contract.status === 'reviewing'
                              ? 'bg-amber-100 text-amber-700'
                              : contract.status === 'revising'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {contract.status === 'pending' && '待分配'}
                          {contract.status === 'reviewing' && '审查中'}
                          {contract.status === 'revising' && '修改中'}
                          {contract.status === 'approved' && '待签署'}
                          {contract.status === 'signing' && '签署中'}
                          {(contract.status === 'completed' || contract.status === 'archived') && '已完成'}
                        </Badge>
                        <p className="text-xs text-slate-400 mt-1">
                          更新于 {formatDate(contract.updatedAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">工作统计</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-4">审查效率</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">平均审查周期</span>
                      <span className="text-sm font-medium text-slate-700">3.2 天</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">一次通过率</span>
                      <span className="text-sm font-medium text-emerald-600">78%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">平均批注数/合同</span>
                      <span className="text-sm font-medium text-slate-700">5.6 条</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">本月处理量</span>
                      <span className="text-sm font-medium text-indigo-600">12 件</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-4">擅长领域</h4>
                  <div className="space-y-3">
                    {[
                      { type: '买卖合同', percent: 85 },
                      { type: '服务合同', percent: 72 },
                      { type: '租赁合同', percent: 68 },
                      { type: '劳动合同', percent: 60 },
                    ].map((item) => (
                      <div key={item.type}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-slate-600">{item.type}</span>
                          <span className="text-xs text-slate-400">{item.percent}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                            style={{ width: `${item.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {showSignatureModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600">
              <h2 className="text-lg font-semibold text-white">设置电子签名</h2>
              <p className="text-sm text-indigo-100 mt-1">请在下方区域绘制您的签名</p>
            </div>
            <div className="p-6">
              <div className="border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 p-2 mb-4">
                <SignatureCanvas
                  ref={sigCanvasRef}
                  canvasProps={{
                    className: 'w-full h-48 rounded-lg bg-white cursor-crosshair',
                  }}
                  penColor="#1e293b"
                  onBegin={() => setIsDrawing(true)}
                />
              </div>
              <p className="text-xs text-slate-400 mb-6 text-center">
                使用鼠标或触控笔在上方区域签名，签名将用于合同电子签章
              </p>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowSignatureModal(false)}>
                  取消
                </Button>
                <Button variant="outline" onClick={handleClearSignature}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  清除
                </Button>
                <Button onClick={handleSaveSignature} disabled={!isDrawing}>
                  <Save className="w-4 h-4 mr-2" />
                  保存签名
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
