"use client";

/**
 * Pine Hills CMS - forces dark theme on mount.
 * The CMS is a dark-mode-first ERP panel.
 */
import { useEffect } from "react";
import { useTheme } from "next-themes";

export function CmsThemeBoot() {
  const { setTheme } = useTheme();
  useEffect(() => {
    setTheme("dark");
    document.body.dataset.cmsRoot = "true";
    return () => {
      delete document.body.dataset.cmsRoot;
    };
  }, [setTheme]);
  return null;
}
