import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const directory = path.join(process.cwd(), ".data");
fs.mkdirSync(directory, { recursive: true });
const db = new Database(path.join(directory, "mare.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Uncategorised',
    citations TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'draft',
    updated_at INTEGER NOT NULL
  );
`);

export default db;
