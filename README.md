# Nyanglish 🐾

A cute cat tutor that helps Japanese speakers practice English through
real-time voice conversation. Built for a hackathon demo.

![hero](https://img.shields.io/badge/Next.js-16-black) ![tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8) ![openai](https://img.shields.io/badge/OpenAI-Realtime%20WebRTC-10a37f)

## Features

- 🎙️ **Real-time voice conversation** with the cat tutor via the OpenAI
  Realtime API over WebRTC.
- 🇯🇵 The cat speaks English but explains tricky points in short, friendly
  Japanese.
- 📊 **Session report**: score, highlights, polish points, vocab used.
- 🌅 **Morning greeting card** with weather + word of the day (mock).
- 📺 **Scene practice**: watch a clip, describe it in English (speak or type),
  get corrections + a polished native-style version.
- 🗓️ **7-Day Course generator** that builds a goal-based plan.
- 💅 Polished Tailwind CSS interface — kawaii pastels, soft gradients.

## Getting started

```bash
# 1. install
npm install

# 2. add your OpenAI key
cp .env.example .env.local
# then edit .env.local and paste your key

# 3. run
npm run dev
```

Open <http://localhost:3000>.

> The app degrades gracefully without `OPENAI_API_KEY`:
> - The voice tutor shows a friendly error explaining the missing key.
> - Scene scoring and the 7-day course fall back to high-quality mock data.

## Architecture

- **`app/page.tsx`** — single-page composition.
- **`app/components/`**
  - `CatAvatar.tsx` — animated SVG cat (idle / listening / speaking / thinking).
  - `ConversationPanel.tsx` — WebRTC client, transcript, feedback card.
  - `MorningCard.tsx` — mock morning greeting + word of the day.
  - `SituationVideo.tsx` — video + speak/type → `/api/score-situation`.
  - `CourseGenerator.tsx` — goal picker + 7-day accordion.
- **`app/api/`**
  - `realtime-session` — mints an ephemeral key for the OpenAI Realtime API.
  - `score-situation` — grades the learner's scene description; mock fallback.
  - `course` — returns the 7-day plan (mock).

## Voice flow (WebRTC)

```
Browser ──POST──▶ /api/realtime-session ──▶ OpenAI (server, secret key)
       ◀──ephemeral client_secret──
Browser ──getUserMedia + RTCPeerConnection──▶ api.openai.com/v1/realtime
       ◀── remote audio track + data channel events ──
```

The data channel events drive the live transcript and the cat's animation
state.

## Notes

- The sample video at `public/situation-cafe.mp4` is a short royalty-free clip.
- Mock data lives in `app/lib/mock-data.ts` and is intentionally polished so
  the demo looks great even when offline.
