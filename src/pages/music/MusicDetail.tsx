import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Share2 } from 'lucide-react';
import { useMusicStore } from '@/stores/useMusicStore';
import type { Music } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ShareCard } from '@/components/ShareCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDateFull } from '@/utils/date';

const statusLabels: Record<string, string> = { want_to_listen: '想听', listening: '在听', listened: '听过' };

export function MusicDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getMusic, deleteMusic } = useMusicStore();
  const [music, setMusic] = useState<Music | undefined>();
  const [showDelete, setShowDelete] = useState(false);
  const [showShare, setShowShare] = useState(false);

  useEffect(() => { if (id) getMusic(id).then(setMusic); }, [id, getMusic]);

  if (!music) return <div className="text-center py-12 text-gray-400 dark:text-gray-500">加载中...</div>;

  return (
    <div className="space-y-5">
      <PageHeader title="音乐详情" backTo="/music"
        action={
          <div className="flex gap-1">
            <button onClick={() => navigate(`/music/${music.id}/edit`)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"><Pencil size={18} className="text-gray-500 dark:text-gray-400" /></button>
            <button onClick={() => setShowDelete(true)} className="p-2 rounded-lg hover:bg-red-50 dark:bg-red-900/30 cursor-pointer"><Trash2 size={18} className="text-red-400" /></button>
          </div>
        }
      />

      <Card className="p-5">
        <div className="flex gap-5">
          {music.cover ? (
            <img src={music.cover} alt={music.title} className="w-24 h-24 object-cover rounded-xl shrink-0 shadow-sm" />
          ) : (
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl shrink-0 flex items-center justify-center">
              <span className="text-emerald-400 text-3xl">🎵</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{music.title}</h2>
            <p className="text-base text-gray-600 dark:text-gray-400 mt-1">{music.artist}</p>
            {music.album && <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">专辑: {music.album}</p>}
            {music.genre && <p className="text-sm text-gray-400 dark:text-gray-500">风格: {music.genre}</p>}
            <div className="mt-2"><StarRating value={music.rating} readonly size={16} /></div>
            <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">{statusLabels[music.status]}</span>
          </div>
        </div>
      </Card>

      {music.review && (
        <Card className="p-5"><h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">我的评价</h3><p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{music.review}</p></Card>
      )}

      {music.tags.length > 0 && (
        <Card className="p-5"><h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">标签</h3><div className="flex gap-1.5 flex-wrap">{music.tags.map((tag) => <Tag key={tag} label={tag} color="music" />)}</div></Card>
      )}

      <Button variant="secondary" className="w-full" onClick={() => setShowShare(true)}><Share2 size={16} className="mr-2" /> 生成分享卡片</Button>
      <p className="text-xs text-gray-400 dark:text-gray-500 text-center">创建于 {formatDateFull(music.createdAt)}</p>

      <ShareCard
        open={showShare}
        onClose={() => setShowShare(false)}
        type="music"
        data={{ title: music.title, subtitle: music.artist, cover: music.cover, rating: music.rating, review: music.review, extra: music.album }}
      />

      <ConfirmDialog open={showDelete} onClose={() => setShowDelete(false)} onConfirm={async () => { await deleteMusic(music.id); navigate('/music', { replace: true }); }}
        title="删除音乐" message={`确定要删除《${music.title}》吗？此操作不可撤销。`} confirmLabel="删除" danger />
    </div>
  );
}
