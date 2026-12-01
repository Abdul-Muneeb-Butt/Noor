import { useEffect, useRef, useState } from 'react';
import { getAudio, RECITERS } from '../api.js';

export default function AudioPlayer({ surahNumber, onVerseChange, onProgress }) {
  const [reciter, setReciter] = useState(localStorage.getItem('noor_reciter') || RECITERS[0].id);
  const [verses, setVerses] = useState([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const audioRef = useRef(null);
  const startedRef = useRef(false);
  const lastRef = useRef(0);

  // Load the verse audio list when the surah or the reciter changes
  useEffect(() => {
    let cancelled = false;
    audioRef.current?.pause();
    startedRef.current = false;
    setPlaying(false);
    setIndex(0);
    setError('');
    onVerseChange(null);
    getAudio(surahNumber, reciter)
      .then((v) => !cancelled && setVerses(v))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
      audioRef.current?.pause();
    };
  }, [surahNumber, reciter]);

  // Word highlight: while playing, read how far the verse audio has played (many times per second)
  useEffect(() => {
    if (!playing) return;
    let raf;
    const tick = () => {
      const el = audioRef.current;
      if (el && el.duration) {
        const f = el.currentTime / el.duration;
        if (Math.abs(f - lastRef.current) >= 0.02) { // only update when it moved 2% (keeps the page fast)
          lastRef.current = f;
          onProgress(f);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  function playVerse(i) {
    const el = audioRef.current;
    setIndex(i);
    el.src = verses[i].audio;
    el.play().catch(() => setError('Could not play the audio.'));
    startedRef.current = true;
    lastRef.current = 0;
    onProgress(0);
    setPlaying(true);
    onVerseChange(verses[i].numberInSurah);
  }

  function toggle() {
    const el = audioRef.current;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else if (startedRef.current) {
      el.play();
      setPlaying(true);
    } else {
      playVerse(index);
    }
  }

  function handleEnded() {
    if (index + 1 < verses.length) {
      playVerse(index + 1);
    } else {
      startedRef.current = false;
      setPlaying(false);
      setIndex(0);
      onVerseChange(null);
    }
  }

  function changeReciter(value) {
    setReciter(value);
    localStorage.setItem('noor_reciter', value);
  }

  return (
    <div className="player">
      <button className="play-btn" onClick={toggle} disabled={verses.length === 0}>
        {playing ? '⏸ Pause' : '▶ Play'}
      </button>
      <select value={reciter} onChange={(e) => changeReciter(e.target.value)}>
        {RECITERS.map((r) => (
          <option key={r.id} value={r.id}>{r.name}</option>
        ))}
      </select>
      {error && <span className="error">{error}</span>}
      <audio ref={audioRef} onEnded={handleEnded} />
    </div>
  );
}