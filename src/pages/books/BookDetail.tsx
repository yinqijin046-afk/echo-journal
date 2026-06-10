import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Share2 } from 'lucide-react';
import { useBookStore } from '@/stores/useBookStore';
import type { Book } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ShareCard } from '@/components/ShareCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDateFull } from '@/utils/date';

const statusLabels: Record<string, string> = {
  want_to_read: '想读',
  reading: '在读',
  read: '读过',
};

export function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getBook, deleteBook } = useBookStore();
  const [book, setBook] = useState<Book | undefined>();
  const [showDelete, setShowDelete] = useState(false);
  const [showShare, setShowShare] = useState(false);

  useEffect(() => {
    if (id) getBook(id).then(setBook);
  }, [id, getBook]);

  if (!book) {
    return <div className="text-center py-12 text-gray-400 dark:text-gray-500">加载中...</div>;
  }

  const handleDelete = async () => {
    await deleteBook(book.id);
    navigate('/books', { replace: true });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="书籍详情"
        backTo="/books"
        action={
          <div className="flex gap-1">
            <button onClick={() => navigate(`/books/${book.id}/edit`)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
              <Pencil size={18} className="text-gray-500 dark:text-gray-400" />
            </button>
            <button onClick={() => setShowDelete(true)} className="p-2 rounded-lg hover:bg-red-50 dark:bg-red-900/30 cursor-pointer">
              <Trash2 size={18} className="text-red-400" />
            </button>
          </div>
        }
      />

      {/* Cover & Info */}
      <Card className="p-5">
        <div className="flex gap-5">
          {book.cover ? (
            <img src={book.cover} alt={book.title} className="w-24 h-32 object-cover rounded-xl shrink-0 shadow-sm" />
          ) : (
            <div className="w-24 h-32 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-xl shrink-0 flex items-center justify-center">
              <span className="text-indigo-400 text-sm">暂无封面</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{book.title}</h2>
            <p className="text-base text-gray-600 dark:text-gray-400 mt-1">{book.author}</p>
            {book.publisher && <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">{book.publisher}{book.publishYear && ` / ${book.publishYear}`}</p>}
            <div className="mt-2">
              <StarRating value={book.rating} readonly size={16} />
            </div>
            <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
              {statusLabels[book.status]}
            </span>
          </div>
        </div>
      </Card>

      {/* Review */}
      {book.review && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">我的评价</h3>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{book.review}</p>
        </Card>
      )}

      {/* Tags */}
      {book.tags.length > 0 && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">标签</h3>
          <div className="flex gap-1.5 flex-wrap">
            {book.tags.map((tag) => (
              <Tag key={tag} label={tag} color="book" />
            ))}
          </div>
        </Card>
      )}

      {/* Share */}
      <Button variant="secondary" className="w-full" onClick={() => setShowShare(true)}>
        <Share2 size={16} className="mr-2" /> 生成分享卡片
      </Button>

      {/* Meta */}
      <p className="text-xs text-gray-400 dark:text-gray-500 text-center">
        创建于 {formatDateFull(book.createdAt)}
        {book.updatedAt !== book.createdAt && ` · 更新于 ${formatDateFull(book.updatedAt)}`}
      </p>

      <ShareCard
        open={showShare}
        onClose={() => setShowShare(false)}
        type="book"
        data={{ title: book.title, subtitle: book.author, cover: book.cover, rating: book.rating, review: book.review, extra: book.publisher }}
      />

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="删除书籍"
        message={`确定要删除《${book.title}》吗？此操作不可撤销。`}
        confirmLabel="删除"
        danger
      />
    </div>
  );
}
