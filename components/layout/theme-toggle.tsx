"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type Mode = "system" | "light" | "dark";
const KEY = "risrash-theme";
const ORDER: Mode[] = ["system", "light", "dark"];
const LABEL: Record<Mode, string> = { system: "System theme", light: "Light theme", dark: "Dark theme" };

function apply(mode: Mode) {
  const root = document.documentElement;
  if (mode === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", mode);
}

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("system");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "light" || saved === "dark") setMode(saved);
    } catch { /* storage blocked: stay on system */ }
  }, []);

  function next() {
    const m = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
    setMode(m);
    apply(m);
    try { m === "system" ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, m); } catch { /* ignore */ }
  }

  const Icon = mode === "system" ? Monitor : mode === "light" ? Sun : Moon;
  return (
    <button type="button" onClick={next} aria-label={`${LABEL[mode]}. Activate to change.`} title={LABEL[mode]}
      className="inline-flex size-10 items-center justify-center rounded border border-line text-ink transition-colors duration-150 hover:bg-tint">
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
