"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Share, X } from "lucide-react";

const DISMISS_KEY = "vhiks-install-dismissed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "rejected" }>;
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function isIos(): boolean {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function dismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const at = Number(raw);
    return Number.isFinite(at) && Date.now() - at < 1000 * 60 * 60 * 24 * 30;
  } catch {
    return false;
  }
}

export function InstallBanner() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (isStandalone() || dismissedRecently()) return;
    let shown = false;

    const show = (mode: "prompt" | "ios") => {
      if (shown || isStandalone() || dismissedRecently()) return;
      shown = true;
      setIos(mode === "ios");
      setVisible(true);
    };

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      show("prompt");
    };
    const onInstalled = () => {
      setDeferred(null);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const t = window.setTimeout(() => {
      if (isIos()) show("ios");
    }, 4200);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.clearTimeout(t);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  };

  const install = async () => {
    if (!deferred) return;
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") setVisible(false);
      else dismiss();
    } catch {
      dismiss();
    }
    setDeferred(null);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="install"
          role="region"
          aria-label="Install app"
          className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+72px)] z-40 mx-auto max-w-md"
          initial={reduce ? { opacity: 0 } : { y: 28, opacity: 0 }}
          animate={reduce ? { opacity: 1 } : { y: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: 28, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
        >
          <div className="glass relative overflow-hidden rounded-card border border-gold/35 px-4 py-3.5 shadow-lift">
            <div className="grain absolute inset-0" aria-hidden />
            <div className="relative flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="label text-[9px] text-gold-deep dark:text-gold">
                  {ios ? "Add to Home Screen" : "Install Vhiks Luxe"}
                </p>
                <p className="mt-1.5 text-[13px] leading-snug opacity-80">
                  {ios ? (
                    <>
                      Tap the <strong className="font-semibold">Share</strong> icon, then choose{" "}
                      <strong className="font-semibold">Add to Home Screen</strong>.
                    </>
                  ) : (
                    "Keep the boutique one tap away — shop, track orders and browse offline."
                  )}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {!ios && deferred && (
                  <button
                    type="button"
                    onClick={install}
                    className="mist rounded-full bg-noir px-4 py-2 text-[12px] font-semibold text-ivory dark:bg-gold dark:text-noir"
                  >
                    Install
                  </button>
                )}
                {ios && (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full hairline-soft text-gold-deep dark:text-gold">
                    <Share size={16} aria-hidden />
                  </span>
                )}
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Dismiss install banner"
                  className="rounded-full p-2 text-noir/45 transition hover:text-noir dark:text-ivory/45 dark:hover:text-ivory"
                >
                  <X size={16} aria-hidden />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
