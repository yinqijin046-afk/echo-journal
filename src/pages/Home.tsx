import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Film, Music, PenLine, Plus, BarChart3, Settings as SettingsIcon, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { Onboarding } from '@/components/Onboarding';
import { useBookStore } from '@/stores/useBookStore';
import { useMovieStore } from '@/stores/useMovieStore';
import { useMusicStore } from '@/stores/useMusicStore';
import { useNoteStore } from '@/stores/useNoteStore';
import { formatDate } from '@/utils/date';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return '夜深了';
  if (hour < 12) return '早上好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  return '晚上好';
}

function useCountUp(target: number, duration = 800) {
  const [count, setCount] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    if (target === 0) { setCount(0); return; }
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return count;
}

interface RecentItem {
  type: 'book' | 'movie' | 'music' | 'note';
  title: string;
  subtitle: string;
  date: string;
  link: string;
  icon: React.ReactNode;
}

const typeConfig = {
  book: { icon: <BookOpen size={16} className="text-book" />, label: '书籍' },
  movie: { icon: <Film size={16} className="text-movie" />, label: '电影' },
  music: { icon: <Music size={16} className="text-music" />, label: '音乐' },
  note: { icon: <PenLine size={16} className="text-note" />, label: '随笔' },
};

const quickActions = [
  { to: '/books/add', icon: BookOpen, label: '记录书籍', color: 'text-book', bg: 'bg-indigo-50 dark:bg-indigo-900/20', hoverBg: 'hover:bg-indigo-100 dark:hover:bg-indigo-900/40' },
  { to: '/movies/add', icon: Film, label: '记录电影', color: 'text-movie', bg: 'bg-amber-50 dark:bg-amber-900/20', hoverBg: 'hover:bg-amber-100 dark:hover:bg-amber-900/40' },
  { to: '/music/add', icon: Music, label: '记录音乐', color: 'text-music', bg: 'bg-emerald-50 dark:bg-emerald-900/20', hoverBg: 'hover:bg-emerald-100 dark:hover:bg-emerald-900/40' },
  { to: '/notes/add', icon: PenLine, label: '写随笔', color: 'text-note', bg: 'bg-pink-50 dark:bg-pink-900/20', hoverBg: 'hover:bg-pink-100 dark:hover:bg-pink-900/40' },
];

