import Link from "next/link";
import { strategies } from "@/lib/strategies";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <h1 className="text-3xl font-semibold">Auth Strategies Lab</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Four ways to log in, four protected pages. Pick one.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {strategies.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="rounded-xl border border-zinc-300 p-5 transition hover:border-zinc-500 hover:shadow dark:border-zinc-700"
          >
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-medium">{s.title}</h2>
            </div>
            <p className="text-sm text-zinc-500">{s.subtitle}</p>
            <p className="mt-3 text-sm">{s.blurb}</p>
          </Link>
        ))}
      </div>
      <Link href="/compare" className="mt-8 inline-block text-sm underline">Compare all four side by side →</Link>
    </main>
  );
}
