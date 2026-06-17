import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, AlertTriangle, CheckCircle, PlusCircle, TrendingUp, Users, DollarSign } from 'lucide-react';
import { useContractStore } from '../store/useContractStore';
import { useAnnotationStore } from '../store/useAnnotationStore';
import { StatCard } from '../components/features/StatCard';
import { ContractCard } from '../components/features/ContractCard';
import { StatusBadge } from '../components/features/StatusBadge';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { LineChart, BarChart, ChartCard } from '../components/features/ChartComponents';
import { formatDate } from '../utils/date';
import { useAuthStore } from '../store/useAuthStore';

export default function Dashboard() {
  const { contracts, actions } = useContractStore();
  const { annotations } = useAnnotationStore();
  const currentUser = useAuthStore((state) => state.currentUser);

  const stats = useMemo(() => {
    const myContracts = contracts.filter(
      (c) => c.currentLawyerId === currentUser.id || c.submitterId === currentUser.id
    );
    const pendingCount = myContracts.filter((c) => c.status === 'pending' || c.status === 'reviewing').length;
    const reviewingCount = contracts.filter((c) => c.status === 'reviewing').length;
    const completedCount = contracts.filter((c) => c.status === 'completed').length;
    const urgentCount = contracts.filter((c) => c.urgency === 'urgent' || c.urgency === 'critical').length;
    const riskCount = annotations.filter((a) => a.type === 'risk' && a.status === 'open').length;

    return {
      myPending: pendingCount,
      reviewing: reviewingCount,
      completed: completedCount,
      urgent: urgentCount,
      risks: riskCount,
      totalAmount: contracts.reduce((sum, c) => sum + c.amount, 0),
    };
  }, [contracts, annotations, currentUser.id]);

  const myContracts = useMemo(() => {
    return contracts
      .filter((c) => c.currentLawyerId === currentUser.id || c.submitterId === currentUser.id)
      .slice(0, 4);
  }, [contracts, currentUser.id]);

  const statistics = actions.getStatistics();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            欢迎回来，{currentUser.name}
          </h1>
          <p className="text-slate-500 mt-1">
            今天是 {formatDate(new Date().toISOString(), 'yyyy年MM月dd日 EEEE')}
          </p>
        </div>
        <Link to="/contracts/new">
          <Button size="lg">
            <PlusCircle className="w-5 h-5 mr-2" />
            新建审查申请
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="待我处理"
          value={stats.myPending}
          icon={<Clock className="w-6 h-6" />}
          trend={{ value: 12, isPositive: false }}
          gradient="from-indigo-500 to-blue-600"
          iconBg="bg-indigo-100 text-indigo-600"
        />
        <StatCard
          title="审查中合同"
          value={stats.reviewing}
          icon={<FileText className="w-6 h-6" />}
          trend={{ value: 8, isPositive: true }}
          gradient="from-amber-500 to-orange-600"
          iconBg="bg-amber-100 text-amber-600"
        />
        <StatCard
          title="待处理风险"
          value={stats.risks}
          icon={<AlertTriangle className="w-6 h-6" />}
          trend={{ value: 5, isPositive: false }}
          gradient="from-red-500 to-rose-600"
          iconBg="bg-red-100 text-red-600"
        />
        <StatCard
          title="本月完成"
          value={stats.completed}
          icon={<CheckCircle className="w-6 h-6" />}
          trend={{ value: 23, isPositive: true }}
          gradient="from-emerald-500 to-green-600"
          iconBg="bg-emerald-100 text-emerald-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">我的待办事项</CardTitle>
              <Link to="/contracts" className="text-sm text-indigo-600 hover:text-indigo-700">
                查看全部
              </Link>
            </CardHeader>
            <CardContent>
              {myContracts.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>暂无待办事项</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {myContracts.map((contract) => (
                    <ContractCard key={contract.id} contract={contract} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <ChartCard title="审查趋势（近12个月）">
            <LineChart
              labels={statistics.trendData.map((d) => d.date)}
              datasets={[{ label: '审查数量', data: statistics.trendData.map((d) => d.count) }]}
            />
          </ChartCard>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">部门审查量</CardTitle>
            </CardHeader>
            <CardContent>
              <BarChart
                labels={statistics.departmentStats.map((d) => d.name)}
                datasets={[{ label: '审查数量', data: statistics.departmentStats.map((d) => d.count) }]}
                height={200}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">高频风险类型</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {statistics.riskStats.map((risk, idx) => (
                  <div key={risk.type} className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                      style={{
                        backgroundColor: [
                          'rgba(239, 68, 68, 0.8)',
                          'rgba(245, 158, 11, 0.8)',
                          'rgba(59, 130, 246, 0.8)',
                          'rgba(16, 185, 129, 0.8)',
                          'rgba(139, 92, 246, 0.8)',
                          'rgba(236, 72, 153, 0.8)',
                        ][idx],
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700">{risk.type}</span>
                        <span className="text-sm text-slate-500">{risk.count} 次</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${(risk.count / Math.max(...statistics.riskStats.map((r) => r.count))) * 100}%`,
                            backgroundColor: [
                              'rgba(239, 68, 68, 0.8)',
                              'rgba(245, 158, 11, 0.8)',
                              'rgba(59, 130, 246, 0.8)',
                              'rgba(16, 185, 129, 0.8)',
                              'rgba(139, 92, 246, 0.8)',
                              'rgba(236, 72, 153, 0.8)',
                            ][idx],
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">法务工作量</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {statistics.workloadStats.map((lawyer) => (
                  <div key={lawyer.name} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                      {lawyer.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700 truncate">
                          {lawyer.name}
                        </span>
                        <span className="text-sm text-slate-500">{lawyer.count} 件</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <TrendingUp className="w-3 h-3" />
                        <span>平均响应 {lawyer.avgResponse} 天</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
