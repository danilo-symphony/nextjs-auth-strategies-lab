/** Shared options for every auth cookie: HttpOnly always, Secure in production. */
export const cookieOptions = (o: { maxAge: number; path?: string; sameSite?: "lax" | "strict" }) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: o.sameSite ?? ("lax" as const),
  path: o.path ?? "/",
  maxAge: o.maxAge,
});
