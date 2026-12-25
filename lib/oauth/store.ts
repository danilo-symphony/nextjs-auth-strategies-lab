import "server-only";
import { db } from "@/lib/db";

db.exec(`
  CREATE TABLE IF NOT EXISTS oauth_users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    github_id  INTEGER NOT NULL UNIQUE,   -- stable provider ID (never key on email/login)
    login      TEXT NOT NULL,
    name       TEXT,
    email      TEXT,
    avatar_url TEXT,
    created_at INTEGER NOT NULL,
    last_login INTEGER NOT NULL
  );
`);

export type OAuthUser = {
  id: number; github_id: number; login: string; name: string | null;
  email: string | null; avatar_url: string | null; created_at: number; last_login: number;
};

export function upsertUser(p: { github_id: number; login: string; name: string | null; email: string | null; avatar_url: string | null }) {
  const now = Date.now();
  db.prepare(
    `INSERT INTO oauth_users (github_id, login, name, email, avatar_url, created_at, last_login)
     VALUES (@github_id, @login, @name, @email, @avatar_url, ${now}, ${now})
     ON CONFLICT(github_id) DO UPDATE SET login=@login, name=@name, email=@email, avatar_url=@avatar_url, last_login=${now}`,
  ).run(p);
  return db.prepare("SELECT * FROM oauth_users WHERE github_id = ?").get(p.github_id) as OAuthUser;
}

export const findUser = (id: number) =>
  db.prepare("SELECT * FROM oauth_users WHERE id = ?").get(id) as OAuthUser | undefined;
