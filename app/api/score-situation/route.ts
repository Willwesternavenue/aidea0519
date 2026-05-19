import { NextResponse } from "next/server";
import { mockSituationFeedback } from "@/app/lib/mock-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  description?: string;
  situation?: string;
};

const SYSTEM = `
You are Nya-sensei, a friendly cat English tutor for Japanese learners.
You are given (1) a scene description and (2) the learner's English description
of that scene. Grade their answer.

Return STRICT JSON with this shape:
{
  "score": number,                    // 0-100
  "corrections": [
    { "original": string, "corrected": string, "note": string }
  ],
  "betterAnswer": string,             // a polished native-style version
  "jpExplanation": string             // 1-2 short Japanese sentences explaining the most important tip
}

Rules:
- Score generously for short but correct answers.
- Keep corrections to the 1–3 most useful points.
- The Japanese explanation should be casual and warm (「〜だよ」「〜ね」).
- Do not include any text outside the JSON object.
`.trim();

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const description = (body.description ?? "").toString().slice(0, 1500);
  const situation = (body.situation ?? "").toString().slice(0, 600);

  if (!description.trim()) {
    return NextResponse.json(
      { error: "empty_description", message: "Description is empty." },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      ...mockSituationFeedback,
      _mock: true,
    });
  }

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM },
          {
            role: "user",
            content: `Scene: ${situation || "(a short everyday video clip)"}\n\nLearner's description:\n"""${description}"""`,
          },
        ],
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ ...mockSituationFeedback, _mock: true });
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content ?? "{}";
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = {};
    }

    return NextResponse.json({
      score: typeof parsed.score === "number" ? parsed.score : mockSituationFeedback.score,
      corrections: Array.isArray(parsed.corrections)
        ? parsed.corrections
        : mockSituationFeedback.corrections,
      betterAnswer:
        typeof parsed.betterAnswer === "string"
          ? parsed.betterAnswer
          : mockSituationFeedback.betterAnswer,
      jpExplanation:
        typeof parsed.jpExplanation === "string"
          ? parsed.jpExplanation
          : mockSituationFeedback.jpExplanation,
    });
  } catch {
    return NextResponse.json({ ...mockSituationFeedback, _mock: true });
  }
}
