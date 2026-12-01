import { memo } from 'react';
import { cleanVerse, splitWords, activeWordIndex } from '../textUtils.js';

// memo: only the verse that is playing re-renders while the audio runs
function Verse({ ayah, surahNumber, translation, lang, playing, fraction, highlight }) {
  const words = splitWords(cleanVerse(ayah, surahNumber));
  const active = playing && highlight && fraction !== null ? activeWordIndex(words, fraction) : -1;

  return (
    <div id={`v-${ayah.numberInSurah}`} className={`card verse ${playing ? 'playing' : ''}`}>
      <span className="num">{ayah.numberInSurah}</span>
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