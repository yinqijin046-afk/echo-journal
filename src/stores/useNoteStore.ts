import { create } from 'zustand';
import { db } from '@/db';
import type { Note } from '@/db/types';
import { getISODate } from '@/utils/date';
import { nanoid } from 'nanoid';

interface NoteStore {
  notes: Note[];
  loading: boolean;
  loadNotes: () => Promise<void>;
  getNote: (id: string) => Promise<Note | undefined>;
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  getAllTags: () => string[];
}

export const useNoteStore = create<NoteStore>((set, get) => ({
  notes: [],
  loading: false,

  loadNotes: async () => {
    set({ loading: true });
    const notes = await db.notes.orderBy('createdAt').reverse().toArray();
    set({ notes, loading: false });
  },

  getNote: async (id: string) => {
    return db.notes.get(id);
  },

  addNote: async (noteData) => {
    const now = getISODate();
    const id = nanoid();
    const note: Note = { ...noteData, id, createdAt: now, updatedAt: now };
    await db.notes.put(note);
    set({ notes: [note, ...get().notes] });
    return id;
  },

  updateNote: async (id, updates) => {
    const existing = await db.notes.get(id);
    if (!existing) return;
    const updated = { ...existing, ...updates, updatedAt: getISODate() };
    await db.notes.put(updated);
    set({ notes: get().notes.map((n) => (n.id === id ? updated : n)) });
  },

  deleteNote: async (id) => {
    await db.notes.delete(id);
    set({ notes: get().notes.filter((n) => n.id !== id) });
  },

  getAllTags: () => {
    const tagSet = new Set<string>();
    get().notes.forEach((n) => n.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  },
}));
