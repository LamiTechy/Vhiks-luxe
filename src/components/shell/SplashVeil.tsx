"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Route veil — a brief gold-hairline wordmark flash when the path changes,
 * so client navigations feel intentional rather than abrupt.
 */
export function SplashVeil() {
  const pathname = usePathname();
  const first = useRef(true);
  const timer = useRef<number | null>(null);
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setShow(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShow(false), reduce ? 260 : 620);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [pathname, reduce]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="veil"
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[70] flex flex-col items-center justify-center bg-ivory/85 backdrop-blur-[2px] dark:bg-noir/85"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.08 : 0.22, ease: "easeOut" }}
        >
          <span className="label text-[10px] text-gold-deep dark:text-gold">Vhiks</span>
          <span className="mt-3 font-display text-3xl italic tracking-tight">Scents</span>
          <span className="mt-6 block h-px w-28 overflow-hidden bg-noir/10 dark:bg-ivory/15">
            <motion.span
              className="block h-full w-full origin-left bg-gradient-to-r from-transparent via-gold to-transparent"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: reduce ? 0.1 : 0.55, ease: "easeOut" }}
            />
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
