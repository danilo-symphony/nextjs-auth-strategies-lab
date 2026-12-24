// Client-side helpers. The access token lives only in this module variable (memory):
// not in localStorage, so XSS can't trivially persist/steal it. A page reload loses it
// and the app gets a new one from the HttpOnly refresh cookie.
let accessToken: string | null = null;

export const getAccessToken = () => accessToken;
export const setAccessToken = (t: string | null) => (accessToken = t);

export async function post(path: string, body?: unknown) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.accessToken) accessToken = data.accessToken;
  return { ok: res.ok, status: res.status, data };
}

export async function callMe(token = accessToken) {
  const res = await fetch("/api/jwt/me", { headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { ok: res.ok, status: res.status, data: await res.json().catch(() => ({})) };
}

export function decode(token: string) {
  const part = (s: string) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/")));
  const [h, p] = token.split(".");
  return { header: part(h), payload: part(p) };
}
