import { useEffect } from 'react';
import { BookOpen, Film, Music, PenLine } from 'lucide-react';
import { useBookStore } from '@/stores/useBookStore';
import { useMovieStore } from '@/stores/useMovieStore';
import { useMusicStore } from '@/stores/useMusicStore';
import { useNoteStore } from '@/stores/useNoteStore';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/layout/PageHeader';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6', '#06b6d4'];

export function Stats() {
  const { books, loadBooks } = useBookStore();
  const { movies, loadMovies } = useMovieStore();
  const { musicList, loadMusic } = useMusicStore();
  const { notes, loadNotes } = useNoteStore();

  useEffect(() => { loadBooks(); loadMovies(); loadMusic(); loadNotes(); }, [loadBooks, loadMovies, loadMusic, loadNotes]);

  const total = books.length + movies.length + musicList.length + notes.length;

  // Book status distribution
  const bookStatusData = [
    { name: '想读', value: books.filter((b) => b.status === 'want_to_read').length },
    { name: '在读', value: books.filter((b) => b.status === 'reading').length },
    { name: '读过', value: books.filter((b) => b.status === 'read').length },
  ].filter((d) => d.value > 0);

  // Rating distribution
  const ratingDist = [
    { rating: '5星', count: [...books, ...movies, ...musicList].filter((i) => i.rating === 5).length },
    { rating: '4星', count: [...books, ...movies, ...musicList].filter((i) => i.rating === 4).length },
    { rating: '3星', count: [...books, ...movies, ...musicList].filter((i) => i.rating === 3).length },
    { rating: '2星', count: [...books, ...movies, ...musicList].filter((i) => i.rating === 2).length },
    { rating: '1星', count: [...books, ...movies, ...musicList].filter((i) => i.rating === 1).length },
  ];

  // Note mood distribution
  const moodData = [
    { name: '开心', value: notes.filter((n) => n.mood === 'happy').length },
    { name: '平静', value: notes.filter((n) => n.mood === 'calm').length },
    { name: '难过', value: notes.filter((n) => n.mood === 'sad').length },
    { name: '兴奋', value: notes.filter((n) => n.mood === 'excited').length },
    { name: '疲惫', value: notes.filter((n) => n.mood === 'tired').length },
    { name: '感恩', value: notes.filter((n) => n.mood === 'grateful').length },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-5">
      <PageHeader title="统计与回顾" />

      {/* Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 text-center">
          <BookOpen size={20} className="text-book mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{books.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">书籍</p>
        </Card>
        <Card className="p-4 text-center">
          <Film size={20} className="text-movie mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{movies.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">电影</p>
        </Card>
        <Card className="p-4 text-center">
          <Music size={20} className="text-music mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{musicList.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">音乐</p>
        </Card>
        <Card className="p-4 text-center">
          <PenLine size={20} className="text-note mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{notes.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">随笔</p>
        </Card>
      </div>

      {total === 0 ? (
        <Card className="p-8 text-center text-sm text-gray-400 dark:text-gray-500">还没有记录，开始记录后这里会展示统计数据</Card>
      ) : (
        <>
          {/* Rating Distribution */}
          {ratingDist.some((d) => d.count > 0) && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">评分分布</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={ratingDist}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="rating" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Book Status */}
          {bookStatusData.length > 0 && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">阅读状态分布</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={bookStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {bookStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Mood Distribution */}
          {moodData.length > 0 && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">心情分布</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={moodData} cx="50%" cy="50%" innerRadius={40} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {moodData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
