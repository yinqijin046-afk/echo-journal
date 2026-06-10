import Dexie, { type Table } from 'dexie';
import type { Book, Movie, Music, Note } from './types';

class EchoDatabase extends Dexie {
  books!: Table<Book, string>;
  movies!: Table<Movie, string>;
  music!: Table<Music, string>;
  notes!: Table<Note, string>;

  constructor() {
    super('EchoJournal');

    this.version(1).stores({
      books: 'id, title, author, status, rating, createdAt',
      movies: 'id, title, director, status, rating, createdAt',
      music: 'id, title, artist, status, rating, createdAt',
      notes: 'id, title, mood, weather, createdAt',
    });
  }
}

export const db = new EchoDatabase();
