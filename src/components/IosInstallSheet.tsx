import { useEffect, useState } from "react";
import { BoltIcon } from "./icons";

const KEY = "voltify.iosPromptDismissed";

export function IosInstallSheet() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && "ontouchend" in document);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Chrome/.test(ua);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isIos && isSafari && !standalone && !localStorage.getItem(KEY)) {
      const t = setTimeout(() => setOpen(true), 1800);
      return () => clearTimeout(t);
    }
    return undefined;
  }, []);

  if (!open) return null;

  const dismiss = () => {
    localStorage.setItem(KEY, "1");
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/70 p-4 backdrop-blur-sm">
      <div
        className="glass-card mx-auto w-full max-w-md p-5"
        style={{ marginBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-accent to-primary text-primary-foreground">
            <BoltIcon width={22} height={22} />
          </span>
          <div>
            <h2 className="text-base font-extrabold">Install Voltify on iPhone</h2>
            <p className="text-xs text-muted-foreground">Works offline for tokens and receipts.</p>
          </div>
        </div>
        <ol className="mt-4 space-y-2 text-sm">
          <li className="rounded-xl bg-secondary/60 px-3 py-2">
            1. Tap the <span className="font-bold text-primary">Share</span> button ⎋ in Safari.
          </li>
          <li className="rounded-xl bg-secondary/60 px-3 py-2">
            2. Choose <span className="font-bold text-primary">Add to Home Screen</span> ⊞.
          </li>
          <li className="rounded-xl bg-secondary/60 px-3 py-2">
            3. Tap <span className="font-bold text-primary">Add</span> — Voltify appears as an app icon.
          </li>
        </ol>
        <button onClick={dismiss} className="btn-primary mt-5 w-full">
          Got it
        </button>
      </div>
    </div>
  );
}
