"use client";

import { useMemo } from "react";

export type CatState = "idle" | "listening" | "speaking" | "thinking";

type Props = {
  state?: CatState;
  size?: number;
  className?: string;
};

export default function CatAvatar({
  state = "idle",
  size = 280,
  className = "",
}: Props) {
  const eyeClass =
    state === "thinking" ? "" : "eye-blink";
  const mouthClass = state === "speaking" ? "mouth-talk" : "";

  const auraRings = useMemo(() => {
    if (state === "listening") return ["#6dd3a8", "#b8ecd6", "#a8e6cf"];
    if (state === "speaking") return ["#ff7a6b", "#ffb088", "#ffc7a8"];
    return null;
  }, [state]);

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Audio rings */}
      {auraRings && (
        <>
          <span
            className="audio-ring absolute inset-0 rounded-full"
            style={{ background: `${auraRings[0]}33`, border: `2px solid ${auraRings[0]}55` }}
          />
          <span
            className="audio-ring audio-ring-2 absolute inset-0 rounded-full"
            style={{ background: `${auraRings[1]}33`, border: `2px solid ${auraRings[1]}55` }}
          />
          <span
            className="audio-ring audio-ring-3 absolute inset-0 rounded-full"
            style={{ background: `${auraRings[2]}33`, border: `2px solid ${auraRings[2]}55` }}
          />
        </>
      )}

      {/* Soft platform shadow */}
      <span
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2 bottom-1 h-3 w-2/3 rounded-full blur-md opacity-40"
        style={{ background: "#3b2a23" }}
      />

      <div
        className={`relative ${state === "idle" ? "animate-float-soft" : ""} ${
          state === "thinking" ? "animate-wiggle" : "animate-purr"
        }`}
      >
        <svg
          viewBox="0 0 240 240"
          width={size}
          height={size}
          className="drop-shadow-[0_18px_28px_rgba(239,79,94,0.25)]"
        >
          <defs>
            <radialGradient id="catFur" cx="50%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#fff3e3" />
              <stop offset="55%" stopColor="#ffd9b8" />
              <stop offset="100%" stopColor="#ffb088" />
            </radialGradient>
            <radialGradient id="catCheek" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff9a9a" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ff9a9a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="catEar" cx="50%" cy="60%" r="60%">
              <stop offset="0%" stopColor="#ffb6c1" />
              <stop offset="100%" stopColor="#ff8a9c" />
            </radialGradient>
            <linearGradient id="bow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff7a6b" />
              <stop offset="100%" stopColor="#ef4f5e" />
            </linearGradient>
          </defs>

          {/* Ears outer */}
          <path
            d="M58 78 L48 28 L98 60 Z"
            fill="url(#catFur)"
            stroke="#3b2a23"
            strokeOpacity="0.12"
            strokeWidth="1.2"
          />
          <path
            d="M182 78 L192 28 L142 60 Z"
            fill="url(#catFur)"
            stroke="#3b2a23"
            strokeOpacity="0.12"
            strokeWidth="1.2"
          />
          {/* Ears inner */}
          <path d="M62 70 L56 38 L86 58 Z" fill="url(#catEar)" />
          <path d="M178 70 L184 38 L154 58 Z" fill="url(#catEar)" />

          {/* Head */}
          <ellipse
            cx="120"
            cy="128"
            rx="78"
            ry="72"
            fill="url(#catFur)"
            stroke="#3b2a23"
            strokeOpacity="0.12"
            strokeWidth="1.4"
          />

          {/* Stripes */}
          <path d="M64 95 q12 -6 22 0" stroke="#e89368" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.5" />
          <path d="M58 110 q10 -4 20 0" stroke="#e89368" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.45" />
          <path d="M176 95 q-12 -6 -22 0" stroke="#e89368" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.5" />
          <path d="M182 110 q-10 -4 -20 0" stroke="#e89368" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.45" />

          {/* Cheeks */}
          <circle cx="74" cy="148" r="14" fill="url(#catCheek)" />
          <circle cx="166" cy="148" r="14" fill="url(#catCheek)" />

          {/* Eyes */}
          <g>
            <ellipse
              cx="92"
              cy="130"
              rx="9"
              ry="12"
              fill="#2a1d18"
              className={eyeClass}
            />
            <ellipse cx="89" cy="125" rx="3" ry="4" fill="white" />
            <ellipse cx="95" cy="134" rx="1.4" ry="1.8" fill="white" />
          </g>
          <g>
            <ellipse
              cx="148"
              cy="130"
              rx="9"
              ry="12"
              fill="#2a1d18"
              className={`${eyeClass} eye-blink-2`}
            />
            <ellipse cx="145" cy="125" rx="3" ry="4" fill="white" />
            <ellipse cx="151" cy="134" rx="1.4" ry="1.8" fill="white" />
          </g>

          {/* Nose */}
          <path
            d="M115 152 Q120 158 125 152 Q120 156 115 152 Z"
            fill="#ef6f7a"
            stroke="#b84055"
            strokeWidth="0.8"
          />

          {/* Mouth (animated when speaking) */}
          <g>
            <path
              d="M120 156 L120 162"
              stroke="#3b2a23"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M112 162 Q120 170 128 162"
              fill="#2a1d18"
              className={mouthClass}
            />
            <path
              d="M120 162 Q113 168 108 165"
              stroke="#3b2a23"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M120 162 Q127 168 132 165"
              stroke="#3b2a23"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Whiskers */}
          <g stroke="#3b2a23" strokeWidth="1.2" strokeLinecap="round" opacity="0.55">
            <path d="M52 150 L82 152" />
            <path d="M52 160 L82 158" />
            <path d="M188 150 L158 152" />
            <path d="M188 160 L158 158" />
          </g>

          {/* Bow tie */}
          <g transform="translate(120 198)">
            <path
              d="M-22 -8 L0 0 L-22 8 Z"
              fill="url(#bow)"
              stroke="#b34050"
              strokeWidth="0.8"
            />
            <path
              d="M22 -8 L0 0 L22 8 Z"
              fill="url(#bow)"
              stroke="#b34050"
              strokeWidth="0.8"
            />
            <circle cx="0" cy="0" r="4" fill="#ef4f5e" stroke="#b34050" strokeWidth="0.6" />
          </g>

          {/* Thinking bubble */}
          {state === "thinking" && (
            <g className="animate-float-soft">
              <circle cx="195" cy="60" r="14" fill="white" stroke="#3b2a23" strokeOpacity="0.15" />
              <circle cx="180" cy="78" r="6" fill="white" stroke="#3b2a23" strokeOpacity="0.15" />
              <circle cx="170" cy="90" r="3.5" fill="white" stroke="#3b2a23" strokeOpacity="0.15" />
              <text
                x="195"
                y="65"
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#ff7a6b"
              >
                …
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
