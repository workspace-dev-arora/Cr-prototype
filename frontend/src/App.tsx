import { useState } from "react";
import { MESSAGES, type Language } from "./i18n";

export function App() {
  const [lang, setLang] = useState<Language>("hi");
  const t = MESSAGES[lang];

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-5">
      <header className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">SHIFTGUARD</h1>
          <p className="text-xs text-slate-400">{t.tagline}</p>
        </div>
        <button
          type="button"
          onClick={() => setLang((prev) => (prev === "hi" ? "en" : "hi"))}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          {lang === "hi" ? "English" : "हिंदी"}
        </button>
      </header>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <p className="text-xs uppercase tracking-wider text-emerald-400">{t.mvpBadge}</p>
        <h2 className="mt-1 text-base font-semibold text-white">{t.welcomeTitle}</h2>
        <p className="mt-1 text-sm text-slate-300">{t.welcomeBody}</p>
      </section>

      <footer className="mt-auto rounded-lg border border-amber-900/50 bg-amber-950/30 p-3 text-xs text-amber-200">
        {t.estimateDisclaimer}
      </footer>
    </main>
  );
}

export default App;
