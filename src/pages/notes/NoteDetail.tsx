import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Share2 } from 'lucide-react';
import { useNoteStore } from '@/stores/useNoteStore';
import type { Note } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ShareCard } from '@/components/ShareCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDateFull } from '@/utils/date';

const moodLabels: Record<string, string> = { happy: '😊 开心', calm: '😌 平静', sad: '😢 难过', excited: '🎉 兴奋', tired: '😴 疲惫', grateful: '🙏 感恩' };
const weatherLabels: Record<string, string> = { sunny: '☀️ 晴', cloudy: '☁️ 多云', rainy: '🌧️ 雨', snowy: '❄️ 雪', windy: '💨 风' };

export function NoteDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getNote, deleteNote } = useNoteStore();
  const [note, setNote] = useState<Note | undefined>();
  const [showDelete, setShowDelete] = useState(false);
  const [showShare, setShowShare] = useState(false);

  useEffect(() => { if (id) getNote(id).then(setNote); }, [id, getNote]);

  if (!note) return <div className="text-center py-12 text-gray-400 dark:text-gray-500">加载中...</div>;

  return (
    <div className="space-y-5">
      <PageHeader title={note.title || '随笔'} backTo="/notes"
        action={
          <div className="flex gap-1">
            <button onClick={() => navigate(`/notes/${note.id}/edit`)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"><Pencil size={18} className="text-gray-500 dark:text-gray-400" /></button>
            <button onClick={() => setShowDelete(true)} className="p-2 rounded-lg hover:bg-red-50 dark:bg-red-900/30 cursor-pointer"><Trash2 size={18} className="text-red-400" /></button>
          </div>
        }
      />

      <Card className="p-5">
        <div className="flex items-center gap-3 mb-4">
          {note.mood && <span className="text-sm">{moodLabels[note.mood]}</span>}
          {note.weather && <span className="text-sm">{weatherLabels[note.weather]}</span>}
        </div>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{note.content}</p>

        {note.images.length > 0 && (
          <div className="grid grid-cols-3 gap-2 mt-4">
            {note.images.map((img, i) => (
              <img key={i} src={img} alt="" className="w-full aspect-square object-cover rounded-xl" />
            ))}
          </div>
        )}
      </Card>

      {note.tags.length > 0 && (
        <Card className="p-5"><h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">标签</h3><div className="flex gap-1.5 flex-wrap">{note.tags.map((tag) => <Tag key={tag} label={tag} color="note" />)}</div></Card>
      )}

      <Button variant="secondary" className="w-full" onClick={() => setShowShare(true)}><Share2 size={16} className="mr-2" /> 生成分享卡片</Button>
      <p className="text-xs text-gray-400 dark:text-gray-500 text-center">创建于 {formatDateFull(note.createdAt)}</p>

      <ShareCard
        open={showShare}
        onClose={() => setShowShare(false)}
        type="note"
        data={{ title: note.title || '随笔', subtitle: note.mood ? `心情: ${note.mood}` : '', cover: note.images[0], review: note.content.slice(0, 200) }}
      />

      <ConfirmDialog open={showDelete} onClose={() => setShowDelete(false)} onConfirm={async () => { await deleteNote(note.id); navigate('/notes', { replace: true }); }}
        title="删除随笔" message="确定要删除这篇随笔吗？此操作不可撤销。" confirmLabel="删除" danger />
    </div>
  );
}
