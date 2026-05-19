"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CatAvatar, { type CatState } from "./CatAvatar";
import {
  mockConversationFeedback,
  type ConversationFeedback,
} from "@/app/lib/mock-data";

type Turn = {
  id: string;
  role: "cat" | "you";
  text: string;
  partial?: boolean;
};

type ConnState =
  | "idle"
  | "connecting"
  | "live"
  | "ending"
  | "ended"
  | "error";

// GA Realtime API: SDP exchange endpoint (the model is set in the session
// config when the ephemeral client_secret is minted).
const REALTIME_URL = "https://api.openai.com/v1/realtime/calls";

export default function ConversationPanel() {
  const [conn, setConn] = useState<ConnState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [catState, setCatState] = useState<CatState>("idle");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [feedback, setFeedback] = useState<ConversationFeedback | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const transcriptRef = useRef<HTMLDivElement | null>(null);

  // Cleanup
  const teardown = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (dcRef.current) {
      try {
        dcRef.current.close();
      } catch {}
      dcRef.current = null;
    }
    if (pcRef.current) {
      try {
        pcRef.current.getSenders().forEach((s) => s.track?.stop());
        pcRef.current.close();
      } catch {}
      pcRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    setCatState("idle");
  }, []);

  useEffect(() => () => teardown(), [teardown]);

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [turns]);

  const handleEvent = useCallback((evt: { type: string; [k: string]: unknown }) => {
    const t = evt.type;

    // Mic / VAD signals
    if (t === "input_audio_buffer.speech_started") {
      setCatState("listening");
      return;
    }
    if (t === "input_audio_buffer.speech_stopped") {
      setCatState("thinking");
      return;
    }

    // Cat is speaking (audio chunks streaming). GA uses output_audio.*; beta
    // used audio.*. Accept both.
    if (t === "response.output_audio.delta" || t === "response.audio.delta") {
      setCatState("speaking");
      return;
    }
    if (
      t === "response.output_audio.done" ||
      t === "response.audio.done" ||
      t === "response.done"
    ) {
      setCatState("listening");
      // fall through — response.done has no transcript fields
      if (t === "response.done") return;
      return;
    }

    // Streaming transcript of what the cat is saying
    if (
      t === "response.output_audio_transcript.delta" ||
      t === "response.audio_transcript.delta"
    ) {
      const delta = (evt as { delta?: string }).delta ?? "";
      const itemId = (evt as { item_id?: string }).item_id ?? "cat-current";
      setTurns((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.id === itemId && last.role === "cat") {
          return [
            ...prev.slice(0, -1),
            { ...last, text: last.text + delta, partial: true },
          ];
        }
        return [
          ...prev,
          { id: itemId, role: "cat", text: delta, partial: true },
        ];
      });
      return;
    }
    if (
      t === "response.output_audio_transcript.done" ||
      t === "response.audio_transcript.done"
    ) {
      const itemId = (evt as { item_id?: string }).item_id ?? "cat-current";
      const transcript = (evt as { transcript?: string }).transcript ?? "";
      setTurns((prev) => {
        const idx = prev.findIndex((x) => x.id === itemId);
        if (idx >= 0) {
          const next = prev.slice();
          next[idx] = { ...next[idx], text: transcript, partial: false };
          return next;
        }
        return [
          ...prev,
          { id: itemId, role: "cat", text: transcript, partial: false },
        ];
      });
      return;
    }

    // Transcribed user audio
    if (t === "conversation.item.input_audio_transcription.completed") {
      const itemId =
        (evt as { item_id?: string }).item_id ?? `you-${Date.now()}`;
      const transcript = (evt as { transcript?: string }).transcript ?? "";
      if (!transcript.trim()) return;
      setTurns((prev) => {
        if (prev.some((x) => x.id === itemId)) return prev;
        return [
          ...prev,
          { id: itemId, role: "you", text: transcript, partial: false },
        ];
      });
      return;
    }

    if (t === "error") {
      const msg =
        (evt as { error?: { message?: string } }).error?.message ??
        "Unknown error";
      setError(msg);
    }
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setFeedback(null);
    setTurns([]);
    setSeconds(0);
    setConn("connecting");
    setCatState("thinking");

    try {
      // 1. Get ephemeral key
      const tokenRes = await fetch("/api/realtime-session", { method: "POST" });
      if (!tokenRes.ok) {
        const errBody = await tokenRes.json().catch(() => ({}));
        throw new Error(
          errBody.message ||
            "Could not get a realtime session token. Make sure OPENAI_API_KEY is set.",
        );
      }
      const session = await tokenRes.json();
      // GA shape returns { value: "ek_..." } directly. Beta shape was
      // { client_secret: { value: "..." } }. Support both, just in case.
      const ephemeralKey: string | undefined =
        session?.value ??
        session?.client_secret?.value ??
        session?.client_secret;
      if (!ephemeralKey) throw new Error("No ephemeral key in session response.");

      // 2. PeerConnection
      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      // Remote audio
      pc.ontrack = (e) => {
        if (audioRef.current) {
          audioRef.current.srcObject = e.streams[0];
          audioRef.current.play().catch(() => {});
        }
      };

      // 3. Mic
      const mic = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStreamRef.current = mic;
      mic.getTracks().forEach((t) => pc.addTrack(t, mic));

      // 4. Data channel for events
      const dc = pc.createDataChannel("oai-events");
      dcRef.current = dc;
      dc.onmessage = (e) => {
        try {
          const evt = JSON.parse(e.data);
          handleEvent(evt);
        } catch {}
      };
      dc.onopen = () => {
        // Kick off the cat's greeting
        dc.send(
          JSON.stringify({
            type: "response.create",
            response: {
              // GA renamed `modalities` → `output_modalities`.
              output_modalities: ["audio"],
              instructions:
                "Greet the learner warmly in English (1 short sentence) and ask one simple opener question, like 'How are you today?' or 'What did you do today?'. Keep it under 10 words.",
            },
          }),
        );
      };

      // 5. SDP exchange
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const sdpRes = await fetch(REALTIME_URL, {
        method: "POST",
        body: offer.sdp,
        headers: {
          Authorization: `Bearer ${ephemeralKey}`,
          "Content-Type": "application/sdp",
        },
      });
      if (!sdpRes.ok) {
        throw new Error(`Realtime SDP exchange failed: ${sdpRes.status}`);
      }
      const answerSdp = await sdpRes.text();
      await pc.setRemoteDescription({ type: "answer", sdp: answerSdp });

      setConn("live");
      setCatState("listening");

      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setConn("error");
      teardown();
    }
  }, [handleEvent, teardown]);

  const end = useCallback(() => {
    setConn("ending");
    teardown();
    // Build a feedback object: mostly mock, but adjust score by conversation length.
    const turnCount = turns.filter((t) => t.role === "you").length;
    const lengthBonus = Math.min(10, Math.max(0, turnCount * 2 - 2));
    setFeedback({
      ...mockConversationFeedback,
      score: Math.min(98, mockConversationFeedback.score + lengthBonus - 4),
    });
    setConn("ended");
  }, [turns, teardown]);

  const mmss = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60,
  ).padStart(2, "0")}`;

  const status =
    conn === "connecting"
      ? "Connecting…"
      : conn === "live"
        ? catState === "listening"
          ? "Listening to you"
          : catState === "speaking"
            ? "Speaking"
            : catState === "thinking"
              ? "Thinking…"
              : "Live"
        : conn === "ended"
          ? "Session ended"
          : conn === "error"
            ? "Error"
            : "Tap to start";

  return (
    <div className="relative">
      <audio ref={audioRef} hidden autoPlay playsInline />

      <div className="flex flex-col items-center">
        <div className="relative">
          <CatAvatar state={catState} size={300} />
          {/* Live status pill */}
          <div className="absolute left-1/2 -translate-x-1/2 -bottom-3 z-10">
            <span
              className={`chip shadow-md ${
                conn === "live"
                  ? catState === "speaking"
                    ? "bg-coral text-white"
                    : catState === "listening"
                      ? "bg-mint-deep text-white"
                      : "bg-lavender-deep text-white"
                  : "bg-white text-ink-soft border border-black/5"
              }`}
            >
              {conn === "live" && (
                <span className="inline-block h-2 w-2 rounded-full bg-white/90 animate-pulse" />
              )}
              {status}
              {conn === "live" && (
                <span className="font-mono opacity-90">· {mmss}</span>
              )}
            </span>
          </div>
        </div>

        <div className="mt-10 flex items-center gap-3">
          {conn !== "live" && conn !== "connecting" && (
            <button
              type="button"
              onClick={start}
              className="btn-primary inline-flex items-center gap-2 text-base sm:text-lg"
            >
              <span className="text-xl">🎙️</span>
              {conn === "ended" ? "Talk again" : "Start Conversation"}
            </button>
          )}
          {conn === "connecting" && (
            <button type="button" disabled className="btn-primary opacity-70">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                Connecting…
              </span>
            </button>
          )}
          {conn === "live" && (
            <button type="button" onClick={end} className="btn-secondary">
              <span className="mr-1">⏹</span> End & get feedback
            </button>
          )}
        </div>

        <p className="mt-4 text-xs text-ink-muted text-center max-w-sm">
          Speak naturally — Nya-sensei will reply in English and gently explain
          tricky points in 日本語.
        </p>

        {error && (
          <div className="mt-4 max-w-md text-sm text-coral-deep bg-coral/10 border border-coral/30 rounded-2xl px-4 py-3">
            <strong className="font-bold">Hmm…</strong> {error}
            <div className="mt-1 text-xs text-ink-soft">
              Tip: copy{" "}
              <code className="bg-white/60 px-1 rounded">.env.example</code> to{" "}
              <code className="bg-white/60 px-1 rounded">.env.local</code> and
              add your <code className="bg-white/60 px-1 rounded">OPENAI_API_KEY</code>.
            </div>
          </div>
        )}
      </div>

      {/* Transcript */}
      {(turns.length > 0 || conn === "live") && (
        <div className="mt-10 card p-5 sm:p-6 animate-pop-in">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-ink-soft uppercase tracking-widest">
              Live transcript
            </h3>
            <span className="chip bg-cream-deep text-ink-soft">
              {turns.filter((t) => t.role === "you").length} of your turns
            </span>
          </div>
          <div
            ref={transcriptRef}
            className="max-h-72 overflow-y-auto space-y-3 pr-1"
          >
            {turns.length === 0 && (
              <p className="text-sm text-ink-muted italic">
                Waiting for Nya-sensei to say hello…
              </p>
            )}
            {turns.map((t) => (
              <div
                key={t.id}
                className={`flex ${t.role === "you" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    t.role === "cat"
                      ? "bg-cream-deep text-ink"
                      : "bg-coral text-white"
                  }`}
                >
                  <div
                    className={`text-[10px] uppercase tracking-widest font-bold mb-0.5 ${
                      t.role === "cat" ? "text-coral-deep" : "text-white/80"
                    }`}
                  >
                    {t.role === "cat" ? "Nya-sensei" : "You"}
                  </div>
                  {t.text || (
                    <span className="opacity-60 italic">…</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback */}
      {feedback && <FeedbackCard feedback={feedback} />}
    </div>
  );
}

function FeedbackCard({ feedback }: { feedback: ConversationFeedback }) {
  return (
    <div className="mt-8 card relative overflow-hidden animate-pop-in">
      <div
        aria-hidden
        className="absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(184,236,214,0.85) 0%, rgba(184,236,214,0) 70%)",
        }}
      />
      <div className="relative p-6 sm:p-7">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-coral-deep font-bold">
              Session report
            </div>
            <h3 className="mt-1 text-2xl font-black text-ink">
              Great work today! 🎉
            </h3>
          </div>
          <ScoreRing score={feedback.score} />
        </div>

        <p className="jp mt-4 text-sm text-ink-soft leading-relaxed bg-cream-deep/60 rounded-2xl p-3 border border-white/70">
          {feedback.jpSummary}
        </p>

        <div className="mt-5 grid sm:grid-cols-2 gap-4">
          <div>
            <h4 className="text-xs uppercase tracking-widest text-emerald-700 font-bold mb-2">
              ✨ Highlights
            </h4>
            <ul className="space-y-2">
              {feedback.highlights.map((h, i) => (
                <li
                  key={i}
                  className="text-sm text-ink flex items-start gap-2 bg-mint/40 rounded-xl px-3 py-2"
                >
                  <span className="text-emerald-700 mt-0.5">✓</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-widest text-coral-deep font-bold mb-2">
              🎯 Polish next time
            </h4>
            <ul className="space-y-2">
              {feedback.improvements.map((imp, i) => (
                <li
                  key={i}
                  className="text-sm bg-cream-deep/60 rounded-xl px-3 py-2"
                >
                  <div className="font-semibold text-ink">{imp.issue}</div>
                  <div className="text-ink-soft mt-0.5">→ {imp.suggestion}</div>
                  <div className="jp text-xs text-ink-muted mt-1">{imp.jp}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5">
          <h4 className="text-xs uppercase tracking-widest text-lavender-deep font-bold mb-2">
            📒 Words you used
          </h4>
          <div className="flex flex-wrap gap-2">
            {feedback.vocabUsed.map((v) => (
              <span key={v} className="chip bg-lavender/50 text-ink">
                {v}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-ink-muted mt-2">
            Level estimate: <strong>{feedback.level}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color =
    score >= 85 ? "#6dd3a8" : score >= 70 ? "#ff9d75" : "#ef4f5e";
  return (
    <div className="relative h-20 w-20">
      <svg viewBox="0 0 72 72" className="-rotate-90 absolute inset-0">
        <circle cx="36" cy="36" r={r} stroke="#fde6d3" strokeWidth="8" fill="none" />
        <circle
          cx="36"
          cy="36"
          r={r}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-2xl font-black text-ink">{score}</span>
        <span className="text-[9px] uppercase tracking-widest text-ink-muted font-bold">
          / 100
        </span>
      </div>
    </div>
  );
}
