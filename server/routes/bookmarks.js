const express = require('express');
const db = require('../db');
const VERSES = require('../verseCounts');

const router = express.Router();

router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT id, surah, ayah FROM bookmarks WHERE reader_id = ? ORDER BY surah, ayah')
    .all(req.reader.id);
  res.json({ bookmarks: rows });
});

router.post('/', (req, res) => {
  const surah = Number(req.body.surah);
  const ayah = Number(req.body.ayah);

  if (!Number.isInteger(surah) || surah < 1 || surah > 114)
    return res.status(400).json({ error: 'Surah must be a number from 1 to 114.' });

  const max = VERSES[surah - 1];
  if (!Number.isInteger(ayah) || ayah < 1 || ayah > max)
    return res.status(400).json({ error: `Surah ${surah} has only ${max} verses.` });

  const exists = db
    .prepare('SELECT id FROM bookmarks WHERE reader_id = ? AND surah = ? AND ayah = ?')
    .get(req.reader.id, surah, ayah);
  if (exists) return res.status(409).json({ error: 'This verse is already bookmarked.' });

  const info = db
    .prepare('INSERT INTO bookmarks (reader_id, surah, ayah) VALUES (?, ?, ?)')
    .run(req.reader.id, surah, ayah);
  res.status(201).json({ bookmark: { id: info.lastInsertRowid, surah, ayah } });
});

router.delete('/:id', (req, res) => {
  const info = db
    .prepare('DELETE FROM bookmarks WHERE id = ? AND reader_id = ?')
    .run(Number(req.params.id), req.reader.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Bookmark not found.' });
  res.json({ ok: true });
});

module.exports = router;