import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useMusicStore } from '@/stores/useMusicStore';
import type { Music } from '@/db/types';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';
import { StarRating } from '@/components/ui/StarRating';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatDate } from '@/utils/date';

const statusLabels: Record<string, string> = { want_to_listen: '想听', listening: '在听', listened: '听过' };
const statusTabs = [
  { key: 'all', label: '全部' },
  { key: 'want_to_listen', label: '想听' },
  { key: 'listening', label: '在听' },
  { key: 'listened', label: '听过' },
];

export function MusicList() {
  const navigate = useNavigate();
  const { musicList, loading, loadMusic, getAllTags } = useMusicStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const allTags = getAllTags();

  useEffect(() => { loadMusic(); }, [loadMusic]);

  const filtered = musicList.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (search && !m.title.includes(search) && !m.artist.includes(search)) return false;
    if (selectedTags.length && !selectedTags.some((t) => m.tags.includes(t))) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="音乐"
        action={
          <button onClick={() => navigate('/music/add')} className="p-2 rounded-xl bg-primary-500 text-white shadow-sm hover:bg-primary-600 transition-colors cursor-pointer">
            <Plus size={20} />
          </button>
        }
      />

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input type="text" placeholder="搜索歌曲或艺人..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100" />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {statusTabs.map(({ key, label }) => (
          <button key={key} onClick={() => setStatusFilter(key)}
            className={`px-3 py-1.5 text-sm rounded-full whitespace-nowrap transition-colors cursor-pointer ${statusFilter === key ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:bg-gray-950'}`}>
            {label}
          </button>
        ))}
      </div>

      {allTags.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {allTags.map((tag) => (
            <button key={tag} onClick={() => setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])} className="cursor-pointer">
              <Tag label={tag} color={selectedTags.includes(tag) ? 'music' : 'gray'} size="sm" />
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500 text-sm">加载中...</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="还没有音乐记录" description="开始记录你喜欢的音乐吧" action={<Button onClick={() => navigate('/music/add')}>添加第一首音乐</Button>} />
      ) : (
        <div className="space-y-3">
          {filtered.map((music: Music) => (
            <Card key={music.id} onClick={() => navigate(`/music/${music.id}`)} className="p-4">
              <div className="flex gap-4">
                {music.cover ? (
                  <img src={music.cover} alt={music.title} className="w-14 h-14 object-cover rounded-xl shrink-0" />
                ) : (
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl shrink-0 flex items-center justify-center">
                    <span className="text-emerald-400 text-xs font-medium">🎵</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{music.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{music.artist}{music.album && ` · ${music.album}`}</p>
                  {music.rating ? <StarRating value={music.rating} readonly size={14} /> : null}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">{statusLabels[music.status]}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">{formatDate(music.createdAt)}</span>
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
