import Link from "next/link";

/**
 * Global footer. Sits inside the root `min-h-screen flex flex-col`
 * wrapper: `mt-auto` keeps it pinned to the viewport bottom on short
 * pages and lets it flow naturally below long content.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/70 bg-background">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-2 px-4 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
        <p>
          &copy; {new Date().getFullYear()} Youth Club Abbottabad. All rights
          reserved.
        </p>
        <nav aria-label="Footer" className="flex items-center gap-1">
          <Link
            href="/"
            className="rounded-lg px-2 py-1.5 transition-colors hover:text-foreground"
          >
            Register
          </Link>
          <span aria-hidden="true" className="text-border">
            |
          </span>
          <Link
            href="/admin/login"
            className="rounded-lg px-2 py-1.5 transition-colors hover:text-foreground"
          >
            Admin
          </Link>
        </nav>
      </div>
    </footer>
  );
}
