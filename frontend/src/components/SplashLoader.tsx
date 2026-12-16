import { useEffect } from "react";
import { ShiftguardLogo } from "./ShiftguardLogo";

interface SplashLoaderProps {
  language: "en" | "hi";
  onFinish: () => void;
}

export function SplashLoader({ language, onFinish }: SplashLoaderProps) {
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeoutMs = prefersReduced ? 450 : 1550;
    const timer = window.setTimeout(onFinish, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={language === "hi" ? "SHIFTGUARD लोड हो रहा है" : "Loading SHIFTGUARD"}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-canvas)] px-6 text-center"
    >
      <div className="sg-anim-fade-up flex max-w-xs flex-col items-center">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-[0_12px_36px_-16px_rgba(27,34,30,0.18)]">
          <ShiftguardLogo size={68} animated />
        </div>

        <p className="type-eyebrow mt-5 text-[var(--accent-forest)]">SHIFTGUARD</p>
        <h1 className="mt-1.5 text-xl font-bold tracking-tight text-[var(--ink-primary)]">
          {language === "hi" ? "आपकी कमाई का सुरक्षा कवच" : "Financial Safety Net"}
        </h1>
        <p className="type-caption mt-1 text-[var(--ink-secondary)]">
          {language === "hi"
            ? "14-दिन का अनुमान व सेफ्टी रनवे तैयार हो रहा है…"
            : "Preparing 14-day forecast & safety runway…"}
        </p>

        <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div className="sg-anim-progress h-full w-full rounded-full bg-[var(--accent-forest)]" />
        </div>

        <button
          type="button"
          onClick={onFinish}
          className="mt-5 rounded-full px-3 py-1 text-xs font-semibold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
        >
          {language === "hi" ? "आगे बढ़ें →" : "Skip →"}
        </button>
      </div>
    </div>
  );
}
