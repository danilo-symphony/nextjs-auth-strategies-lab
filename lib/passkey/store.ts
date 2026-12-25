import "server-only";
import { db } from "@/lib/db";

db.exec(`
  CREATE TABLE IF NOT EXISTS passkey_users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    email       TEXT NOT NULL UNIQUE,          -- just a display label; login needs no email
    webauthn_id TEXT NOT NULL UNIQUE,          -- random user handle stored in the passkey (not the DB id)
    created_at  INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS passkey_credentials (
    id          TEXT PRIMARY KEY,              -- credential ID (base64url)
    user_id     INTEGER NOT NULL REFERENCES passkey_users(id) ON DELETE CASCADE,
    public_key  BLOB NOT NULL,                 -- the ONLY secret-ish thing stored, and it's public
    counter     INTEGER NOT NULL,
    transports  TEXT,
    device_type TEXT NOT NULL,                 -- singleDevice | multiDevice (synced)
    backed_up   INTEGER NOT NULL,
    created_at  INTEGER NOT NULL,
    last_used   INTEGER
  );
`);

export type PasskeyUser = { id: number; email: string; webauthn_id: string; created_at: number };
export type Credential = {
  id: string; user_id: number; public_key: Buffer; counter: number; transports: string | null;
  device_type: string; backed_up: number; created_at: number; last_used: number | null;
};

export const findUserByEmail = (email: string) =>
  db.prepare("SELECT * FROM passkey_users WHERE email = ?").get(email) as PasskeyUser | undefined;
export const findUser = (id: number) =>
  db.prepare("SELECT * FROM passkey_users WHERE id = ?").get(id) as PasskeyUser | undefined;
export const insertUser = (email: string, webauthnId: string) =>
  Number(
    db.prepare("INSERT INTO passkey_users (email, webauthn_id, created_at) VALUES (?, ?, ?)")
      .run(email, webauthnId, Date.now()).lastInsertRowid,
  );

export const findCredential = (id: string) =>
  db.prepare("SELECT * FROM passkey_credentials WHERE id = ?").get(id) as Credential | undefined;
export const listCredentials = (userId: number) =>
  db.prepare("SELECT * FROM passkey_credentials WHERE user_id = ? ORDER BY created_at").all(userId) as Credential[];
export const insertCredential = (c: Omit<Credential, "last_used">) =>
  db.prepare(
    `INSERT INTO passkey_credentials (id, user_id, public_key, counter, transports, device_type, backed_up, created_at)
     VALUES (@id, @user_id, @public_key, @counter, @transports, @device_type, @backed_up, @created_at)`,
  ).run(c);
export const touchCredential = (id: string, counter: number) =>
  db.prepare("UPDATE passkey_credentials SET counter = ?, last_used = ? WHERE id = ?").run(counter, Date.now(), id);
