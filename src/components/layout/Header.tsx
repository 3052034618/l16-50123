import { Bell, Search, ChevronDown, Settings } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../ui/Avatar';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface HeaderProps {
  title: string;
}

export function Header({ title }: HeaderProps) {
  const { currentUser, allUsers, actions } = useAuthStore();
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-semibold text-slate-900" style={{ fontFamily: "'Noto Serif SC', serif" }}>
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="搜索合同..."
            className="w-64 h-9 pl-9 pr-4 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <button className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <button
          onClick={() => setShowUserSwitcher(true)}
          className="flex items-center gap-2 p-1 pr-3 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
          <span className="text-sm font-medium text-slate-700">{currentUser.name}</span>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      <Modal
        isOpen={showUserSwitcher}
        onClose={() => setShowUserSwitcher(false)}
        title="切换用户（演示用）"
        className="max-w-sm"
      >
        <div className="space-y-2">
          {allUsers.map((user) => (
            <button
              key={user.id}
              onClick={() => {
                actions.switchUser(user.id);
                setShowUserSwitcher(false);
              }}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                currentUser.id === user.id
                  ? 'bg-indigo-50 border border-indigo-200'
                  : 'hover:bg-slate-50'
              }`}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                style={{ backgroundColor: user.color }}
              >
                {user.name[0]}
              </div>
              <div className="text-left">
                <p className="font-medium text-slate-900">{user.name}</p>
                <p className="text-sm text-slate-500">
                  {user.department} · {user.role}
                </p>
              </div>
              {currentUser.id === user.id && (
                <div className="ml-auto w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>
      </Modal>
    </header>
  );
}
