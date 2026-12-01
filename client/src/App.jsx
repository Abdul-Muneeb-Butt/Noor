import { Routes, Route, Link } from 'react-router-dom';
import Quran from './pages/Quran.jsx';
import Surah from './pages/Surah.jsx';
import Login from './pages/Login.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import { useAuth } from './AuthContext.jsx';
import Hadith from "./pages/Hadith";
import HadithBook from "./pages/HadithBook";
import HadithChapter from "./pages/HadithChapter";
export default function App() {
  const { reader, logout } = useAuth();

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">Noor</Link>
        <nav>
          <Link to="/">Quran</Link>
          <Link to="/bookmarks">Bookmarks</Link>
          {reader ? (
            <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>Sign out</a>
          ) : (
            <Link to="/login">Sign in</Link>
          )}
          <Link to="/hadith">Hadith</Link>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Quran />} />
          <Route path="/surah/:id" element={<Surah />} />
          <Route path="/login" element={<Login />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/hadith" element={<Hadith />} />
          <Route path="/hadith/:bookId"element={<HadithBook />}/>
          <Route path="/hadith/:bookId/:chapterId" element={<HadithChapter />}/>
        </Routes>
      </main>
    </>
  );
}