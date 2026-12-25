"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { callMe, decode, getAccessToken, post, setAccessToken } from "@/lib/jwt/client";
import { Explainer } from "@/components/Explainer";

type Me = { message: string; email: string };
const btn = "rounded-md border border-zinc-400 px-3 py-1.5 text-sm";

export function Dashboard() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<Me>();
  const [log, setLog] = useState<string[]>([]);
  const [now, setNow] = useState(0);
  const [stale, setStale] = useState<string | null>(null); // token kept after logout

  const note = (s: string) => setLog((l) => [`${new Date().toLocaleTimeString()}  ${s}`, ...l].slice(0, 8));

  const load = useCallback(async (t: string) => {
    const r = await callMe(t);
    if (r.ok) setMe(r.data);
    note(`GET /api/jwt/me → ${r.status}${r.ok ? "" : " (" + r.data.error + ")"}`);
    return r.ok;
  }, []);

  // On mount: use the in-memory token if we have one, otherwise get one via the refresh cookie.
  useEffect(() => {
    void (async () => {
      let t = getAccessToken();
      if (!t) {
        const r = await post("/api/jwt/refresh");
        if (!r.ok) {
          router.replace("/jwt");
          return;
        }
        t = r.data.accessToken as string;
        note("POST /api/jwt/refresh → 200 (new access token)");
      }
      setToken(t);
      await load(t);
    })();
  }, [load, router]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (!token) return <p className="text-sm text-zinc-500">Loading…</p>;

  const { header, payload } = decode(token);
  const left = Math.round(payload.exp - now / 1000);

  async function refresh() {
    const r = await post("/api/jwt/refresh");
    if (!r.ok) return note(`POST /api/jwt/refresh → ${r.status} (${r.data.error})`);
    setToken(r.data.accessToken);
    note("POST /api/jwt/refresh → 200 (new access token)");
  }
  async function logout() {
    await post("/api/jwt/logout");
    setStale(token);
    setAccessToken(null);
    note("POST /api/jwt/logout → refresh cookie cleared. Old access token was NOT invalidated.");
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Protected content (JWT)</h1>
        <div className="flex gap-2">
          <button onClick={refresh} className={btn}>Refresh token</button>
          <button onClick={logout} className={btn}>Log out</button>
        </div>
      </div>
      {me && <p>{me.message}</p>}

      <section className="rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-medium">Access token (decoded in your browser)</h2>
          <span className={`text-sm ${left > 0 ? "text-green-600" : "text-red-600"}`}>
            {left > 0 ? `expires in ${left}s` : `expired ${-left}s ago`}
          </span>
        </div>
        <pre className="overflow-x-auto rounded bg-zinc-100 p-3 text-xs dark:bg-zinc-900">{JSON.stringify({ header, payload }, null, 2)}</pre>
        <p className="mt-2 break-all font-mono text-xs text-zinc-500">{token}</p>
        <div className="mt-3 flex gap-2">
          <button onClick={() => load(token)} className={btn}>Call protected API with this token</button>
          {stale && <button onClick={() => load(stale)} className={btn}>Call API with token from before logout</button>}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-300 p-5 dark:border-zinc-700">
        <h2 className="mb-2 font-medium">Request log</h2>
        <pre className="whitespace-pre-wrap text-xs">{log.join("\n") || "—"}</pre>
      </section>

      <Explainer title="Things to try">
        <p>1. Wait 60s, then click “Call protected API”: 401, because the token expired. Click “Refresh token” to get a new one.</p>
        <p>2. Log out, then click “Call API with token from before logout”: it still works until expiry. That is the cost of statelessness. (Stage 2 sessions revoke instantly.)</p>
        <p>3. Reload the page: the memory token is gone; the HttpOnly refresh cookie gets a new one. After logout, reload sends you back to login.</p>
        <p>4. From a terminal: <code>curl -H &quot;Authorization: Bearer &lt;token&gt;&quot; localhost:3000/api/jwt/me</code>.</p>
      </Explainer>
    </>
  );
}
