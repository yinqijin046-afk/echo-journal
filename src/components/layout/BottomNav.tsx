import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Film, Music, PenLine } from 'lucide-react';

const navItems = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/books', icon: BookOpen, label: '书籍' },
  { to: '/movies', icon: Film, label: '电影' },
  { to: '/music', icon: Music, label: '音乐' },
  { to: '/notes', icon: PenLine, label: '随笔' },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-800/80 backdrop-blur-xl border-t border-gray-100 dark:border-gray-700 safe-bottom md:hidden">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 min-w-0 px-2 py-1 rounded-xl transition-colors ${
                isActive ? 'text-primary-500' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-400 '
              }`
            }
          >
            <Icon size={22} strokeWidth={1.8} />
            <span className="text-[11px] font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
