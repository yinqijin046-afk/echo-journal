import { useRef, useState } from 'react';
import { Download, Share2, Loader2 } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { useToast } from './ui/Toast';
import { generateShareImage, downloadImage, shareImage } from '@/utils/share';

type CardType = 'book' | 'movie' | 'music' | 'note';

interface ShareCardProps {
  open: boolean;
  onClose: () => void;
  type: CardType;
  data: {
    title: string;
    subtitle: string;
    cover?: string;
    rating?: number;
    review?: string;
    extra?: string;
  };
}

const typeConfig: Record<CardType, { label: string; gradient: string; bgGradient: string; icon: string }> = {
  book: { label: '书籍', gradient: 'from-indigo-500 to-purple-600', bgGradient: 'from-indigo-50 to-purple-50', icon: '📚' },
  movie: { label: '电影', gradient: 'from-amber-500 to-orange-600', bgGradient: 'from-amber-50 to-orange-50', icon: '🎬' },
  music: { label: '音乐', gradient: 'from-emerald-500 to-teal-600', bgGradient: 'from-emerald-50 to-teal-50', icon: '🎵' },
  note: { label: '随笔', gradient: 'from-pink-500 to-rose-600', bgGradient: 'from-pink-50 to-rose-50', icon: '✍️' },
};

export function ShareCard({ open, onClose, type, data }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);
  const { showToast } = useToast();
  const config = typeConfig[type];

  const stars = data.rating ? '⭐'.repeat(data.rating) : '';

  const handleGenerate = async () => {
    if (!cardRef.current) return;
    setGenerating(true);
    try {
      const dataUrl = await generateShareImage(cardRef.current);
      await shareImage(dataUrl);
      showToast('success', '分享图片已生成');
    } catch {
      showToast('error', '生成失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setGenerating(true);
    try {
      const dataUrl = await generateShareImage(cardRef.current);
      downloadImage(dataUrl, `echo-${type}-${data.title}.png`);
      showToast('success', '图片已下载');
    } catch {
      showToast('error', '生成失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="分享卡片">
      <div className="space-y-4">
        {/* Card Preview */}
        <div
          ref={cardRef}
          className={`w-full aspect-[4/5] rounded-2xl bg-gradient-to-br ${config.bgGradient} p-6 flex flex-col justify-between shadow-inner relative overflow-hidden`}
        >
          {/* Decorative circles */}
          <div className="absolute top-[-40px] right-[-40px] w-40 h-40 rounded-full bg-white dark:bg-gray-800/30" />
          <div className="absolute bottom-[-20px] left-[-20px] w-32 h-32 rounded-full bg-white dark:bg-gray-800/20" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">{config.icon}</span>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800/80 px-3 py-1 rounded-full">
                Echo Journal
              </span>
            </div>

            {data.cover ? (
              <img src={data.cover} alt={data.title} className="w-20 h-28 object-cover rounded-xl shadow-lg mb-4" />
            ) : (
              <div className={`w-20 h-28 rounded-xl bg-gradient-to-br ${config.gradient} shadow-lg mb-4 flex items-center justify-center text-white text-2xl`}>
                {config.icon}
              </div>
            )}

            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 leading-tight">{data.title}</h2>
            <p className="text-base text-gray-600 dark:text-gray-400 mt-1">{data.subtitle}</p>
            {data.extra && <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">{data.extra}</p>}
          </div>

          <div className="relative z-10">
            {stars && <p className="text-xl mb-3">{stars}</p>}
            {data.review && (
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-4 bg-white dark:bg-gray-800/60 rounded-xl p-3">
                {data.review}
              </p>
            )}
            <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${config.gradient}`} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={handleDownload} disabled={generating}>
            {generating ? <Loader2 size={16} className="animate-spin mr-2" /> : <Download size={16} className="mr-2" />}
            下载图片
          </Button>
          <Button className="flex-1" onClick={handleGenerate} disabled={generating}>
            {generating ? <Loader2 size={16} className="animate-spin mr-2" /> : <Share2 size={16} className="mr-2" />}
            分享
          </Button>
        </div>
      </div>
    </Modal>
  );
}
