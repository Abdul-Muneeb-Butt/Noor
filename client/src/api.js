const BASE = 'https://api.alquran.cloud/v1';

// Job 5: the list of 114 surahs
export async function getSurahList() {
  const res = await fetch(`${BASE}/surah`);
  if (!res.ok) throw new Error('Could not load the surah list.');
  const json = await res.json();
  return json.data; // [{ number, name, englishName, numberOfAyahs, ... }]
}

// Jobs 6, 8, 9: one surah, Arabic + translation ('en' or 'ur')
export async function getSurah(number, lang) {
  const translation = lang === 'ur' ? 'ur.jalandhry' : 'en.sahih';
  const res = await fetch(`${BASE}/surah/${number}/editions/quran-uthmani,${translation}`);
  if (!res.ok) throw new Error('Could not load this surah.');
  const json = await res.json();
  const [arabic, trans] = json.data;
  return { info: arabic, arabic: arabic.ayahs, translation: trans.ayahs };
}

// Jobs 10-12: the 3 reciters on the page
export const RECITERS = [
  { id: 'ar.alafasy', name: 'Mishary Alafasy' },
  { id: 'ar.abdulbasit', name: 'Abdul Basit' },
  { id: 'ar.ahmedajamy', name: 'Ahmed al-Ajamy' },
];

// Audio link for every verse of a surah, for one reciter
export async function getAudio(number, reciter) {
  const res = await fetch(`${BASE}/surah/${number}/${reciter}`);
  if (!res.ok) throw new Error('Could not load the audio.');
  const json = await res.json();
  return json.data.ayahs; // [{ numberInSurah, audio }]
}

// ---------- Talking to YOUR server (port 5000) ----------
const SERVER = 'http://localhost:5000/api';

export async function request(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('noor_token');
  const res = await fetch(`${SERVER}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export const getBookmarks = () => request('/bookmarks').then((d) => d.bookmarks);
export const addBookmark = (surah, ayah) =>
  request('/bookmarks', { method: 'POST', body: { surah, ayah } }).then((d) => d.bookmark);
export const deleteBookmark = (id) => request(`/bookmarks/${id}`, { method: 'DELETE' });