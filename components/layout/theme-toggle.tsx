"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

// Light / dark only. With no saved choice the site follows the browser's setting;
// pressing the button picks the opposite of what is showing now and remembers it.
type Mode = "light" | "dark";
const KEY = "risrash-theme";

function systemMode(): Mode {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("light");

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* storage blocked: follow the browser */ }
    setMode(saved === "light" || saved === "dark" ? saved : systemMode());
  }, []);

  function toggle() {
    const next: Mode = mode === "dark" ? "light" : "dark";
    setMode(next);
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(KEY, next); } catch { /* ignore */ }
  }

  const label = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";
  const Icon = mode === "dark" ? Sun : Moon; // shows what you will switch to
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label}
      className="inline-flex size-10 items-center justify-center rounded border border-line text-ink transition-colors duration-150 hover:bg-tint">
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
