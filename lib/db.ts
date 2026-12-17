import Database from "better-sqlite3";
import path from "node:path";

// Single SQLite file shared by all four demos. Each demo owns its own tables
// (created in its stage), so the strategies stay independent.
const globalForDb = globalThis as unknown as { db?: Database.Database };

export const db =
  globalForDb.db ??
  (globalForDb.db = new Database(path.join(process.cwd(), "data", "lab.db")));

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
