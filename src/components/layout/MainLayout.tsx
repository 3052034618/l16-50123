import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

const pageTitles: Record<string, string> = {
  '/': '仪表盘',
  '/contracts': '合同审查列表',
  '/contracts/new': '新建审查申请',
  '/statistics': '统计分析',
  '/profile': '个人中心',
};

export function MainLayout() {
  const location = useLocation();

  const getTitle = () => {
    if (location.pathname.startsWith('/contracts/') && location.pathname !== '/contracts/new') {
      if (location.pathname.includes('/review')) return '合同审查';
      if (location.pathname.includes('/sign')) return '电子签署';
      if (location.pathname.includes('/versions')) return '版本历史';
      return '合同详情';
    }
    return pageTitles[location.pathname] || '合同审查平台';
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={getTitle()} />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
