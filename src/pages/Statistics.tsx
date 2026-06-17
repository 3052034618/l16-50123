import { useState, useMemo } from 'react';
import { Calendar, TrendingUp, Users, AlertTriangle, Clock, BarChart3, PieChart, Activity, Filter, Download } from 'lucide-react';
import { useContractStore } from '../store/useContractStore';
import { useAnnotationStore } from '../store/useAnnotationStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { StatCard } from '../components/features/StatCard';
import { LineChart, BarChart, DoughnutChart, ChartCard } from '../components/features/ChartComponents';
import { formatDate } from '../utils/date';

export default function Statistics() {
  const { contracts, actions } = useContractStore();
  const { annotations } = useAnnotationStore();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y' | 'all'>('90d');
  const [department, setDepartment] = useState<string>('all');
  const [contractType, setContractType] = useState<string>('all');

  const statistics = actions.getStatistics();

  const departments = useMemo(() => {
    const depts = [...new Set(contracts.map((c) => c.department))];
    return ['all', ...depts];
  }, [contracts]);

  const contractTypes = useMemo(() => {
    const types = [...new Set(contracts.map((c) => c.type))];
    return ['all', ...types];
  }, [contracts]);

  const filteredStats = useMemo(() => {
    const now = Date.now();
    const ranges: Record<string, number> = {
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
      '90d': 90 * 24 * 60 * 60 * 1000,
      '1y': 365 * 24 * 60 * 60 * 1000,
      'all': Infinity,
    };

    const cutoff = now - ranges[timeRange];

    let filtered = contracts.filter((c) => new Date(c.createdAt).getTime() >= cutoff);

    if (department !== 'all') {
      filtered = filtered.filter((c) => c.department === department);
    }

    if (contractType !== 'all') {
      filtered = filtered.filter((c) => c.type === contractType);
    }

    const totalCount = filtered.length;
    const completedCount = filtered.filter((c) => c.status === 'completed' || c.status === 'archived').length;
    const inProgressCount = filtered.filter(
      (c) => c.status === 'reviewing' || c.status === 'revising' || c.status === 'pending'
    ).length;
    const avgCycle =
      completedCount > 0
        ? Math.round(
            filtered
              .filter((c) => c.status === 'completed' || c.status === 'archived')
              .reduce((sum, c) => {
                const days =
                  (new Date(c.updatedAt).getTime() - new Date(c.createdAt).getTime()) /
                  (1000 * 60 * 60 * 24);
                return sum + days;
              }, 0) / completedCount
          )
        : 0;

    const totalAmount = filtered.reduce((sum, c) => sum + c.amount, 0);

    const riskAnnotations = annotations.filter(
      (a) =>
        a.type === 'risk' &&
        filtered.some((c) => c.id === a.contractId) &&
        new Date(a.createdAt).getTime() >= cutoff
    );

    return {
      totalCount,
      completedCount,
      inProgressCount,
      avgCycle,
      totalAmount,
      riskCount: riskAnnotations.length,
    };
  }, [contracts, annotations, timeRange, department, contractType]);

  const typeDistribution = useMemo(() => {
    const typeCounts: Record<string, number> = {};
    contracts.forEach((c) => {
      typeCounts[c.type] = (typeCounts[c.type] || 0) + 1;
    });
    return Object.entries(typeCounts).map(([type, count]) => ({ type, count }));
  }, [contracts]);

  const statusDistribution = useMemo(() => {
    const statusCounts = {
      pending: contracts.filter((c) => c.status === 'pending').length,
      reviewing: contracts.filter((c) => c.status === 'reviewing').length,
      revising: contracts.filter((c) => c.status === 'revising').length,
      approved: contracts.filter((c) => c.status === 'approved').length,
      signing: contracts.filter((c) => c.status === 'signing').length,
      completed: contracts.filter((c) => c.status === 'completed' || c.status === 'archived').length,
    };
    return [
      { status: '待处理', count: statusCounts.pending, color: '#94a3b8' },
      { status: '审查中', count: statusCounts.reviewing, color: '#f59e0b' },
      { status: '修改中', count: statusCounts.revising, color: '#8b5cf6' },
      { status: '待签署', count: statusCounts.approved + statusCounts.signing, color: '#3b82f6' },
      { status: '已完成', count: statusCounts.completed, color: '#10b981' },
    ];
  }, [contracts]);

  const monthlyData = useMemo(() => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - 5 + i);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthContracts = contracts.filter((c) => c.createdAt.startsWith(monthStr));
      return {
        month: monthStr,
        submitted: monthContracts.length,
        completed: monthContracts.filter(
          (c) => c.status === 'completed' || c.status === 'archived'
        ).length,
      };
    });
    return last6Months;
  }, [contracts]);

  const handleExport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      filters: { timeRange, department, contractType },
      summary: filteredStats,
      departmentStats: statistics.departmentStats,
      riskStats: statistics.riskStats,
      workloadStats: statistics.workloadStats,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `法务审查统计报表-${formatDate(new Date().toISOString())}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            统计分析
          </h1>
          <p className="text-slate-500 mt-1">查看审查数据统计，辅助法务资源配置决策</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          导出报表
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-600">筛选条件：</span>
            </div>
            <div className="flex items-center gap-3">
              <Select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="w-32"
              >
                <option value="7d">近7天</option>
                <option value="30d">近30天</option>
                <option value="90d">近90天</option>
                <option value="1y">近1年</option>
                <option value="all">全部</option>
              </Select>
              <Select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-36"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'all' ? '全部部门' : d}
                  </option>
                ))}
              </Select>
              <Select
                value={contractType}
                onChange={(e) => setContractType(e.target.value)}
                className="w-36"
              >
                {contractTypes.map((t) => (
                  <option key={t} value={t}>
                    {t === 'all' ? '全部类型' : t}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="审查总数"
          value={filteredStats.totalCount}
          icon={<BarChart3 className="w-6 h-6" />}
          trend={{ value: 15, isPositive: true }}
          gradient="from-indigo-500 to-blue-600"
          iconBg="bg-indigo-100 text-indigo-600"
        />
        <StatCard
          title="已完成"
          value={filteredStats.completedCount}
          icon={<Activity className="w-6 h-6" />}
          trend={{ value: 23, isPositive: true }}
          gradient="from-emerald-500 to-green-600"
          iconBg="bg-emerald-100 text-emerald-600"
        />
        <StatCard
          title="平均周期"
          value={`${filteredStats.avgCycle}天`}
          icon={<Clock className="w-6 h-6" />}
          trend={{ value: 2, isPositive: true }}
          gradient="from-amber-500 to-orange-600"
          iconBg="bg-amber-100 text-amber-600"
        />
        <StatCard
          title="风险提示"
          value={filteredStats.riskCount}
          icon={<AlertTriangle className="w-6 h-6" />}
          trend={{ value: 8, isPositive: false }}
          gradient="from-red-500 to-rose-600"
          iconBg="bg-red-100 text-red-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ChartCard title="审查趋势（近6个月）">
            <LineChart
              labels={monthlyData.map((d) => d.month)}
              datasets={[
                { label: '提交数量', data: monthlyData.map((d) => d.submitted), borderColor: '#6366f1' },
                { label: '完成数量', data: monthlyData.map((d) => d.completed), borderColor: '#10b981' },
              ]}
            />
          </ChartCard>

          <ChartCard title="各部门审查量">
            <BarChart
              labels={statistics.departmentStats.map((d) => d.name)}
              datasets={[
                {
                  label: '审查数量',
                  data: statistics.departmentStats.map((d) => d.count),
                  backgroundColor: 'rgba(99, 102, 241, 0.8)',
                },
              ]}
            />
          </ChartCard>

          <ChartCard title="月度合同金额（万元）">
            <BarChart
              labels={statistics.trendData.slice(-6).map((d) => d.date)}
              datasets={[
                {
                  label: '合同数量',
                  data: statistics.trendData.slice(-6).map((d) => d.count * 50),
                  backgroundColor: 'rgba(16, 185, 129, 0.8)',
                },
              ]}
            />
          </ChartCard>
        </div>

        <div className="space-y-6">
          <ChartCard title="合同状态分布">
            <DoughnutChart
              labels={statusDistribution.map((d) => d.status)}
              data={statusDistribution.map((d) => d.count)}
              colors={statusDistribution.map((d) => d.color)}
            />
          </ChartCard>

          <ChartCard title="合同类型分布">
            <DoughnutChart
              labels={typeDistribution.map((d) => d.type)}
              data={typeDistribution.map((d) => d.count)}
            />
          </ChartCard>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">高频风险类型</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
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
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              法务工作量统计
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {statistics.workloadStats.map((lawyer) => (
                <div key={lawyer.name} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-600 font-semibold">
                    {lawyer.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-slate-800">{lawyer.name}</span>
                      <span className="text-sm text-indigo-600 font-medium">{lawyer.count} 件</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                        style={{
                          width: `${(lawyer.count / Math.max(...statistics.workloadStats.map((w) => w.count))) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1 text-xs text-slate-400">
                      <span>平均响应 {lawyer.avgResponse} 天</span>
                      <span>
                        效率排名第 {statistics.workloadStats.sort((a, b) => a.avgResponse - b.avgResponse).findIndex((w) => w.name === lawyer.name) + 1}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              部门审查效率
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {statistics.departmentStats.map((dept) => (
                <div key={dept.name} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-emerald-600 font-semibold">
                    {dept.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-slate-800">{dept.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-600">{dept.count} 件</span>
                        <span className="text-sm font-medium text-amber-600">{dept.avgDays} 天</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                          style={{
                            width: `${(dept.count / Math.max(...statistics.departmentStats.map((d) => d.count))) * 100}%`,
                          }}
                        />
                      </div>
                      <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            dept.avgDays <= 5
                              ? 'bg-emerald-500'
                              : dept.avgDays <= 10
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                          }`}
                          style={{
                            width: `${Math.min((dept.avgDays / 30) * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-xs text-slate-400">
                      <span>审查数量</span>
                      <span>平均周期</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
