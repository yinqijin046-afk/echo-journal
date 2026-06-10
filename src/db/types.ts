export interface Book {
  id: string;
  title: string;
  author: string;
  cover?: string;
  isbn?: string;
  publisher?: string;
  publishYear?: number;
  status: 'want_to_read' | 'reading' | 'read';
  rating?: number;
  review?: string;
  tags: string[];
  startDate?: string;
  endDate?: string;
  pageCount?: number;
  currentPage?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Movie {
  id: string;
  title: string;
  director?: string;
  poster?: string;
  year?: number;
  country?: string;
  status: 'want_to_watch' | 'watching' | 'watched';
  rating?: number;
  review?: string;
  tags: string[];
  watchDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Music {
  id: string;
  title: string;
  artist: string;
  album?: string;
  cover?: string;
  genre?: string;
  status: 'want_to_listen' | 'listening' | 'listened';
  rating?: number;
  review?: string;
  tags: string[];
  listenDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  title?: string;
  content: string;
  images: string[];
  mood?: 'happy' | 'calm' | 'sad' | 'excited' | 'tired' | 'grateful';
  weather?: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy';
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TagCount {
  name: string;
  category: 'book' | 'movie' | 'music' | 'note';
  count: number;
}
