import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSurahList } from '../api.js';

// "Al-Ikhlas" and "ikhlas" both become "alikhlas" / "ikhlas"
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export default function Quran() {
  const [surahs, setSurahs] = useState([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSurahList()
      .then(setSurahs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Job 7: search by name or number. Empty search shows all.
  const q = clean(query);
  const shown = q
    ? surahs.filter((s) => clean(s.englishName).includes(q) || String(s.number) === query.trim())
    : surahs;

  return (
    <>
      <h1>Quran</h1>
      <input
        className="search"
        placeholder="Search a surah, e.g. Ikhlas"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && <p className="muted">{shown.length} surahs</p>}

      <div className="grid">
        {shown.map((s) => (
          <Link key={s.number} to={`/surah/${s.number}`} className="card surah-card">
            <span className="num">{s.number}</span>
            <div>
              <strong>{s.englishName}</strong>
              <div className="muted">{s.englishNameTranslation} · {s.numberOfAyahs} verses</div>
            </div>
            <span className="arabic-name">{s.name}</span>
          </Link>
        ))}
      </div>
    </>
  );
}