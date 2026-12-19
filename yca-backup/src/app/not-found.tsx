import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex-1 grid place-items-center px-4 py-16">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
        <p className="font-mono text-sm tracking-widest text-amber-600">
          404
        </p>
        <h1 className="mt-2 text-lg font-semibold tracking-tight text-stone-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The page you are looking for does not exist or has moved.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-amber-600 px-5 text-sm font-semibold text-white shadow-md shadow-amber-600/20 transition-colors hover:bg-amber-600/90"
        >
          Go to registration
        </Link>
      </div>
    </main>
  );
}
