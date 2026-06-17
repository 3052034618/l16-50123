import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Filter, PlusCircle, Search } from 'lucide-react';
import { useContractStore } from '../store/useContractStore';
import { ContractCard } from '../components/features/ContractCard';
import { StatusBadge } from '../components/features/StatusBadge';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import type { ContractStatus, ContractType, ContractUrgency } from '../types';
import { statusLabels } from '../utils/color';

export default function ContractsList() {
  const { contracts, filters, actions } = useContractStore();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const departments = [...new Set(contracts.map((c) => c.department))];

  const filteredContracts = useMemo(() => {
    return contracts.filter((c) => {
      if (filters.status && c.status !== filters.status) return false;
      if (filters.department && c.department !== filters.department) return false;
      if (filters.type && c.type !== filters.type) return false;
      if (filters.search && !c.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
      return true;
    });
  }, [contracts, filters]);

  const resetFilters = () => {
    actions.setFilters({
      status: undefined,
      department: undefined,
      type: undefined,
      search: undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "'Noto Serif SC', serif" }}>
          合同审查列表
        </h1>
        <div className="flex items-center gap-3">
          <Link to="/contracts/new">
            <Button>
              <PlusCircle className="w-4 h-4 mr-2" />
              新建申请
            </Button>
          </Link>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索合同名称..."
              value={filters.search || ''}
              onChange={(e) => actions.setFilters({ search: e.target.value })}
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : ''}
            >
              <Filter className="w-4 h-4 mr-2" />
              筛选
            </Button>

            <div className="flex items-center bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'grid' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                卡片
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'list' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                列表
              </button>
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">状态</label>
              <Select
                value={filters.status || ''}
                onChange={(e) => actions.setFilters({ status: (e.target.value as ContractStatus) || undefined })}
              >
                <option value="">全部状态</option>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">部门</label>
              <Select
                value={filters.department || ''}
                onChange={(e) => actions.setFilters({ department: e.target.value || undefined })}
              >
                <option value="">全部部门</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">合同类型</label>
              <Select
                value={filters.type || ''}
                onChange={(e) => actions.setFilters({ type: (e.target.value as ContractType) || undefined })}
              >
                <option value="">全部类型</option>
                <option value="服务合同">服务合同</option>
                <option value="买卖合同">买卖合同</option>
                <option value="租赁合同">租赁合同</option>
                <option value="劳动合同">劳动合同</option>
                <option value="采购合同">采购合同</option>
                <option value="合作协议">合作协议</option>
              </Select>
            </div>

            <div className="flex items-end">
              <Button variant="ghost" onClick={resetFilters} className="w-full">
                重置筛选
              </Button>
            </div>
          </div>
        )}
      </Card>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>共 {filteredContracts.length} 条记录</span>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredContracts.map((contract) => (
            <ContractCard key={contract.id} contract={contract} />
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">合同名称</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">类型</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">部门</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">金额</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">状态</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">负责法务</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">提交时间</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContracts.map((contract) => (
                  <tr key={contract.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <Link
                        to={`/contracts/${contract.id}`}
                        className="font-medium text-slate-900 hover:text-indigo-600 transition-colors"
                      >
                        {contract.title}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">{contract.type}</td>
                    <td className="py-3 px-4 text-sm text-slate-600">{contract.department}</td>
                    <td className="py-3 px-4 text-sm text-slate-600 font-mono">
                      ¥{contract.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={contract.status} />
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {contract.currentLawyer?.name}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-500">
                      {new Date(contract.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        to={`/contracts/${contract.id}`}
                        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        查看
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {filteredContracts.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg">没有找到符合条件的合同</p>
          <p className="text-sm mt-1">请尝试调整筛选条件</p>
        </div>
      )}
    </div>
  );
}
