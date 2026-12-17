"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body style={{ background: "#0c110e", color: "#edf2ec", fontFamily: "var(--font-manrope), sans-serif" }}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ maxWidth: 460, border: "1px solid #26302a", borderRadius: 16, padding: "32px 28px", background: "#121814", textAlign: "center" }}>
            <div style={{ color: "#d6ad58", fontFamily: "var(--font-plex-mono), monospace", fontSize: 11, letterSpacing: "0.3em", marginBottom: 12 }}>
              CIVITAS
            </div>
            <h1 style={{ fontFamily: "var(--font-instrument), serif", fontSize: 26, margin: 0 }}>
              Something went wrong
            </h1>
            <p style={{ color: "#9aa69b", fontSize: 13, lineHeight: 1.6, marginTop: 10 }}>
              A rendering error interrupted the platform. The underlying research data is safe.
              {error.digest ? ` Reference: ${error.digest}` : ""}
            </p>
            <button
              onClick={reset}
              style={{ marginTop: 18, background: "#d6ad58", color: "#10160f", border: "none", borderRadius: 8, padding: "10px 22px", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
            >
              Retry
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
