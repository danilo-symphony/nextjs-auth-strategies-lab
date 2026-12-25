export const strategies = [
  {
    href: "/session",
    title: "Stateful session",
    subtitle: "Email + password · Argon2",
    blurb: "Server stores the session; browser holds only an opaque cookie ID. Easy to revoke.",
  },
  {
    href: "/jwt",
    title: "Stateless JWT",
    subtitle: "Email + password · signed tokens",
    blurb: "Server stores nothing; the signed token itself proves identity. Hard to revoke.",
  },
  {
    href: "/oauth",
    title: "Social OAuth 2.0",
    subtitle: "Sign in with GitHub",
    blurb: "Delegate login to GitHub via the authorization code flow with PKCE.",
  },
  {
    href: "/passkey",
    title: "Passkeys (WebAuthn)",
    subtitle: "Touch ID / Face ID / device PIN",
    blurb: "Passwordless: a private key stays on your device and signs a challenge.",
  },
] as const;
