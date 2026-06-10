import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { useMovieStore } from '@/stores/useMovieStore';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { StarRating } from '@/components/ui/StarRating';
import { Tag } from '@/components/ui/Tag';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { compressImage } from '@/utils/image';

const statusOptions = [
  { value: 'want_to_watch', label: '想看' },
  { value: 'watching', label: '在看' },
  { value: 'watched', label: '看过' },
];

export function MovieForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { addMovie, updateMovie, getMovie } = useMovieStore();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [director, setDirector] = useState('');
  const [poster, setPoster] = useState('');
  const [year, setYear] = useState('');
  const [country, setCountry] = useState('');
  const [status, setStatus] = useState<string>('want_to_watch');
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!id) return;
    getMovie(id).then((movie) => {
      if (movie) {
        setTitle(movie.title);
        setDirector(movie.director || '');
        setPoster(movie.poster || '');
        setYear(movie.year ? String(movie.year) : '');
        setCountry(movie.country || '');
        setStatus(movie.status);
        setRating(movie.rating || 0);
        setReview(movie.review || '');
        setTags(movie.tags);
      }
      setLoading(false);
    });
  }, [id, getMovie]);

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setPoster(await compressImage(file, 400, 0.7)); } catch { showToast('error', '图片处理失败'); }
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) { setTags([...tags, t]); setTagInput(''); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { showToast('warning', '请至少填写片名'); return; }
    setSaving(true);
    try {
      const data = {
        title: title.trim(),
        director: director.trim() || undefined,
        poster: poster || undefined,
        year: year ? parseInt(year) : undefined,
        country: country.trim() || undefined,
        status: status as 'want_to_watch' | 'watching' | 'watched',
        rating: rating || undefined,
        review: review.trim() || undefined,
        tags,
      };
      if (isEdit && id) {
        await updateMovie(id, data);
        showToast('success', '电影更新成功');
      } else {
        await addMovie(data);
        showToast('success', '电影添加成功');
      }
      navigate('/movies', { replace: true });
    } catch { showToast('error', '保存失败'); }
    finally { setSaving(false); }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400 dark:text-gray-500">加载中...</div>;
  }

  return (
    <div className="space-y-5">
      <PageHeader title={isEdit ? '编辑电影' : '添加电影'} backTo={isEdit ? `/movies/${id}` : '/movies'} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex justify-center">
          <button type="button" onClick={() => fileInputRef.current?.click()}
            className="relative w-28 h-36 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center cursor-pointer hover:bg-gray-200 dark:bg-gray-700 transition-colors">
            {poster ? (
              <>
                <img src={poster} alt="Poster" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera size={24} className="text-white" />
                </div>
              </>
            ) : <Camera size={28} className="text-gray-400 dark:text-gray-500" />}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePosterUpload} className="hidden" />
        </div>

        <Input label="片名 *" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="请输入片名" />
        <Input label="导演" value={director} onChange={(e) => setDirector(e.target.value)} placeholder="请输入导演" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="年份" type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2025" />
          <Input label="国家/地区" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="中国" />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">观看状态</label>
          <div className="flex gap-2">
            {statusOptions.map(({ value, label }) => (
              <button key={value} type="button" onClick={() => setStatus(value)}
                className={`px-4 py-2 text-sm rounded-full transition-colors cursor-pointer ${status === value ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">评分</label>
          <StarRating value={rating} onChange={setRating} size={24} />
        </div>

        <Textarea label="评价" value={review} onChange={(e) => setReview(e.target.value)} placeholder="写下你的想法..." rows={4} />

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">标签</label>
          <div className="flex gap-2">
            <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
              placeholder="输入标签后按回车" className="flex-1" />
            <Button type="button" variant="secondary" onClick={addTag}>添加</Button>
          </div>
          {tags.length > 0 && (
            <div className="flex gap-1.5 flex-wrap mt-2">
              {tags.map((tag) => (
                <Tag key={tag} label={tag} color="movie" onRemove={() => setTags(tags.filter((t) => t !== tag))} />
              ))}
            </div>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={saving}>{saving ? '保存中...' : '保存'}</Button>
      </form>
    </div>
  );
}
