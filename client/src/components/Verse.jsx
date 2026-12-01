import { memo } from 'react';
import { cleanVerse, splitWords, activeWordIndex } from '../textUtils.js';

// memo: only the verse that changed re-renders (important for long surahs)
function Verse({ ayah, surahNumber, translation, lang, playing, fraction, highlight, bookmarked, onBookmark }) {
  const words = splitWords(cleanVerse(ayah, surahNumber));
  const active = playing && highlight && fraction !== null ? activeWordIndex(words, fraction) : -1;

  return (
    <div id={`v-${ayah.numberInSurah}`} className={`card verse ${playing ? 'playing' : ''}`}>
      <div className="verse-top">
        <span className="num">{ayah.numberInSurah}</span>
        <button
          className={`bm-btn ${bookmarked ? 'on' : ''}`}
          title="Bookmark this verse"
          onClick={() => onBookmark(ayah.numberInSurah)}
        >
          {bookmarked ? '★' : '☆'}
        </button>
      </div>
      <p className="arabic">
        {words.map((w, i) => (
          <span key={i}>
            <span className={`word${i === active ? ' active' : ''}${active > i ? ' read' : ''}`}>{w}</span>{' '}
          </span>
        ))}
      </p>
      <p className={lang === 'ur' ? 'translation urdu' : 'translation'}>{translation}</p>
    </div>
  );
}

export default memo(Verse);