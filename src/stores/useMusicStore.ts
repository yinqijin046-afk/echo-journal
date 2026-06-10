import { create } from 'zustand';
import { db } from '@/db';
import type { Music } from '@/db/types';
import { getISODate } from '@/utils/date';
import { nanoid } from 'nanoid';

interface MusicStore {
  musicList: Music[];
  loading: boolean;
  loadMusic: () => Promise<void>;
  getMusic: (id: string) => Promise<Music | undefined>;
  addMusic: (music: Omit<Music, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateMusic: (id: string, updates: Partial<Music>) => Promise<void>;
  deleteMusic: (id: string) => Promise<void>;
  getAllTags: () => string[];
}

export const useMusicStore = create<MusicStore>((set, get) => ({
  musicList: [],
  loading: false,

  loadMusic: async () => {
    set({ loading: true });
    const musicList = await db.music.orderBy('createdAt').reverse().toArray();
    set({ musicList, loading: false });
  },

  getMusic: async (id: string) => {
    return db.music.get(id);
  },

  addMusic: async (musicData) => {
    const now = getISODate();
    const id = nanoid();
    const music: Music = { ...musicData, id, createdAt: now, updatedAt: now };
    await db.music.put(music);
    set({ musicList: [music, ...get().musicList] });
    return id;
  },

  updateMusic: async (id, updates) => {
    const existing = await db.music.get(id);
    if (!existing) return;
    const updated = { ...existing, ...updates, updatedAt: getISODate() };
    await db.music.put(updated);
    set({ musicList: get().musicList.map((m) => (m.id === id ? updated : m)) });
  },

  deleteMusic: async (id) => {
    await db.music.delete(id);
    set({ musicList: get().musicList.filter((m) => m.id !== id) });
  },

  getAllTags: () => {
    const tagSet = new Set<string>();
    get().musicList.forEach((m) => m.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  },
}));
