import { db } from '@/db';

export async function exportAllData(): Promise<string> {
  const [books, movies, music, notes] = await Promise.all([
    db.books.toArray(),
    db.movies.toArray(),
    db.music.toArray(),
    db.notes.toArray(),
  ]);

  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    books,
    movies,
    music,
    notes,
  };

  return JSON.stringify(data, null, 2);
}

export function downloadJSON(json: string, filename = 'echo-journal-backup.json'): void {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importAllData(jsonString: string): Promise<{ success: boolean; message: string }> {
  try {
    const data = JSON.parse(jsonString);

    if (!data.version || !data.books || !data.movies || !data.music || !data.notes) {
      return { success: false, message: '无效的数据格式' };
    }

    await db.books.bulkPut(data.books);
    await db.movies.bulkPut(data.movies);
    await db.music.bulkPut(data.music);
    await db.notes.bulkPut(data.notes);

    const total = data.books.length + data.movies.length + data.music.length + data.notes.length;
    return { success: true, message: `成功导入 ${total} 条记录` };
  } catch {
    return { success: false, message: '解析数据失败，请检查文件格式' };
  }
}
