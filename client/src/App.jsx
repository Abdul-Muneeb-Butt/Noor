import { Routes, Route, Link } from 'react-router-dom';
import Quran from './pages/Quran.jsx';
import Surah from './pages/Surah.jsx';

export default function App() {
  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">Noor</Link>
        <nav>
          <Link to="/">Quran</Link>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Quran />} />
          <Route path="/surah/:id" element={<Surah />} />
        </Routes>
      </main>
    </>
  );
}