import type { User, CurrentUser } from '../types/user';

export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: '张明',
    role: 'business',
    department: '市场部',
    avatar: 'https://i.pravatar.cc/150?img=1',
    email: 'zhangming@company.com',
    color: '#3b82f6'
  },
  {
    id: 'user-2',
    name: '李婷',
    role: 'lawyer',
    department: '法务部',
    avatar: 'https://i.pravatar.cc/150?img=5',
    email: 'liting@company.com',
    color: '#ef4444'
  },
  {
    id: 'user-3',
    name: '王强',
    role: 'lawyer',
    department: '法务部',
    avatar: 'https://i.pravatar.cc/150?img=12',
    email: 'wangqiang@company.com',
    color: '#f59e0b'
  },
  {
    id: 'user-4',
    name: '刘芳',
    role: 'lead',
    department: '法务部',
    avatar: 'https://i.pravatar.cc/150?img=47',
    email: 'liufang@company.com',
    color: '#8b5cf6'
  },
  {
    id: 'user-5',
    name: '陈伟',
    role: 'business',
    department: '采购部',
    avatar: 'https://i.pravatar.cc/150?img=33',
    email: 'chenwei@company.com',
    color: '#10b981'
  },
  {
    id: 'user-6',
    name: '赵雪',
    role: 'business',
    department: '人事部',
    avatar: 'https://i.pravatar.cc/150?img=45',
    email: 'zhaoxue@company.com',
    color: '#ec4899'
  }
];

export const mockCurrentUser: CurrentUser = {
  id: 'user-2',
  name: '李婷',
  role: 'lawyer',
  department: '法务部',
  avatar: 'https://i.pravatar.cc/150?img=5',
  email: 'liting@company.com',
  color: '#ef4444'
};

export const findUserById = (id: string): User | undefined => {
  return mockUsers.find(u => u.id === id);
};

export const getLawyers = (): User[] => {
  return mockUsers.filter(u => u.role === 'lawyer' || u.role === 'lead');
};
