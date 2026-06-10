import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useBookStore } from '@/stores/useBookStore';
import type { Book } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { StarRating } from '@/components/ui/StarRating';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDate } from '@/utils/date';

const statusLabels: Record<string, string> = {
  want_to_read: '想读',
  reading: '在读',
  read: '读过',
};

const statusTabs = [
  { key: 'all', label: '全部' },
  { key: 'want_to_read', label: '想读' },
  { key: 'reading', label: '在读' },
  { key: 'read', label: '读过' },
];

export function BookList() {
  const navigate = useNavigate();
  const { books, loading, loadBooks, getAllTags } = useBookStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const allTags = getAllTags();

  useEffect(() => { loadBooks(); }, [loadBooks]);

  const filtered = books.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (search && !b.title.includes(search) && !b.author.includes(search)) return false;
    if (selectedTags.length && !selectedTags.some((t) => b.tags.includes(t))) return false;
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
        title="书籍"
        action={
          <button
            onClick={() => navigate('/books/add')}
            className="p-2 rounded-xl bg-primary-500 text-white shadow-sm hover:bg-primary-600 transition-colors cursor-pointer"
          >
            <Plus size={20} />
          </button>
        }
      />

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          placeholder="搜索书名或作者..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        />
      </div>

      {/* Status Tabs */}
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

      {/* Tags Filter */}
      {allTags.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {allTags.map((tag) => (
            <button key={tag} onClick={() => toggleTag(tag)} className="cursor-pointer">
              <Tag
                label={tag}
                color={selectedTags.includes(tag) ? 'book' : 'gray'}
                size="sm"
              />
            </button>
          ))}
        </div>
      )}

      {/* Book List */}
      {loading ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500 text-sm">加载中...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="还没有书籍记录"
          description="开始记录你读过的好书吧"
          action={<Button onClick={() => navigate('/books/add')}>添加第一本书</Button>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((book: Book) => (
            <Card key={book.id} onClick={() => navigate(`/books/${book.id}`)} className="p-4">
              <div className="flex gap-4">
                {book.cover ? (
                  <img src={book.cover} alt={book.title} className="w-16 h-22 object-cover rounded-lg shrink-0" />
                ) : (
                  <div className="w-16 h-22 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-lg shrink-0 flex items-center justify-center">
                    <span className="text-indigo-400 text-xs font-medium">暂无</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{book.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{book.author}</p>
                  {book.rating ? <StarRating value={book.rating} readonly size={14} /> : null}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
                      {statusLabels[book.status]}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">{formatDate(book.createdAt)}</span>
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
