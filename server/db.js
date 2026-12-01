const Database = require('better-sqlite3');

// Creates the file noor.db in the server folder on first run
const db = new Database('noor.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS readers (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at    TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;