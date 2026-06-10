import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ImagePlus, X } from 'lucide-react';
import { useNoteStore } from '@/stores/useNoteStore';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { useImageUpload } from '@/hooks/useImageUpload';
import type { Note } from '@/db/types';

const moods = [
  { value: 'happy', emoji: '😊', label: '开心' },
  { value: 'calm', emoji: '😌', label: '平静' },
  { value: 'sad', emoji: '😢', label: '难过' },
  { value: 'excited', emoji: '🎉', label: '兴奋' },
  { value: 'tired', emoji: '😴', label: '疲惫' },
  { value: 'grateful', emoji: '🙏', label: '感恩' },
];

const weathers = [
  { value: 'sunny', emoji: '☀️', label: '晴' },
  { value: 'cloudy', emoji: '☁️', label: '多云' },
  { value: 'rainy', emoji: '🌧️', label: '雨' },
  { value: 'snowy', emoji: '❄️', label: '雪' },
  { value: 'windy', emoji: '💨', label: '风' },
];

export function NoteForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { addNote, updateNote, getNote } = useNoteStore();
  const { showToast } = useToast();
  const { images, uploading: imgUploading, error: imgError, addImages, removeImage, setImages } = useImageUpload(9);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<string | undefined>();
  const [weather, setWeather] = useState<string | undefined>();
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!id) return;
    getNote(id).then((note) => {
      if (note) {
        setTitle(note.title || '');
        setContent(note.content);
        setMood(note.mood);
        setWeather(note.weather);
        setTags(note.tags);
        // Pre-fill images in edit mode by replacing the hook's internal state
        if (note.images.length > 0) setImages(note.images);
      }
      setLoading(false);
    });
  }, [id, getNote, setImages]);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) { setTags([...tags, t]); setTagInput(''); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) { showToast('warning', '请输入随笔内容'); return; }
    setSaving(true);
    try {
      const data = {
        title: title.trim() || undefined,
        content: content.trim(),
        images,
        mood: mood as Note['mood'],
        weather: weather as Note['weather'],
        tags,
      };
      if (isEdit && id) {
        await updateNote(id, data);
        showToast('success', '随笔更新成功');
      } else {
        await addNote(data);
        showToast('success', '随笔保存成功');
      }
      navigate('/notes', { replace: true });
    } catch { showToast('error', '保存失败'); } finally { setSaving(false); }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400 dark:text-gray-500">加载中...</div>;
  }

  return (
    <div className="space-y-5">
      <PageHeader title={isEdit ? '编辑随笔' : '写随笔'} backTo={isEdit ? `/notes/${id}` : '/notes'} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="标题（可选）" />

        <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="今天想记录些什么..." rows={6} />

        {/* Images */}
        <div>
          <div className="flex gap-2 flex-wrap">
            {images.map((img, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)} className="absolute top-0.5 right-0.5 p-0.5 bg-black/50 rounded-full cursor-pointer">
                  <X size={12} className="text-white" />
                </button>
              </div>
            ))}
            {images.length < 9 && (
              <label className="w-20 h-20 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center cursor-pointer hover:bg-gray-200 dark:bg-gray-700 transition-colors">
                <ImagePlus size={24} className="text-gray-400 dark:text-gray-500" />
                <input type="file" accept="image/*" multiple className="hidden"
                  onChange={(e) => { if (e.target.files) addImages(e.target.files); e.target.value = ''; }} />
              </label>
            )}
          </div>
          {imgUploading && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">图片处理中...</p>}
          {imgError && <p className="text-xs text-red-500 mt-1">{imgError}</p>}
        </div>

        {/* Mood */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">心情</label>
          <div className="flex gap-2 flex-wrap">
            {moods.map(({ value, emoji, label }) => (
              <button key={value} type="button" onClick={() => setMood(mood === value ? undefined : value)}
                className={`px-3 py-1.5 text-sm rounded-full transition-colors cursor-pointer ${mood === value ? 'bg-pink-100 text-pink-700 border border-pink-300' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600'}`}>
                {emoji} {label}
              </button>
            ))}
          </div>
        </div>

        {/* Weather */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">天气</label>
          <div className="flex gap-2 flex-wrap">
            {weathers.map(({ value, emoji, label }) => (
              <button key={value} type="button" onClick={() => setWeather(weather === value ? undefined : value)}
                className={`px-3 py-1.5 text-sm rounded-full transition-colors cursor-pointer ${weather === value ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600'}`}>
                {emoji} {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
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
              {tags.map((tag) => <Tag key={tag} label={tag} color="note" onRemove={() => setTags(tags.filter((t) => t !== tag))} />)}
            </div>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={saving}>{saving ? '保存中...' : '保存'}</Button>
      </form>
    </div>
  );
}
