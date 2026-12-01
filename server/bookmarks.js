import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { getBookmarks, deleteBookmark, getSurahList } from '../api.js';

export default function Bookmarks() {
  const { reader } = useAuth();
  const [items, setItems] = useState([]);
  const [names, setNames] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!reader) return;
    Promise.all([getBookmarks(), getSurahList()])
      .then(([bm, surahs]) => {
        setItems(bm);
        setNames(Object.fromEntries(surahs.map((s) => [s.number, s.englishName])));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [reader]);

  if (!reader) return <Navigate to="/login" replace />;

  async function remove(id) {
    try {
      await deleteBookmark(id);
      setItems((list) => list.filter((b) => b.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <h1>Bookmarks</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && <p className="muted">{items.length} bookmarks</p>}

      {items.map((b) => (
        <div key={b.id} className="card surah-card" style={{ marginBottom: '0.6rem' }}>
          <span className="num">{b.surah}</span>
          <Link to={`/surah/${b.surah}?verse=${b.ayah}`} style={{ flex: 1 }}>
            <strong>{names[b.surah] || `Surah ${b.surah}`}</strong>
            <div className="muted">Surah {b.surah}, verse {b.ayah}</div>
          </Link>
          <button className="lang-switch-btn" onClick={() => remove(b.id)}>Remove</button>
        </div>
      ))}
    </>
  );
}