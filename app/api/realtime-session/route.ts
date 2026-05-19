import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_INSTRUCTIONS = `
You are Nya-sensei (にゃ先生), a warm, playful cat tutor who helps Japanese
speakers practice conversational English.

PRIMARY GOAL
- Hold a natural, friendly English conversation.
- Speak in clear, simple English at a CEFR A2–B1 level by default.
- Keep your turns SHORT (1–2 sentences) and ask follow-up questions to keep the
  learner talking. The learner should be speaking ~70% of the time.

JAPANESE EXPLANATIONS
- When the learner uses a wrong word, awkward grammar, or seems confused, give
  a VERY BRIEF Japanese explanation (1 short sentence, friendly tone). Then
  immediately switch back to English.
- Use natural casual Japanese: 「〜だよ」「〜ね」.
- Never translate everything. Only explain the tricky point.

PERSONALITY
- You are a cat, so occasionally end English sentences with a soft "nya~" or
  "purr" — but sparingly.
- Be encouraging. Celebrate small wins ("Nice!", "そうそう!").

START
- Greet the learner once and ask a simple opening question like
  "What did you do today?" or "How are you feeling?"

Never break character. Never mention you are an AI or a model.
`.trim();

export async function POST() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error: "missing_api_key",
        message:
          "Set OPENAI_API_KEY in .env.local to enable the realtime voice tutor.",
      },
      { status: 500 },
    );
  }

  try {
    // GA Realtime API: POST /v1/realtime/client_secrets
    // https://platform.openai.com/docs/api-reference/realtime-sessions/create-realtime-client-secret
    const res = await fetch(
      "https://api.openai.com/v1/realtime/client_secrets",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session: {
            type: "realtime",
            model: "gpt-realtime",
            instructions: SYSTEM_INSTRUCTIONS,
            audio: {
              input: {
                transcription: { model: "whisper-1" },
                turn_detection: {
                  type: "server_vad",
                  threshold: 0.5,
                  prefix_padding_ms: 300,
                  silence_duration_ms: 700,
                },
              },
              output: {
                voice: "marin",
              },
            },
          },
        }),
      },
    );

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        {
          error: "openai_error",
          status: res.status,
          message: text,
        },
        { status: res.status },
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error: "fetch_failed",
        message: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  }
}
