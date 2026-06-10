import { create } from 'zustand';
import { db } from '@/db';
import type { Book } from '@/db/types';
import { getISODate } from '@/utils/date';
import { nanoid } from 'nanoid';

interface BookStore {
  books: Book[];
  loading: boolean;
  loadBooks: () => Promise<void>;
  getBook: (id: string) => Promise<Book | undefined>;
  addBook: (book: Omit<Book, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateBook: (id: string, updates: Partial<Book>) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
  getAllTags: () => string[];
}

export const useBookStore = create<BookStore>((set, get) => ({
  books: [],
  loading: false,

  loadBooks: async () => {
    set({ loading: true });
    const books = await db.books.orderBy('createdAt').reverse().toArray();
    set({ books, loading: false });
  },

  getBook: async (id: string) => {
    return db.books.get(id);
  },

  addBook: async (bookData) => {
    const now = getISODate();
    const id = nanoid();
    const book: Book = { ...bookData, id, createdAt: now, updatedAt: now };
    await db.books.put(book);
    set({ books: [book, ...get().books] });
    return id;
  },

  updateBook: async (id, updates) => {
    const existing = await db.books.get(id);
    if (!existing) return;
    const updated = { ...existing, ...updates, updatedAt: getISODate() };
    await db.books.put(updated);
    set({ books: get().books.map((b) => (b.id === id ? updated : b)) });
  },

  deleteBook: async (id) => {
    await db.books.delete(id);
    set({ books: get().books.filter((b) => b.id !== id) });
  },

  getAllTags: () => {
    const tagSet = new Set<string>();
    get().books.forEach((b) => b.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  },
}));
