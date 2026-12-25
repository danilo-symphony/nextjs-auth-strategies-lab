import Link from "next/link";

const cols = ["Stateful session", "Stateless JWT", "OAuth 2.0 (GitHub)", "Passkeys"];
const rows: [string, string[]][] = [
  ["Credential", ["Email + password (Argon2)", "Email + password (Argon2)", "GitHub account", "Device private key + biometric/PIN"]],
  ["What the browser holds", ["Opaque random ID in HttpOnly cookie", "Signed access token (memory) + refresh token (HttpOnly cookie)", "Our signed session cookie", "Our signed session cookie"]],
  ["What the server stores", ["Sessions table (hash of ID)", "Nothing per login", "Profile keyed on GitHub ID", "Credential ID + public key"]],
  ["Server lookup per request", ["Yes (DB)", "No (signature check)", "Yes (user row)", "Yes (user row)"]],
  ["Instant revocation", ["Yes: delete the row", "No: valid until expiry (60s here)", "Local session: cookie only; GitHub grant separate", "Remove credential; session cookie until expiry"]],
  ["Scales without shared state", ["Needs shared session store", "Yes", "Mostly", "Mostly"]],
  ["Password to leak or phish", ["Yes", "Yes", "No (GitHub’s, not ours)", "No password exists"]],
  ["Phishing resistance", ["Low", "Low", "Medium (depends on GitHub)", "High: bound to the domain"]],
  ["Main risk", ["Session fixation / CSRF if cookies are misconfigured", "Token theft; can’t revoke", "Redirect/state/PKCE mistakes", "Lost device without recovery path"]],
  ["Best for", ["Classic server-rendered web apps", "APIs, mobile and service clients", "Skipping password management", "Highest-security, low-friction login"]],
];

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-6 py-16">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">← All strategies</Link>
      <h1 className="text-2xl font-semibold">Side by side</h1>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-300 dark:border-zinc-700">
              <th className="p-2" />
              {cols.map((c) => <th key={c} className="p-2 font-medium">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, cells]) => (
              <tr key={label} className="border-b border-zinc-200 align-top dark:border-zinc-800">
                <th scope="row" className="whitespace-nowrap p-2 font-medium text-zinc-500">{label}</th>
                {cells.map((c, i) => <td key={i} className="p-2">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="pt-4 text-lg font-medium">Demo shortcuts (not production-ready)</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        <li>No rate limiting or lockout on login/register endpoints.</li>
        <li>No email verification, password reset or account recovery; passkeys have no recovery path.</li>
        <li>JWT refresh tokens aren’t tracked server-side, so they can’t be revoked or rotated safely.</li>
        <li>One shared secret (<code>JWT_SECRET</code>) signs everything JWT-like; use separate keys in production.</li>
        <li>SQLite file, no migrations, and registration reveals whether an email exists.</li>
        <li>Cookies are only <code>Secure</code> in production builds; serve over HTTPS when deploying.</li>
      </ul>
    </main>
  );
}
