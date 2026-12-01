const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function makeToken(reader) {
  return jwt.sign({ id: reader.id, email: reader.email }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

// Middleware: other routes use this to know who the reader is
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please sign in.' });
  try {
    req.reader = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
}

// Jobs 1-4: sign up
router.post('/signup', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!email) return res.status(400).json({ error: 'Email is required.' });            // job 2
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Email is not valid.' });
  if (password.length < 8)
    return res.status(400).json({ error: 'Password must be at least 8 characters.' }); // job 4

  const exists = db.prepare('SELECT id FROM readers WHERE email = ?').get(email);
  if (exists) return res.status(409).json({ error: 'This email is already used.' });    // job 3

  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO readers (email, password_hash) VALUES (?, ?)')
    .run(email, hash);

  const reader = { id: info.lastInsertRowid, email };
  res.status(201).json({ token: makeToken(reader), reader });                           // job 1
});

// Job 1: sign in
router.post('/login', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  const row = db.prepare('SELECT * FROM readers WHERE email = ?').get(email);
  if (!row || !bcrypt.compareSync(password, row.password_hash))
    return res.status(401).json({ error: 'Email or password is wrong.' });

  const reader = { id: row.id, email: row.email };
  res.json({ token: makeToken(reader), reader });
});

// Who am I? (used by the React app to check the session)
router.get('/me', requireAuth, (req, res) => {
  res.json({ reader: req.reader });
});

module.exports = { router, requireAuth };