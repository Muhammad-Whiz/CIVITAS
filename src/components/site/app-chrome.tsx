"use client";

/**
 * AppChrome - used inside /portal and /admin layouts.
 * Hides the public website header/footer so dashboards get a dedicated
 * application shell. Adds data-chrome="app" to <body> on mount.
 */
import { useEffect } from "react";

export function AppChrome() {
  useEffect(() => {
    document.body.dataset.chrome = "app";
    return () => {
      delete document.body.dataset.chrome;
    };
  }, []);
  return null;
}
