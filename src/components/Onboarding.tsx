import { useState, useEffect } from 'react';
import { ArrowRight, BookOpen, Star, BarChart3 } from 'lucide-react';

interface Screen {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

const screens: Screen[] = [
  {
    icon: <BookOpen size={48} className="text-indigo-500" />,
    title: '记录你的书影音',
    description: '随时记录读过的书、看过的电影、听过的音乐，打造专属的数字生活档案。',
    color: 'from-indigo-500 to-purple-500',
  },
  {
    icon: <Star size={48} className="text-amber-500" />,
    title: '打分和写感想',
    description: '为每部作品评星打分，写下你的真实感受，沉淀阅读和观影的思考。',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: <BarChart3 size={48} className="text-emerald-500" />,
    title: '年度回顾与分享',
    description: '生成精美的年度报告卡片，查看你的统计数据和成长轨迹，分享给朋友。',
    color: 'from-emerald-500 to-teal-500',
  },
];

interface OnboardingProps {
  open: boolean;
  onClose: () => void;
}

export function Onboarding({ open, onClose }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setStep(0);
      // Small delay for entrance animation
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [open]);

  if (!open) return null;

  const handleNext = () => {
    if (step < screens.length - 1) {
      setStep(step + 1);
    } else {
      setVisible(false);
      setTimeout(() => {
        localStorage.setItem('echo_onboarded', 'true');
        onClose();
      }, 200);
    }
  };

  const screen = screens[step];

  return (
    <div className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center transition-all duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}
        onClick={handleNext}
      />

      {/* Card */}
      <div
        className={`relative w-full sm:max-w-md bg-white dark:bg-gray-800 rounded-t-3xl sm:rounded-3xl p-8 pb-10 transition-all duration-500 ${
          visible ? 'translate-y-0 scale-100' : 'translate-y-8 scale-95'
        }`}
      >
        {/* Skip button */}
        <button
          onClick={() => {
            setVisible(false);
            setTimeout(() => {
              localStorage.setItem('echo_onboarded', 'true');
              onClose();
            }, 200);
          }}
          className="absolute top-4 right-4 text-sm text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer"
        >
          跳过
        </button>

        {/* Step indicator */}
        <div className="flex justify-center gap-2 mb-8">
          {screens.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-8 bg-primary-500' : 'w-1.5 bg-gray-200 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>

        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${screen.color} flex items-center justify-center shadow-lg`}>
            {screen.icon}
          </div>
        </div>

        {/* Content */}
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 text-center mb-3">
          {screen.title}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center leading-relaxed px-2">
          {screen.description}
        </p>

        {/* Action */}
        <button
          onClick={handleNext}
          className={`mt-8 w-full py-3 rounded-xl font-semibold text-white cursor-pointer flex items-center justify-center gap-2 transition-all active:scale-95 ${
            step < screens.length - 1
              ? 'bg-primary-500 hover:bg-primary-600 shadow-lg shadow-primary-500/25'
              : 'bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600 shadow-lg shadow-primary-500/30'
          }`}
        >
          {step < screens.length - 1 ? (
            <>
              下一步 <ArrowRight size={18} />
            </>
          ) : (
            '开始使用'
          )}
        </button>
      </div>
    </div>
  );
}
