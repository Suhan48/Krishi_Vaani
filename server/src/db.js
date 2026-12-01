// Tiny JSON-file persistence layer. Single-process prototype storage —
// good for a demo, swap for a real database (Postgres/Mongo) later.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSeed } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let db = null;

export function loadDb() {
  if (db) return db;
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      return db;
    } catch {
      // corrupted file — fall through to reseed
    }
  }
  db = buildSeed();
  persist();
  return db;
}

export function persist() {
  if (!db) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export function resetDb() {
  db = buildSeed();
  persist();
  return db;
}

export const getDb = () => loadDb();
