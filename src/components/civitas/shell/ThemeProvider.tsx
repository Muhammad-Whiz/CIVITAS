"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

export function CvThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
}
