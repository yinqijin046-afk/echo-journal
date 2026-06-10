import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Home, BookOpen, Film, Music, PenLine, BarChart3, Settings, Sun, Moon } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { useTheme } from '@/contexts/ThemeContext';

const navItems = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/books', icon: BookOpen, label: '书籍' },
  { to: '/movies', icon: Film, label: '电影' },
  { to: '/music', icon: Music, label: '音乐' },
  { to: '/notes', icon: PenLine, label: '随笔' },
];

function Sidebar() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="hidden md:flex flex-col w-56 h-screen fixed left-0 top-0 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700 p-4 z-30">
      {/* Logo */}
      <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-8 px-2 cursor-pointer">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center">
          <span className="text-white font-bold text-sm">E</span>
        </div>
        <span className="font-bold text-gray-900 dark:text-gray-100">Echo Journal</span>
      </button>

      {/* Nav items */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`
            }
          >
            <Icon size={20} strokeWidth={1.8} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="space-y-1 pt-4 border-t border-gray-100 dark:border-gray-700">
        <NavLink
          to="/stats"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`
          }
        >
          <BarChart3 size={20} strokeWidth={1.8} />
          统计
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`
          }
        >
          <Settings size={20} strokeWidth={1.8} />
          设置
        </NavLink>
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors w-full cursor-pointer"
        >
          {theme === 'dark' ? <Sun size={20} strokeWidth={1.8} /> : <Moon size={20} strokeWidth={1.8} />}
          {theme === 'dark' ? '亮色模式' : '暗色模式'}
        </button>
      </div>
    </aside>
  );
}

export function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <main className="md:ml-56 max-w-5xl mx-auto px-4 pt-4 pb-24 md:pb-8">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
