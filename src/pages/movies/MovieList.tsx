import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useMovieStore } from '@/stores/useMovieStore';
import type { Movie } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { StarRating } from '@/components/ui/StarRating';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDate } from '@/utils/date';

const statusLabels: Record<string, string> = {
  want_to_watch: '想看',
  watching: '在看',
  watched: '看过',
};

const statusTabs = [
  { key: 'all', label: '全部' },
  { key: 'want_to_watch', label: '想看' },
  { key: 'watching', label: '在看' },
  { key: 'watched', label: '看过' },
];

export function MovieList() {
  const navigate = useNavigate();
  const { movies, loading, loadMovies, getAllTags } = useMovieStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const allTags = getAllTags();

  useEffect(() => { loadMovies(); }, [loadMovies]);

  const filtered = movies.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (search && !m.title.includes(search) && !(m.director || '').includes(search)) return false;
    if (selectedTags.length && !selectedTags.some((t) => m.tags.includes(t))) return false;
    return true;
  });

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="电影"
        action={
          <button
            onClick={() => navigate('/movies/add')}
            className="p-2 rounded-xl bg-primary-500 text-white shadow-sm hover:bg-primary-600 transition-colors cursor-pointer"
          >
            <Plus size={20} />
          </button>
        }
      />

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input
          type="text" placeholder="搜索片名或导演..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {statusTabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`px-3 py-1.5 text-sm rounded-full whitespace-nowrap transition-colors cursor-pointer ${
              statusFilter === key ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:bg-gray-950'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {allTags.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {allTags.map((tag) => (
            <button key={tag} onClick={() => toggleTag(tag)} className="cursor-pointer">
              <Tag label={tag} color={selectedTags.includes(tag) ? 'movie' : 'gray'} size="sm" />
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500 text-sm">加载中...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="还没有电影记录"
          description="开始记录你看过的好片吧"
          action={<Button onClick={() => navigate('/movies/add')}>添加第一部电影</Button>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((movie: Movie) => (
            <Card key={movie.id} onClick={() => navigate(`/movies/${movie.id}`)} className="p-4">
              <div className="flex gap-4">
                {movie.poster ? (
                  <img src={movie.poster} alt={movie.title} className="w-16 h-22 object-cover rounded-lg shrink-0" />
                ) : (
                  <div className="w-16 h-22 bg-gradient-to-br from-amber-100 to-amber-200 rounded-lg shrink-0 flex items-center justify-center">
                    <span className="text-amber-400 text-xs font-medium">暂无</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{movie.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{movie.director || movie.year || '未知'}</p>
                  {movie.rating ? <StarRating value={movie.rating} readonly size={14} /> : null}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600">
                      {statusLabels[movie.status]}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">{formatDate(movie.createdAt)}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
