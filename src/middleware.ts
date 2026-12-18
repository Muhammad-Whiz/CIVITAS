import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * MIDDLEWARE (EDGE) — DEFENSE-IN-DEPTH ROUTING GUARD
 *
 * This middleware runs on the Cloudflare edge BEFORE any server component
 * or API route. Its job is to REDIRECT unauthenticated users to the login
 * page (a UX concern, not a security boundary).
 *
 * IMPORTANT: The middleware checks JWT signature + expiry + role, but does NOT
 * check `tokenVersion` or `isActive` against the database (no D1 access at
 * the edge for performance reasons). This means a revoked JWT (after logout
 * or password change) may still pass the middleware check.
 *
 * AUTHORITATIVE AUTHORIZATION happens server-side in `getAuthUser()`:
 *   - Verifies JWT signature + expiry (same as middleware)
 *   - Checks `isActive` flag in D1
 *   - Checks `tokenVersion` match in D1 (rejects revoked sessions)
 *   - Returns null if ANY check fails
 *
 * Every API route and server component calls `getAuthUser()` or
 * `requireRole()` — these are the authoritative security checks.
 * The middleware is a first-line UX optimization, NOT the security boundary.
 */

const SESSION_COOKIE = "ph_session";

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET env var is required (min 32 chars). Set it in the deployment environment.");
  }
  return new TextEncoder().encode(secret);
}

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN", "FINANCE_ADMIN", "FACULTY", "CONTENT_EDITOR", "EXAM_CONTROLLER", "PRINCIPAL"];

/** Guard a portal area: requires an admin-role JWT; `allow` optionally narrows roles. */
async function guardPortal(req: NextRequest, base: string, loginPath: string, allow: string[]): Promise<NextResponse | null> {
  const pathname = req.nextUrl.pathname;
  if (!pathname.startsWith(base)) return null;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  let role: string | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, getSecret(), { issuer: "pinehills.edu.pk" });
      role = payload.role as string;
    } catch {
      role = null;
    }
  }
  if (!role || !ADMIN_ROLES.includes(role) || (allow.length > 0 && !allow.includes(role) && role !== "SUPER_ADMIN")) {
    const url = req.nextUrl.clone();
    url.pathname = loginPath;
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  return null;
}

export async function middleware(req: NextRequest) {
  const { pathname, host } = req.nextUrl;

  /* ---------- School subdomain routing ----------
     school.pinehills.edu.pk/* → rewrite to /school/*
     This serves a completely separate school website (grades 6-FSC)
     IMPORTANT: /api/* paths are NOT rewritten — they live at the root for all
     subdomains. Without this exception, the login API on cms.* / school.*
     subdomains 404s because /cms/api/auth/login doesn't exist.
  ---------- */
  if ((host.startsWith("school.") || host.startsWith("www.school.")) && !pathname.startsWith("/api/")) {
    const schoolPath = pathname === "/" ? "/school" : `/school${pathname}`;
    const url = req.nextUrl.clone();
    url.pathname = schoolPath;
    return NextResponse.rewrite(url);
  }

  /* ---------- Admin panel subdomain routing ----------
     admin.pinehills.edu.pk/* AND cms.pinehills.edu.pk/* → rewrite to /cms/*
     Both subdomains serve the CMS/admin panel.
     IMPORTANT: /api/* paths are NOT rewritten — they live at the root for all
     subdomains.
  ---------- */
  if ((host.startsWith("admin.") || host.startsWith("www.admin.") || host.startsWith("cms.") || host.startsWith("erp.") || host.startsWith("www.cms.") || host.startsWith("www.erp.")) && !pathname.startsWith("/api/")) {
    const adminPath = pathname === "/" ? "/cms" : `/cms${pathname}`;
    const url = req.nextUrl.clone();
    url.pathname = adminPath;
    return NextResponse.rewrite(url);
  }

  /* ---------- Edge route guards (defense-in-depth; APIs re-check server-side) ---------- */
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    let role: string | null = null;
    if (token) {
      try {
        const { payload } = await jwtVerify(token, getSecret(), { issuer: "pinehills.edu.pk" });
        role = payload.role as string;
      } catch {
        role = null;
      }
    }
    if (!role || !ADMIN_ROLES.includes(role)) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
  }

  if (pathname.startsWith("/portal") && pathname !== "/portal" && pathname !== "/portal/login") {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    let role: string | null = null;
    if (token) {
      try {
        const { payload } = await jwtVerify(token, getSecret(), { issuer: "pinehills.edu.pk" });
        role = payload.role as string;
      } catch {
        role = null;
      }
    }
    if (!role) {
      const url = req.nextUrl.clone();
      url.pathname = "/portal";
      return NextResponse.redirect(url);
    }
  }

  /* ---------- CMS edge guard (defense-in-depth; layout + page-level guards re-check) ---------- */
  if (pathname.startsWith("/cms") && pathname !== "/cms" && pathname !== "/cms/login") {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    let role: string | null = null;
    if (token) {
      try {
        const { payload } = await jwtVerify(token, getSecret(), { issuer: "pinehills.edu.pk" });
        role = payload.role as string;
      } catch {
        role = null;
      }
    }
    if (!role || !ADMIN_ROLES.includes(role)) {
      const url = req.nextUrl.clone();
      url.pathname = "/cms";
      return NextResponse.redirect(url);
    }
  }

  /* ---------- Dedicated portals (spec §5): Teacher / Exam Controller / Principal ----------
     Edge guard = authenticated staff role; authoritative narrowing happens server-side
     via requireRole in each page/layout and API route. SUPER_ADMIN passes everywhere.
  ---------- */
  const teacherG = guardPortal(req, "/teacher", "/cms", ["FACULTY"]);
  if (teacherG) return teacherG;
  const examG = guardPortal(req, "/exam-controller", "/cms", ["EXAM_CONTROLLER"]);
  if (examG) return examG;
  const principalG = guardPortal(req, "/principal", "/cms", ["PRINCIPAL"]);
  if (principalG) return principalG;

  const res = NextResponse.next();

  /* ---------- Security headers (spec §28) ---------- */
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "SAMEORIGIN");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.headers.set("X-DNS-Prefetch-Control", "on");
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|real-assets|videos).*)"],
};
