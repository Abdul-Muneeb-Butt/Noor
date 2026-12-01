import { useCallback, useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getSurah, getBookmarks, addBookmark } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import AudioPlayer from '../components/AudioPlayer.jsx';
import Verse from '../components/Verse.jsx';

export default function Surah() {
  const { id } = useParams();
  const number = Number(id);
  const { reader } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [lang, setLang] = useState(localStorage.getItem('noor_lang') || 'en');
  const [highlight, setHighlight] = useState(localStorage.getItem('noor_highlight') !== '0');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [playingAyah, setPlayingAyah] = useState(null);
  const [fraction, setFraction] = useState(0);
  const [marks, setMarks] = useState({}); // { verseNumber: bookmarkId } for this surah
  const [note, setNote] = useState('');

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError('');
    getSurah(number, lang)
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message));
    return () => { cancelled = true; };
  }, [number, lang]);

  // Load my bookmarks for this surah
  useEffect(() => {
    setMarks({});
    if (!reader) return;
    getBookmarks()
      .then((list) => {
        const mine = {};
        list.filter((b) => b.surah === number).forEach((b) => { mine[b.ayah] = b.id; });
        setMarks(mine);
      })
      .catch(() => {});
  }, [reader, number]);

  // Keep the playing verse in the middle of the screen
  useEffect(() => {
    if (playingAyah) {
      document.getElementById(`v-${playingAyah}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [playingAyah]);

  // Coming from the Bookmarks page: jump to that verse
  useEffect(() => {
    const verse = params.get('verse');
    if (data && verse) {
      setTimeout(() => document.getElementById(`v-${verse}`)?.scrollIntoView({ block: 'center' }), 150);
    }
  }, [data]);

  // Short message (saved / already bookmarked), hidden after 3 seconds
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(''), 3000);
    return () => clearTimeout(t);
  }, [note]);

  // Jobs 17-19: the server decides if the bookmark is saved
  const bookmark = useCallback(async (ayah) => {
    if (!reader) { navigate('/login'); return; }
    try {
      const saved = await addBookmark(number, ayah);
      setMarks((m) => ({ ...m, [ayah]: saved.id }));
      setNote('Bookmark saved.');
    } catch (e) {
      setNote(e.message);
    }
  }, [reader, number, navigate]);

  function changeLang(value) {
    setLang(value);
    localStorage.setItem('noor_lang', value);
  }

  function changeHighlight(on) {
    setHighlight(on);
    localStorage.setItem('noor_highlight', on ? '1' : '0');
  }

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const { info, arabic, translation } = data;
  const showBismillah = number !== 1 && number !== 9;

  return (
    <>
      <Link to="/" className="muted">← All surahs</Link>
      <div className="surah-head">
        <h1>{info.englishName} <span className="arabic-name">{info.name}</span></h1>
        <p className="muted">{arabic.length} verses · {info.revelationType}</p>

        <div className="lang-switch">
          <button className={lang === 'en' ? 'active' : ''} onClick={() => changeLang('en')}>English</button>
          <button className={lang === 'ur' ? 'active' : ''} onClick={() => changeLang('ur')}>اردو</button>
        </div>

        <AudioPlayer surahNumber={number} onVerseChange={setPlayingAyah} onProgress={setFraction} />

        <label className="muted">
          <input type="checkbox" checked={highlight} onChange={(e) => changeHighlight(e.target.checked)} />{' '}
          Highlight the word being recited
        </label>
      </div>

      {note && <div className="toast">{note}</div>}

      {showBismillah && <p className="arabic bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>}

      {arabic.map((a, i) => (
        <Verse
          key={a.number}
          ayah={a}
          surahNumber={number}
          translation={translation[i].text}
          lang={lang}
          playing={playingAyah === a.numberInSurah}
          fraction={playingAyah === a.numberInSurah ? fraction : null}
          highlight={highlight}
          bookmarked={Boolean(marks[a.numberInSurah])}
          onBookmark={bookmark}
        />
      ))}
    </>
  );
}