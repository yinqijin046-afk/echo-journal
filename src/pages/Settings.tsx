import { useState, useRef } from 'react';
import { Download, Upload, Trash2, Database, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PageHeader } from '@/components/layout/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { exportAllData, downloadJSON, importAllData } from '@/utils/export';
import { db } from '@/db';
import { useBookStore } from '@/stores/useBookStore';
import { useMovieStore } from '@/stores/useMovieStore';
import { useMusicStore } from '@/stores/useMusicStore';
import { useNoteStore } from '@/stores/useNoteStore';

function ThemeRow() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex items-center justify-between py-1">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-900/30">
          {theme === 'dark' ? <Moon size={18} className="text-purple-500" /> : <Sun size={18} className="text-amber-500" />}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">外观主题</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">当前: {theme === 'dark' ? '暗色模式' : '亮色模式'}</p>
        </div>
      </div>
      <button
        onClick={toggleTheme}
        className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
          theme === 'dark' ? 'bg-primary-500' : 'bg-gray-300'
        }`}
      >
        <div
          className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
            theme === 'dark' ? 'translate-x-[22px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export function Settings() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showClear, setShowClear] = useState(false);
  const { loadBooks } = useBookStore();
  const { loadMovies } = useMovieStore();
  const { loadMusic } = useMusicStore();
  const { loadNotes } = useNoteStore();

  const handleExport = async () => {
    try {
      const json = await exportAllData();
      downloadJSON(json);
      showToast('success', '数据导出成功');
    } catch { showToast('error', '导出失败'); }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = await importAllData(text);
      if (result.success) {
        showToast('success', result.message);
        loadBooks(); loadMovies(); loadMusic(); loadNotes();
      } else {
        showToast('error', result.message);
      }
    } catch { showToast('error', '导入失败，请检查文件格式'); }
    e.target.value = '';
  };

  const handleClear = async () => {
    await Promise.all([db.books.clear(), db.movies.clear(), db.music.clear(), db.notes.clear()]);
    loadBooks(); loadMovies(); loadMusic(); loadNotes();
    showToast('success', '所有数据已清除');
  };

  return (
    <div className="space-y-5">
      <PageHeader title="设置" />

      <Card className="p-5 space-y-5">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">外观</h3>

        <ThemeRow />
      </Card>

      <Card className="p-5 space-y-5">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">数据管理</h3>

        <div className="space-y-3">
          {/* Export */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30"><Download size={18} className="text-blue-500" /></div>
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">导出数据</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">将所有记录导出为 JSON 文件备份</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={handleExport}>导出</Button>
          </div>

          {/* Import */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30"><Upload size={18} className="text-green-500" /></div>
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">导入数据</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">从之前导出的 JSON 文件恢复数据</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>导入</Button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          </div>

          {/* Clear */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30"><Trash2 size={18} className="text-red-500" /></div>
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">清除所有数据</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">永久删除所有记录，此操作不可撤销</p>
              </div>
            </div>
            <Button variant="danger" size="sm" onClick={() => setShowClear(true)}>清除</Button>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">关于</h3>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary-50"><Database size={18} className="text-primary-500" /></div>
          <div>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Echo Journal v1.0</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">书影音与生活记录 · 数据存储于浏览器本地</p>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={showClear}
        onClose={() => setShowClear(false)}
        onConfirm={handleClear}
        title="清除所有数据"
        message="确定要清除所有记录吗？建议先导出数据备份。此操作不可撤销！"
        confirmLabel="确认清除"
        danger
      />
    </div>
  );
}
