import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Share2 } from 'lucide-react';
import { useMovieStore } from '@/stores/useMovieStore';
import type { Movie } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ShareCard } from '@/components/ShareCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDateFull } from '@/utils/date';

const statusLabels: Record<string, string> = { want_to_watch: '想看', watching: '在看', watched: '看过' };

export function MovieDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getMovie, deleteMovie } = useMovieStore();
  const [movie, setMovie] = useState<Movie | undefined>();
  const [showDelete, setShowDelete] = useState(false);
  const [showShare, setShowShare] = useState(false);

  useEffect(() => { if (id) getMovie(id).then(setMovie); }, [id, getMovie]);

  if (!movie) return <div className="text-center py-12 text-gray-400 dark:text-gray-500">加载中...</div>;

  const handleDelete = async () => {
    await deleteMovie(movie.id);
    navigate('/movies', { replace: true });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="电影详情"
        backTo="/movies"
        action={
          <div className="flex gap-1">
            <button onClick={() => navigate(`/movies/${movie.id}/edit`)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
              <Pencil size={18} className="text-gray-500 dark:text-gray-400" />
            </button>
            <button onClick={() => setShowDelete(true)} className="p-2 rounded-lg hover:bg-red-50 dark:bg-red-900/30 cursor-pointer">
              <Trash2 size={18} className="text-red-400" />
            </button>
          </div>
        }
      />

      <Card className="p-5">
        <div className="flex gap-5">
          {movie.poster ? (
            <img src={movie.poster} alt={movie.title} className="w-24 h-32 object-cover rounded-xl shrink-0 shadow-sm" />
          ) : (
            <div className="w-24 h-32 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl shrink-0 flex items-center justify-center">
              <span className="text-amber-400 text-sm">暂无海报</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{movie.title}</h2>
            <p className="text-base text-gray-600 dark:text-gray-400 mt-1">{movie.director || '未知导演'}</p>
            {movie.year && <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">{movie.year}{movie.country && ` / ${movie.country}`}</p>}
            <div className="mt-2"><StarRating value={movie.rating} readonly size={16} /></div>
            <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600">{statusLabels[movie.status]}</span>
          </div>
        </div>
      </Card>

      {movie.review && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">我的评价</h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{movie.review}</p>
        </Card>
      )}

      {movie.tags.length > 0 && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">标签</h3>
          <div className="flex gap-1.5 flex-wrap">
            {movie.tags.map((tag) => <Tag key={tag} label={tag} color="movie" />)}
          </div>
        </Card>
      )}

      <Button variant="secondary" className="w-full" onClick={() => setShowShare(true)}><Share2 size={16} className="mr-2" /> 生成分享卡片</Button>

      <p className="text-xs text-gray-400 dark:text-gray-500 text-center">创建于 {formatDateFull(movie.createdAt)}</p>

      <ShareCard
        open={showShare}
        onClose={() => setShowShare(false)}
        type="movie"
        data={{ title: movie.title, subtitle: movie.director || '', cover: movie.poster, rating: movie.rating, review: movie.review, extra: movie.year ? String(movie.year) : undefined }}
      />

      <ConfirmDialog
        open={showDelete} onClose={() => setShowDelete(false)} onConfirm={handleDelete}
        title="删除电影" message={`确定要删除《${movie.title}》吗？此操作不可撤销。`} confirmLabel="删除" danger
      />
    </div>
  );
}
