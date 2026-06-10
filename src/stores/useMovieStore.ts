import { create } from 'zustand';
import { db } from '@/db';
import type { Movie } from '@/db/types';
import { getISODate } from '@/utils/date';
import { nanoid } from 'nanoid';

interface MovieStore {
  movies: Movie[];
  loading: boolean;
  loadMovies: () => Promise<void>;
  getMovie: (id: string) => Promise<Movie | undefined>;
  addMovie: (movie: Omit<Movie, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateMovie: (id: string, updates: Partial<Movie>) => Promise<void>;
  deleteMovie: (id: string) => Promise<void>;
  getAllTags: () => string[];
}

export const useMovieStore = create<MovieStore>((set, get) => ({
  movies: [],
  loading: false,

  loadMovies: async () => {
    set({ loading: true });
    const movies = await db.movies.orderBy('createdAt').reverse().toArray();
    set({ movies, loading: false });
  },

  getMovie: async (id: string) => {
    return db.movies.get(id);
  },

  addMovie: async (movieData) => {
    const now = getISODate();
    const id = nanoid();
    const movie: Movie = { ...movieData, id, createdAt: now, updatedAt: now };
    await db.movies.put(movie);
    set({ movies: [movie, ...get().movies] });
    return id;
  },

  updateMovie: async (id, updates) => {
    const existing = await db.movies.get(id);
    if (!existing) return;
    const updated = { ...existing, ...updates, updatedAt: getISODate() };
    await db.movies.put(updated);
    set({ movies: get().movies.map((m) => (m.id === id ? updated : m)) });
  },

  deleteMovie: async (id) => {
    await db.movies.delete(id);
    set({ movies: get().movies.filter((m) => m.id !== id) });
  },

  getAllTags: () => {
    const tagSet = new Set<string>();
    get().movies.forEach((m) => m.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  },
}));
