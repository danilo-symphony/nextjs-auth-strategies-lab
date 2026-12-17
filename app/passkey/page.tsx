import Link from "next/link";
import { strategies } from "@/lib/strategies";

export default function Page() {
  const s = strategies.find((x) => x.href === "/passkey")!;
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">← All strategies</Link>
      <h1 className="mt-4 text-2xl font-semibold">{s.title}</h1>
      <p className="text-zinc-500">{s.subtitle}</p>
      <p className="mt-6 rounded-lg border border-dashed border-zinc-400 p-6 text-sm text-zinc-500">
        Not built yet — coming in {s.status}.
      </p>
    </main>
  );
}
