"use client";

import { useEffect } from "react";
import { useUi } from "@/lib/store";

export function ThemeBoot() {
  const theme = useUi((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "night");
    document.body.classList.toggle("night", theme === "night");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "night" ? "#0F0D0C" : "#F7F2EA");
  }, [theme]);

  return null;
}
