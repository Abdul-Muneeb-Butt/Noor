import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSurah } from '../api.js';
import AudioPlayer from '../components/AudioPlayer.jsx';

// Some surah texts start verse 1 with the Bismillah. Remove it so it shows once on top.
const stripDiacritics = (s) => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
function arabicText(ayah, surahNumber) {
  const isFirst = ayah.numberInSurah === 1;
  if (isFirst && surahNumber !== 1 && surahNumber !== 9 && stripDiacritics(ayah.text).startsWith('بسم')) {
    return ayah.text.split(' ').slice(4).join(' '); // Bismillah = 4 words
  }
  return ayah.text;
}

export default function Surah() {
  const { id } = useParams();
  const number = Number(id);

  const [lang, setLang] = useState(localStorage.getItem('noor_lang') || 'en');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [playingAyah, setPlayingAyah] = useState(null); // verse number that is playing now

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError('');
    getSurah(number, lang)
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message));
    return () => { cancelled = true; };
  }, [number, lang]);

  // Keep the playing verse in the middle of the screen
  useEffect(() => {
    if (playingAyah) {
      document.getElementById(`v-${playingAyah}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [playingAyah]);

  function changeLang(value) {
    setLang(value);
    localStorage.setItem('noor_lang', value);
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

        <AudioPlayer surahNumber={number} onVerseChange={setPlayingAyah} />
      </div>

      {showBismillah && <p className="arabic bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>}

      {arabic.map((a, i) => (
        <div
          key={a.number}
          id={`v-${a.numberInSurah}`}
          className={`card verse ${playingAyah === a.numberInSurah ? 'playing' : ''}`}
        >
          <span className="num">{a.numberInSurah}</span>
          <p className="arabic">{arabicText(a, number)}</p>
          <p className={lang === 'ur' ? 'translation urdu' : 'translation'}>{translation[i].text}</p>
        </div>
      ))}
    </>
  );
}