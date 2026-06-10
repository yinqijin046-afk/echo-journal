import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { useBookStore } from '@/stores/useBookStore';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { StarRating } from '@/components/ui/StarRating';
import { Tag } from '@/components/ui/Tag';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { compressImage } from '@/utils/image';

const statusOptions = [
  { value: 'want_to_read', label: '想读' },
  { value: 'reading', label: '在读' },
  { value: 'read', label: '读过' },
];

export function BookForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { addBook, updateBook, getBook } = useBookStore();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [cover, setCover] = useState('');
  const [status, setStatus] = useState<string>('want_to_read');
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  // Load existing data in edit mode
  useEffect(() => {
    if (!id) return;
    getBook(id).then((book) => {
      if (book) {
        setTitle(book.title);
        setAuthor(book.author);
        setCover(book.cover || '');
        setStatus(book.status);
        setRating(book.rating || 0);
        setReview(book.review || '');
        setTags(book.tags);
      }
      setLoading(false);
    });
  }, [id, getBook]);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await compressImage(file, 400, 0.7);
      setCover(base64);
    } catch {
      showToast('error', '图片处理失败');
    }
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setTagInput('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) {
      showToast('warning', '请至少填写书名和作者');
      return;
    }
    setSaving(true);
    try {
      if (isEdit && id) {
        await updateBook(id, {
          title: title.trim(),
          author: author.trim(),
          cover: cover || undefined,
          status: status as 'want_to_read' | 'reading' | 'read',
          rating: rating || undefined,
          review: review.trim() || undefined,
          tags,
        });
        showToast('success', '书籍更新成功');
      } else {
        await addBook({
          title: title.trim(),
          author: author.trim(),
          cover: cover || undefined,
          status: status as 'want_to_read' | 'reading' | 'read',
          rating: rating || undefined,
          review: review.trim() || undefined,
          tags,
        });
        showToast('success', '书籍添加成功');
      }
      navigate('/books', { replace: true });
    } catch {
      showToast('error', '保存失败');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400 dark:text-gray-500">加载中...</div>;
  }

  return (
    <div className="space-y-5">
      <PageHeader title={isEdit ? '编辑书籍' : '添加书籍'} backTo={isEdit ? `/books/${id}` : '/books'} />

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Cover upload */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="relative w-28 h-36 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center cursor-pointer hover:bg-gray-200 dark:bg-gray-700 transition-colors"
          >
            {cover ? (
              <>
                <img src={cover} alt="Cover" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera size={24} className="text-white" />
                </div>
              </>
            ) : (
              <Camera size={28} className="text-gray-400 dark:text-gray-500" />
            )}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
        </div>

        <Input label="书名 *" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="请输入书名" />
        <Input label="作者 *" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="请输入作者" />

        {/* Status */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">阅读状态</label>
          <div className="flex gap-2">
            {statusOptions.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatus(value)}
                className={`px-4 py-2 text-sm rounded-full transition-colors cursor-pointer ${
                  status === value ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Rating */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">评分</label>
          <StarRating value={rating} onChange={setRating} size={24} />
        </div>

        <Textarea label="评价" value={review} onChange={(e) => setReview(e.target.value)} placeholder="写下你的想法..." rows={4} />

        {/* Tags */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">标签</label>
          <div className="flex gap-2">
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
              placeholder="输入标签后按回车"
              className="flex-1"
            />
            <Button type="button" variant="secondary" onClick={addTag}>添加</Button>
          </div>
          {tags.length > 0 && (
            <div className="flex gap-1.5 flex-wrap mt-2">
              {tags.map((tag) => (
                <Tag key={tag} label={tag} color="book" onRemove={() => setTags(tags.filter((t) => t !== tag))} />
              ))}
            </div>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={saving}>
          {saving ? '保存中...' : '保存'}
        </Button>
      </form>
    </div>
  );
}
