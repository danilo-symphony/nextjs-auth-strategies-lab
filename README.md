# Auth Strategies Lab

One Next.js app, four ways to log in, four protected pages.

| Route | Strategy | Highlights |
|---|---|---|
| `/session` | Stateful session | Email + password (Argon2id), server-side sessions table, instant revoke |
| `/jwt` | Stateless JWT | 60s access token (memory) + 7d refresh cookie, Bearer-protected API |
| `/oauth` | OAuth 2.0 | GitHub, hand-rolled authorization code flow with PKCE + `state` |
| `/passkey` | Passkeys | WebAuthn via `@simplewebauthn`, usernameless login |
| `/compare` | Comparison table | Trade-offs and demo shortcuts |

## Run

```bash
npm install
cp .env.example .env.local   # then fill in values
npm run dev                  # http://localhost:3000
```

Use `localhost` (not `127.0.0.1`) — passkeys are bound to the domain.

### `.env.local`

- `JWT_SECRET` — required. `openssl rand -base64 48`
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` — only for `/oauth`. Create an OAuth App at github.com/settings/developers with callback URL `http://localhost:3000/api/oauth/callback`.
- `PASSKEY_ORIGIN`, `PASSKEY_RP_ID` — optional, set when deploying.

## Data

SQLite at `data/lab.db` (gitignored), created on first use. Each strategy has its own tables. Inspect with `sqlite3 data/lab.db ".tables"`. Delete the file to reset.

## Layout

```
app/<strategy>/            login page + dashboard (protected)
app/api/<strategy>/        route handlers (jwt, oauth, passkey)
lib/<strategy>/            store (DB), auth helpers, server actions
```

This is a teaching demo, not production code. See the shortcuts list on `/compare`.
