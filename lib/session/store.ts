import "server-only";
import { db } from "@/lib/db";

db.exec(`
  CREATE TABLE IF NOT EXISTS session_users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id_hash    TEXT PRIMARY KEY,          -- sha256 of the cookie value
    user_id    INTEGER NOT NULL REFERENCES session_users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    user_agent TEXT
  );
`);

export type SessionUser = { id: number; email: string; created_at: number };
export type SessionRow = {
  id_hash: string;
  user_id: number;
  created_at: number;
  expires_at: number;
  user_agent: string | null;
};

export const findUserByEmail = (email: string) =>
  db.prepare("SELECT * FROM session_users WHERE email = ?").get(email) as
    | (SessionUser & { password_hash: string })
    | undefined;

export const insertUser = (email: string, passwordHash: string) =>
  Number(
    db
      .prepare("INSERT INTO session_users (email, password_hash, created_at) VALUES (?, ?, ?)")
      .run(email, passwordHash, Date.now()).lastInsertRowid,
  );

export const insertSession = (row: SessionRow) =>
  db
    .prepare(
      "INSERT INTO sessions (id_hash, user_id, created_at, expires_at, user_agent) VALUES (@id_hash, @user_id, @created_at, @expires_at, @user_agent)",
    )
    .run(row);

export const findSessionWithUser = (idHash: string) =>
  db
    .prepare(
      `SELECT s.*, u.email, u.created_at AS user_created_at
       FROM sessions s JOIN session_users u ON u.id = s.user_id
       WHERE s.id_hash = ?`,
    )
    .get(idHash) as (SessionRow & { email: string; user_created_at: number }) | undefined;

export const deleteSession = (idHash: string) =>
  db.prepare("DELETE FROM sessions WHERE id_hash = ?").run(idHash);

export const listSessions = (userId: number) =>
  db
    .prepare("SELECT * FROM sessions WHERE user_id = ? AND expires_at > ? ORDER BY created_at DESC")
    .all(userId, Date.now()) as SessionRow[];

export const deleteOtherSessions = (userId: number, keepIdHash: string) =>
  db.prepare("DELETE FROM sessions WHERE user_id = ? AND id_hash != ?").run(userId, keepIdHash);
