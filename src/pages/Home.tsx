import { Link } from 'react-router-dom';
import { BookOpen, Film, Music, PenLine, Plus, BarChart3, Settings as SettingsIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const quickActions = [
  { to: '/books/add', icon: BookOpen, label: '记录书籍', color: 'text-book' },
  { to: '/movies/add', icon: Film, label: '记录电影', color: 'text-movie' },
  { to: '/music/add', icon: Music, label: '记录音乐', color: 'text-music' },
  { to: '/notes/add', icon: PenLine, label: '写随笔', color: 'text-note' },
];

export function Home() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Echo Journal</h1>
          <p className="text-sm text-gray-500 mt-0.5">你的数字生活档案</p>
        </div>
        <div className="flex gap-2">
          <Link to="/stats" className="p-2.5 rounded-xl bg-white border border-gray-100 text-gray-500 hover:text-gray-700 shadow-sm transition-colors">
            <BarChart3 size={20} />
          </Link>
          <Link to="/settings" className="p-2.5 rounded-xl bg-white border border-gray-100 text-gray-500 hover:text-gray-700 shadow-sm transition-colors">
            <SettingsIcon size={20} />
          </Link>
        </div>
      </div>

      {/* Quick Add */}
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <Plus size={18} className="text-primary-500" />
          快速记录
        </h2>
        <div className="grid grid-cols-4 gap-3">
          {quickActions.map(({ to, icon: Icon, label, color }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-2 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 active:scale-95 transition-all"
            >
              <div className={`p-2.5 rounded-xl bg-white shadow-sm ${color}`}>
                <Icon size={22} />
              </div>
              <span className="text-xs text-gray-600 font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 text-center">
          <BookOpen size={20} className="text-book mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-900">0</p>
          <p className="text-xs text-gray-500">书籍</p>
        </Card>
        <Card className="p-4 text-center">
          <Film size={20} className="text-movie mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-900">0</p>
          <p className="text-xs text-gray-500">电影</p>
        </Card>
        <Card className="p-4 text-center">
          <Music size={20} className="text-music mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-900">0</p>
          <p className="text-xs text-gray-500">音乐</p>
        </Card>
        <Card className="p-4 text-center">
          <PenLine size={20} className="text-note mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-900">0</p>
          <p className="text-xs text-gray-500">随笔</p>
        </Card>
      </div>

      {/* Recent */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">最近记录</h2>
        <Card className="p-8 text-center">
          <div className="text-gray-300 mb-2">
            <PenLine size={40} className="mx-auto" />
          </div>
          <p className="text-sm text-gray-400">还没有记录，开始你的第一条记录吧</p>
        </Card>
      </div>
    </div>
  );
}
