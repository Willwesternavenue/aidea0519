"use client";

import { mockMorningGreeting } from "@/app/lib/mock-data";

export default function MorningCard() {
  const g = mockMorningGreeting;
  const hour = new Date().getHours();
  const period =
    hour < 11 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";

  return (
    <div className="card relative overflow-hidden animate-pop-in">
      <div
        aria-hidden
        className="absolute -top-16 -right-16 h-56 w-56 rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(255,199,168,0.85) 0%, rgba(255,199,168,0) 70%)",
        }}
      />
      <div
        aria-hidden
        className="absolute -bottom-20 -left-12 h-48 w-48 rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(213,201,240,0.7) 0%, rgba(213,201,240,0) 70%)",
        }}
      />

      <div className="relative p-6 sm:p-7">
        <div className="flex items-center justify-between">
          <span className="chip bg-cream-deep text-coral-deep">
            <span>🌅</span> Today&apos;s greeting
          </span>
          <span className="chip bg-mint text-emerald-800">
            🔥 {g.streak}-day streak
          </span>
        </div>

        <div className="mt-5 flex items-start gap-4">
          <div className="text-5xl leading-none">{g.weatherEmoji}</div>
          <div className="flex-1">
            <div className="text-xs uppercase tracking-widest text-ink-muted font-semibold">
              Good {period} · {g.cityEn} · {g.tempC}°C
            </div>
            <p className="mt-1 text-[22px] sm:text-2xl font-bold leading-snug text-ink">
              “{g.englishLine}”
            </p>
            <p className="jp mt-2 text-[13px] text-ink-soft leading-relaxed">
              {g.japaneseHint}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-gradient-to-br from-cream-deep to-peach/60 p-4 border border-white/70">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-coral-deep font-bold">
            <span>📚</span> Today&apos;s word
          </div>
          <div className="mt-1 flex items-baseline gap-3 flex-wrap">
            <span className="text-2xl font-black text-ink">{g.todayWord.en}</span>
            <span className="jp text-sm text-ink-soft">
              · {g.todayWord.jp}
            </span>
          </div>
          <p className="mt-2 text-sm italic text-ink-soft">
            “{g.todayWord.example}”
          </p>
          <p className="jp mt-1 text-xs text-ink-muted">
            {g.todayWord.exampleJp}
          </p>
        </div>
      </div>
    </div>
  );
}
