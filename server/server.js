require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { router: authRouter, requireAuth } = require('./routes/auth');
const bookmarksRouter = require('./routes/bookmarks');

const app = express();
app.use(cors({ origin: [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/] }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/bookmarks', requireAuth, bookmarksRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Noor server running on http://localhost:${PORT}`));