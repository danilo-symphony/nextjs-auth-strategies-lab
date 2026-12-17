export function Explainer({ title = "How it works", children }: { title?: string; children: React.ReactNode }) {
  return (
    <details className="rounded-lg border border-zinc-300 bg-zinc-50 p-4 text-sm dark:border-zinc-700 dark:bg-zinc-900">
      <summary className="cursor-pointer font-medium">{title}</summary>
      <div className="mt-3 space-y-2 text-zinc-700 dark:text-zinc-300">{children}</div>
    </details>
  );
}
