"use client";

import { useCallback, useState } from "react";
import type { CourseDay } from "@/app/lib/mock-data";

const GOAL_OPTIONS = [
  { label: "Travel English", emoji: "✈️" },
  { label: "Business meetings", emoji: "💼" },
  { label: "Make foreign friends", emoji: "🌏" },
  { label: "Pass TOEIC", emoji: "📈" },
];

export default function CourseGenerator() {
  const [course, setCourse] = useState<CourseDay[] | null>(null);
  const [goal, setGoal] = useState(GOAL_OPTIONS[0].label);
  const [loading, setLoading] = useState(false);
  const [openDay, setOpenDay] = useState<number | null>(1);

  const generate = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/course", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });
      const data = await res.json();
      setCourse(data.days);
      setOpenDay(1);
    } finally {
      setLoading(false);
    }
  }, [goal]);

  return (
    <div className="card relative overflow-hidden">
      <div
        aria-hidden
        className="absolute -top-24 -left-24 h-72 w-72 rounded-full opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(213,201,240,0.85) 0%, rgba(213,201,240,0) 70%)",
        }}
      />
      <div className="relative p-6 sm:p-7">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <span className="chip bg-lavender/50 text-lavender-deep">
              🎓 Personalised plan
            </span>
            <h3 className="mt-2 text-2xl sm:text-3xl font-black text-ink leading-tight">
              7‑Day English Course
            </h3>
            <p className="mt-1 text-sm text-ink-soft max-w-md">
              The cat builds a one‑week plan from your goal. Each day is short
              enough to fit your commute. ☕
            </p>
          </div>
          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                Building plan…
              </span>
            ) : course ? (
              <>↻ Regenerate</>
            ) : (
              <>✨ Generate 7‑Day Course</>
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {GOAL_OPTIONS.map((g) => (
            <button
              key={g.label}
              type="button"
              onClick={() => setGoal(g.label)}
              className={`chip transition ${
                goal === g.label
                  ? "bg-coral text-white shadow-md"
                  : "bg-white border border-black/5 text-ink-soft hover:border-coral/40"
              }`}
            >
              <span>{g.emoji}</span> {g.label}
            </button>
          ))}
        </div>

        {!course && !loading && (
          <div className="mt-6 rounded-2xl border border-dashed border-ink/10 bg-cream-deep/30 p-5 text-sm text-ink-soft">
            Pick a goal above, then tap{" "}
            <strong>Generate 7‑Day Course</strong> to let Nya‑sensei design
            your week.
          </div>
        )}

        {loading && (
          <div className="mt-6 grid sm:grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 rounded-2xl bg-cream-deep/50 overflow-hidden relative"
              >
                <div className="absolute inset-0 shimmer" />
              </div>
            ))}
          </div>
        )}

        {course && (
          <div className="mt-6 space-y-2">
            {course.map((d) => {
              const open = openDay === d.day;
              return (
                <div
                  key={d.day}
                  className={`rounded-2xl border transition overflow-hidden ${
                    open
                      ? "border-coral/40 bg-white shadow-[0_8px_24px_-12px_rgba(239,79,94,0.35)]"
                      : "border-black/5 bg-white/70"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDay(open ? null : d.day)}
                    className="w-full text-left px-4 py-3 flex items-center gap-3"
                  >
                    <span
                      className={`flex items-center justify-center h-10 w-10 rounded-xl text-lg font-black ${
                        open
                          ? "bg-coral text-white"
                          : "bg-cream-deep text-coral-deep"
                      }`}
                    >
                      {d.emoji}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-ink-muted font-bold">
                        Day {d.day} · {d.durationMin} min
                      </div>
                      <div className="text-sm font-bold text-ink truncate">
                        {d.theme}
                      </div>
                      <div className="jp text-[12px] text-ink-soft truncate">
                        {d.themeJp}
                      </div>
                    </div>
                    <span
                      className={`text-ink-muted transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    >
                      ▾
                    </span>
                  </button>
                  {open && (
                    <div className="px-4 pb-4 pt-1 animate-pop-in">
                      <div className="rounded-xl bg-cream-deep/60 px-3 py-2 mb-3">
                        <div className="text-[11px] uppercase tracking-widest text-coral-deep font-bold">
                          Focus
                        </div>
                        <div className="text-sm font-semibold text-ink">
                          {d.focus}
                        </div>
                        <div className="jp text-[12px] text-ink-soft">
                          {d.focusJp}
                        </div>
                      </div>
                      <ul className="space-y-1.5">
                        {d.activities.map((a, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-ink"
                          >
                            <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-mint text-emerald-800 text-[11px] font-bold">
                              {i + 1}
                            </span>
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