export function Home() {
  const navigate = useNavigate();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [greeting] = useState(getGreeting);

  // Data
  const { books, loadBooks } = useBookStore();
  const { movies, loadMovies } = useMovieStore();
  const { musicList, loadMusic } = useMusicStore();
  const { notes, loadNotes } = useNoteStore();

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([loadBooks(), loadMovies(), loadMusic(), loadNotes()]).then(() => setLoaded(true));
  }, [loadBooks, loadMovies, loadMusic, loadNotes]);

  // Onboarding
  useEffect(() => {
    const onboarded = localStorage.getItem('echo_onboarded');
    if (!onboarded) {
      setShowOnboarding(true);
    }
  }, []);

  const handleOnboardingClose = useCallback(() => {
    setShowOnboarding(false);
  }, []);

  // Animated counts
  const bookCount = useCountUp(books.length);
  const movieCount = useCountUp(movies.length);
  const musicCount = useCountUp(musicList.length);
  const noteCount = useCountUp(notes.length);
  const totalCount = books.length + movies.length + musicList.length + notes.length;

  // Calculate persistence days
  const streakDays = (() => {
    const allDates: string[] = [];
    books.forEach(b => allDates.push(b.createdAt));
    movies.forEach(m => allDates.push(m.createdAt));
    musicList.forEach(m => allDates.push(m.createdAt));
    notes.forEach(n => allDates.push(n.createdAt));
    if (allDates.length === 0) return 0;
    const earliest = new Date(Math.min(...allDates.map(d => new Date(d).getTime())));
    const diff = Date.now() - earliest.getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  })();

  // Recent items
  const recentItems: RecentItem[] = (() => {
    const items: { data: any; type: 'book' | 'movie' | 'music' | 'note' }[] = [];
    books.forEach(b => items.push({ data: b, type: 'book' }));
    movies.forEach(m => items.push({ data: m, type: 'movie' }));
    musicList.forEach(m => items.push({ data: m, type: 'music' }));
    notes.forEach(n => items.push({ data: n, type: 'note' }));

    return items
      .sort((a, b) => new Date(b.data.createdAt).getTime() - new Date(a.data.createdAt).getTime())
      .slice(0, 5)
      .map(({ data, type }) => ({
        type,
        title: data.title || data.content?.slice(0, 30) || '无标题',
        subtitle: data.author || data.director || data.artist || typeConfig[type].label,
        date: formatDate(data.createdAt),
        link: `/${type}s/${data.id}`,
        icon: typeConfig[type].icon,
      }));
  })();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/')} className="text-left cursor-pointer">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {greeting} <span className="inline-block animate-[wave_2s_ease-in-out_infinite]">👋</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1">
            Echo Journal · 你的数字生活档案
          </p>
        </button>
        <div className="flex gap-2">
          <Link to="/stats" className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 shadow-sm transition-colors">
            <BarChart3 size={20} />
          </Link>
          <Link to="/settings" className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 shadow-sm transition-colors">
            <SettingsIcon size={20} />
          </Link>
        </div>
      </div>

      {/* Streak / motivation banner */}
      {totalCount > 0 && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-100 dark:border-indigo-800">
          <Sparkles size={18} className="text-indigo-500 shrink-0" />
          <p className="text-sm text-indigo-700 dark:text-indigo-300">
            已坚持记录 <span className="font-bold">{streakDays}</span> 天，累计 <span className="font-bold">{totalCount}</span> 条记录 🎉
          </p>
        </div>
      )}

      {/* Quick Add */}
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
          <Plus size={18} className="text-primary-500" />
          快速记录
        </h2>
        <div className="grid grid-cols-4 gap-3 sm:gap-4">
          {quickActions.map(({ to, icon: Icon, label, color, bg, hoverBg }) => (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl ${bg} ${hoverBg} active:scale-95 transition-all`}
            >
              <div className={`p-2.5 rounded-xl bg-white dark:bg-gray-800 shadow-sm ${color}`}>
                <Icon size={22} />
              </div>
              <span className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 font-semibold">{label}</span>
            </Link>
          ))}
        </div>
      </Card>

      {/* Stats Overview */}
      {loaded && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="p-4 text-center">
            <BookOpen size={20} className="text-book mx-auto mb-1" />
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{bookCount}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">书籍</p>
          </Card>
          <Card className="p-4 text-center">
            <Film size={20} className="text-movie mx-auto mb-1" />
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{movieCount}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">电影</p>
          </Card>
          <Card className="p-4 text-center">
            <Music size={20} className="text-music mx-auto mb-1" />
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{musicCount}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">音乐</p>
          </Card>
          <Card className="p-4 text-center">
            <PenLine size={20} className="text-note mx-auto mb-1" />
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{noteCount}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">随笔</p>
          </Card>
        </div>
      )}

      {/* Recent Records */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">最近记录</h2>
        {recentItems.length > 0 ? (
          <div className="space-y-2">
            {recentItems.map((item, i) => (
              <button
                key={i}
                onClick={() => navigate(item.link)}
                className="w-full text-left p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{item.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.subtitle} · {item.date}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <EmptyState
              icon={<PenLine size={40} className="mx-auto text-gray-300 dark:text-gray-600" />}
              title="还没有记录"
              description="开始你的第一条记录吧"
              action={
                <Button onClick={() => navigate('/books/add')} className="mt-3">
                  <Plus size={16} className="mr-1" />
                  开始你的第一条记录
                </Button>
              }
            />
          </Card>
        )}
      </div>

      {/* Onboarding overlay */}
      <Onboarding open={showOnboarding} onClose={handleOnboardingClose} />
    </div>
  );
}
