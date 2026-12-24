import "server-only";
import { db } from "@/lib/db";

db.exec(`
  CREATE TABLE IF NOT EXISTS jwt_users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    INTEGER NOT NULL
  );
`);

export type JwtUser = { id: number; email: string; password_hash: string };

export const findUserByEmail = (email: string) =>
  db.prepare("SELECT * FROM jwt_users WHERE email = ?").get(email) as JwtUser | undefined;

export const insertUser = (email: string, passwordHash: string) =>
  Number(
    db
      .prepare("INSERT INTO jwt_users (email, password_hash, created_at) VALUES (?, ?, ?)")
      .run(email, passwordHash, Date.now()).lastInsertRowid,
  );
