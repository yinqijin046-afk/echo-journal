import { Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { Home } from './pages/Home';
import { BookList } from './pages/books/BookList';
import { BookDetail } from './pages/books/BookDetail';
import { BookForm } from './pages/books/BookForm';
import { MovieList } from './pages/movies/MovieList';
import { MovieDetail } from './pages/movies/MovieDetail';
import { MovieForm } from './pages/movies/MovieForm';
import { MusicList } from './pages/music/MusicList';
import { MusicDetail } from './pages/music/MusicDetail';
import { MusicForm } from './pages/music/MusicForm';
import { NoteList } from './pages/notes/NoteList';
import { NoteDetail } from './pages/notes/NoteDetail';
import { NoteForm } from './pages/notes/NoteForm';
import { Stats } from './pages/Stats';
import { Settings } from './pages/Settings';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/books" element={<BookList />} />
        <Route path="/books/add" element={<BookForm />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/books/:id/edit" element={<BookForm />} />
        <Route path="/movies" element={<MovieList />} />
        <Route path="/movies/add" element={<MovieForm />} />
        <Route path="/movies/:id" element={<MovieDetail />} />
        <Route path="/movies/:id/edit" element={<MovieForm />} />
        <Route path="/music" element={<MusicList />} />
        <Route path="/music/add" element={<MusicForm />} />
        <Route path="/music/:id" element={<MusicDetail />} />
        <Route path="/music/:id/edit" element={<MusicForm />} />
        <Route path="/notes" element={<NoteList />} />
        <Route path="/notes/add" element={<NoteForm />} />
        <Route path="/notes/:id" element={<NoteDetail />} />
        <Route path="/notes/:id/edit" element={<NoteForm />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
