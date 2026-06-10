import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useNoteStore } from '@/stores/useNoteStore';
import type { Note } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDate } from '@/utils/date';

const moodEmoji: Record<string, string> = {
  happy: '😊', calm: '😌', sad: '😢', excited: '🎉', tired: '😴', grateful: '🙏',
};
const weatherEmoji: Record<string, string> = {
  sunny: '☀️', cloudy: '☁️', rainy: '🌧️', snowy: '❄️', windy: '💨',
};

export function NoteList() {
  const navigate = useNavigate();
  const { notes, loading, loadNotes, getAllTags } = useNoteStore();
  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const allTags = getAllTags();

  useEffect(() => { loadNotes(); }, [loadNotes]);

  const filtered = notes.filter((n) => {
    if (search && !(n.title || '').includes(search) && !n.content.includes(search)) return false;
    if (selectedTags.length && !selectedTags.some((t) => n.tags.includes(t))) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="随笔"
        action={
          <button onClick={() => navigate('/notes/add')}
            className="p-2 rounded-xl bg-primary-500 text-white shadow-sm hover:bg-primary-600 transition-colors cursor-pointer">
            <Plus size={20} />
          </button>
        }
      />

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input type="text" placeholder="搜索随笔..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100" />
      </div>

      {allTags.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {allTags.map((tag) => (
            <button key={tag} onClick={() => setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])} className="cursor-pointer">
              <Tag label={tag} color={selectedTags.includes(tag) ? 'note' : 'gray'} size="sm" />
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500 text-sm">加载中...</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="还没有随笔" description="开始记录你的生活点滴吧" action={<Button onClick={() => navigate('/notes/add')}>写第一篇随笔</Button>} />
      ) : (
        <div className="space-y-3">
          {filtered.map((note: Note) => (
            <Card key={note.id} onClick={() => navigate(`/notes/${note.id}`)} className="p-4">
              {note.title && <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{note.title}</h3>}
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 leading-relaxed whitespace-pre-wrap">{note.content}</p>

              {note.images.length > 0 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {note.images.slice(0, 4).map((img, i) => (
                    <img key={i} src={img} alt="" className="w-16 h-16 object-cover rounded-lg shrink-0" />
                  ))}
                  {note.images.length > 4 && (
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-lg shrink-0 flex items-center justify-center text-xs text-gray-400 dark:text-gray-500">
                      +{note.images.length - 4}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 mt-3 flex-wrap">
                {note.mood && <span className="text-sm">{moodEmoji[note.mood]}</span>}
                {note.weather && <span className="text-sm">{weatherEmoji[note.weather]}</span>}
                {note.tags.map((tag) => <Tag key={tag} label={tag} color="note" size="sm" />)}
                <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">{formatDate(note.createdAt)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
