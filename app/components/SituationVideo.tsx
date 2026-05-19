"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SituationFeedback } from "@/app/lib/mock-data";

const SITUATION_PROMPT =
  "A short clip set in a cozy café. Describe what you see and what is happening.";
const SITUATION_JP =
  "おしゃれなカフェでの短いクリップ。何が見える?何が起きている?英語で説明してみよう。";

type MicState = "idle" | "listening" | "denied" | "unsupported";

type SpeechRecognitionEventLite = {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLite) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: unknown) => void) | null;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export default function SituationVideo() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<SituationFeedback | null>(null);
  const [mic, setMic] = useState<MicState>("idle");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setMic("unsupported");
      return;
    }
    const r = new Ctor();
    r.lang = "en-US";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let finalChunk = "";
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalChunk += res[0].transcript;
        else interim += res[0].transcript;
      }
      setText((prev) => {
        // Replace the trailing interim portion when accumulating
        const base = prev.replace(/\s*\[…[^\]]*\]\s*$/, "");
        if (finalChunk) {
          return (base + " " + finalChunk).trim();
        }
        if (interim) {
          return (base + ` […${interim.trim()}]`).trim();
        }
        return base;
      });
    };
    r.onend = () => setMic("idle");
    r.onerror = () => setMic("idle");
    recognitionRef.current = r;
    return () => {
      try {
        r.stop();
      } catch {}
    };
  }, []);

  const toggleMic = useCallback(() => {
    const r = recognitionRef.current;
    if (!r) return;
    if (mic === "listening") {
      r.stop();
      setMic("idle");
      setText((p) => p.replace(/\s*\[…[^\]]*\]\s*$/, "").trim());
      return;
    }
    try {
      r.start();
      setMic("listening");
    } catch {
      setMic("denied");
    }
  }, [mic]);

  const submit = useCallback(async () => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setFeedback(null);
    try {
      const cleaned = text.replace(/\s*\[…[^\]]*\]\s*$/, "").trim();
      const res = await fetch("/api/score-situation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: cleaned,
          situation: SITUATION_PROMPT,
        }),
      });
      const data = (await res.json()) as SituationFeedback;
      setFeedback(data);
    } catch {
      // surface a soft error via feedback panel slot
      setFeedback(null);
    } finally {
      setLoading(false);
    }
  }, [text, loading]);

  return (
    <div className="grid lg:grid-cols-[1.05fr_1fr] gap-6">
      {/* Video panel */}
      <div className="card overflow-hidden">
        <div className="relative bg-ink">
          <video
            className="w-full aspect-video object-cover"
            controls
            playsInline
            preload="metadata"
            poster="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'%3E%3Crect fill='%23fde6d3' width='16' height='9'/%3E%3C/svg%3E"
          >
            <source src="/situation-cafe.mp4" type="video/mp4" />
          </video>
          <span className="absolute top-3 left-3 chip bg-black/60 text-white backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-coral animate-pulse" />
            Scene 01 · Café afternoon
          </span>
        </div>
        <div className="p-5">
          <div className="text-xs uppercase tracking-widest text-coral-deep font-bold">
            Your challenge
          </div>
          <p className="mt-1 text-base font-semibold text-ink">
            {SITUATION_PROMPT}
          </p>
          <p className="jp mt-1 text-[13px] text-ink-soft">{SITUATION_JP}</p>
        </div>
      </div>

      {/* Input panel */}
      <div className="card p-5 sm:p-6 flex flex-col">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-ink-soft uppercase tracking-widest">
            Describe in English
          </h3>
          <span className="chip bg-cream-deep text-ink-soft">
            {text.replace(/\s*\[…[^\]]*\]\s*$/, "").trim().split(/\s+/).filter(Boolean).length}{" "}
            words
          </span>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or speak what's happening in the scene…"
          rows={6}
          className="mt-3 w-full resize-none rounded-2xl bg-cream-deep/40 border border-black/5 px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-coral/40 focus:bg-white transition"
        />

        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={toggleMic}
            disabled={mic === "unsupported"}
            className={`btn-secondary ${
              mic === "listening" ? "!border-coral !text-coral-deep" : ""
            }`}
            title={
              mic === "unsupported"
                ? "Speech recognition isn't available in this browser"
                : "Speak your answer"
            }
          >
            {mic === "listening" ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-coral animate-pulse" />
                Listening…
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">🎤 Speak</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setText("");
              setFeedback(null);
            }}
            className="btn-secondary"
          >
            Clear
          </button>
          <div className="ml-auto" />
          <button
            type="button"
            onClick={submit}
            disabled={loading || !text.trim()}
            className="btn-primary"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                Scoring…
              </span>
            ) : (
              <>Get feedback →</>
            )}
          </button>
        </div>

        {mic === "unsupported" && (
          <p className="mt-2 text-[11px] text-ink-muted">
            Tip: Voice input uses the Web Speech API (Chrome / Edge / Safari).
            You can always type instead.
          </p>
        )}

        {feedback && <SituationFeedbackPanel feedback={feedback} />}
        {!feedback && !loading && (
          <div className="mt-4 rounded-2xl border border-dashed border-ink/10 bg-cream-deep/30 p-4 text-sm text-ink-soft">
            <div className="font-semibold text-ink mb-1">How it works</div>
            <ul className="list-disc list-inside space-y-1 text-[13px]">
              <li>Watch the clip and notice details.</li>
              <li>Describe it in your own English words.</li>
              <li>
                The cat returns a score, corrections, and a polished version.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function SituationFeedbackPanel({ feedback }: { feedback: SituationFeedback }) {
  return (
    <div className="mt-5 rounded-2xl border border-coral/20 bg-gradient-to-br from-cream-deep/60 to-peach/30 p-4 animate-pop-in">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest text-coral-deep font-bold">
          Nya-sensei&apos;s feedback
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-black text-coral-deep">
            {feedback.score}
          </span>
          <span className="text-xs text-ink-muted font-bold">/100</span>
        </div>
      </div>

      {feedback.corrections.length > 0 && (
        <div className="mt-3 space-y-2">
          {feedback.corrections.map((c, i) => (
            <div
              key={i}
              className="rounded-xl bg-white/70 border border-white p-3 text-sm"
            >
              <div className="text-ink-muted line-through">{c.original}</div>
              <div className="text-emerald-700 font-semibold">
                → {c.corrected}
              </div>
              <div className="text-[12px] text-ink-soft mt-1">{c.note}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 rounded-xl bg-mint/50 border border-mint-deep/30 p-3">
        <div className="text-[11px] uppercase tracking-widest text-emerald-800 font-bold">
          ✨ A more native version
        </div>
        <p className="text-sm text-ink mt-1 leading-relaxed">
          {feedback.betterAnswer}
        </p>
      </div>

      <p className="jp mt-3 text-sm text-ink-soft leading-relaxed">
        {feedback.jpExplanation}
      </p>
    </div>
  );
}
