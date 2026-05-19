import ConversationPanel from "@/app/components/ConversationPanel";
import MorningCard from "@/app/components/MorningCard";
import SituationVideo from "@/app/components/SituationVideo";
import CourseGenerator from "@/app/components/CourseGenerator";

export default function Home() {
  return (
    <main className="relative">
      {/* Top nav */}
      <header className="sticky top-0 z-30">
        <div className="glass mx-auto max-w-6xl rounded-b-3xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-peach to-coral text-white shadow-md"
            >
              <CatGlyph />
            </span>
            <div className="leading-tight">
              <div className="text-base font-black tracking-tight">
                Nyanglish
              </div>
              <div className="text-[10px] uppercase tracking-widest text-ink-muted">
                Cat tutor · 英会話
              </div>
            </div>
          </div>
          <nav className="hidden sm:flex items-center gap-1 text-sm font-semibold text-ink-soft">
            <a href="#talk" className="px-3 py-1.5 rounded-full hover:bg-cream-deep/60">
              Talk
            </a>
            <a
              href="#scene"
              className="px-3 py-1.5 rounded-full hover:bg-cream-deep/60"
            >
              Scene
            </a>
            <a
              href="#course"
              className="px-3 py-1.5 rounded-full hover:bg-cream-deep/60"
            >
              Course
            </a>
          </nav>
          <div className="hidden sm:flex items-center gap-2">
            <span className="chip bg-mint/60 text-emerald-800">● Online</span>
            <span className="chip bg-cream-deep text-ink-soft">v0.1 demo</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pb-24">
        {/* HERO */}
        <section className="pt-10 sm:pt-14 grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-12 items-center">
          <div className="order-2 lg:order-1">
            <span className="chip bg-coral/15 text-coral-deep">
              <span className="h-1.5 w-1.5 rounded-full bg-coral animate-pulse" />
              Hackathon demo · Real-time voice
            </span>
            <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.05] tracking-tight">
              Practice English with{" "}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-br from-coral to-coral-deep bg-clip-text text-transparent">
                  a cat tutor
                </span>
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-0 right-0 h-3 bg-mint/70 rounded-full -z-0"
                />
              </span>
              .
            </h1>
            <p className="jp mt-4 text-base sm:text-lg text-ink-soft leading-relaxed max-w-xl">
              話しかけるだけ。Nya‑sensei
              があなたの英語を聞いて、優しく返事をして、わからないところだけ
              日本語でサッと教えてくれるよ。
            </p>
            <ul className="mt-6 grid sm:grid-cols-2 gap-2 text-sm">
              {[
                ["🎙️", "Real-time voice (WebRTC)"],
                ["🐾", "Friendly, encouraging tone"],
                ["🇯🇵", "Short JP hints when stuck"],
                ["📊", "Score + feedback every session"],
              ].map(([emoji, label]) => (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-xl bg-white/60 border border-white px-3 py-2"
                >
                  <span>{emoji}</span>
                  <span className="font-semibold text-ink">{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="order-1 lg:order-2 relative">
            <div
              aria-hidden
              className="absolute inset-0 -m-6 rounded-[40px] bg-gradient-to-br from-cream-deep via-peach/30 to-lavender/40 blur-2xl opacity-70"
            />
            <div className="relative card p-6 sm:p-8" id="talk">
              <ConversationPanel />
            </div>
          </div>
        </section>

        {/* MORNING + STATS */}
        <section className="mt-14 grid lg:grid-cols-[1.1fr_1fr] gap-6">
          <MorningCard />
          <StatsCard />
        </section>

        {/* SCENE */}
        <section className="mt-14 scroll-mt-24" id="scene">
          <SectionHeader
            kicker="📺 Scene practice"
            title="Describe what you see"
            desc="Watch a short clip, then say (or type) what's happening. Get instant corrections."
          />
          <div className="mt-6">
            <SituationVideo />
          </div>
        </section>

        {/* COURSE */}
        <section className="mt-14 scroll-mt-24" id="course">
          <SectionHeader
            kicker="🗓️ Personalised plan"
            title="A week, built for your goal"
            desc="The cat designs a 7‑day course around what you want to learn. Tap a day to expand."
          />
          <div className="mt-6">
            <CourseGenerator />
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-20 text-center text-xs text-ink-muted">
          <div className="inline-flex items-center gap-2">
            <CatGlyph small />
            <span>Made for the AI Hackathon · 2026</span>
          </div>
          <div className="mt-1 jp">
            にゃ〜、いっしょに英語をたのしもう。
          </div>
        </footer>
      </div>
    </main>
  );
}

function SectionHeader({
  kicker,
  title,
  desc,
}: {
  kicker: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-end justify-between flex-wrap gap-3">
      <div>
        <span className="chip bg-cream-deep text-coral-deep">{kicker}</span>
        <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-ink">
          {title}
        </h2>
        <p className="mt-1 text-sm text-ink-soft max-w-xl">{desc}</p>
      </div>
    </div>
  );
}

function StatsCard() {
  const stats = [
    { label: "Sessions this week", value: "5", trend: "+2", emoji: "🎙️" },
    { label: "Words mastered", value: "42", trend: "+8", emoji: "📚" },
    { label: "Avg. score", value: "84", trend: "+3", emoji: "⭐" },
    { label: "Speaking minutes", value: "37m", trend: "+11m", emoji: "⏱️" },
  ];
  return (
    <div className="card p-6 sm:p-7 animate-pop-in">
      <div className="flex items-center justify-between">
        <span className="chip bg-lavender/50 text-lavender-deep">
          📈 Your week
        </span>
        <span className="text-[11px] text-ink-muted uppercase tracking-widest font-bold">
          vs. last week
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl bg-gradient-to-br from-cream-deep/60 to-white border border-white p-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg">{s.emoji}</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                ▲ {s.trend}
              </span>
            </div>
            <div className="mt-2 text-2xl font-black text-ink leading-none">
              {s.value}
            </div>
            <div className="text-[11px] text-ink-muted mt-1">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-cream-deep/60 px-4 py-3 flex items-center gap-3">
        <span className="text-2xl">🐾</span>
        <p className="text-sm text-ink-soft">
          <span className="font-bold text-ink">3 more days</span> to keep your
          streak alive — talk to the cat for just 5 minutes today!
        </p>
      </div>
    </div>
  );
}

function CatGlyph({ small = false }: { small?: boolean }) {
  const s = small ? 16 : 22;
  return (
    <svg viewBox="0 0 24 24" width={s} height={s} fill="none">
      <path
        d="M3 9 L4 4 L9 7 M21 9 L20 4 L15 7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <ellipse
        cx="12"
        cy="13"
        rx="8"
        ry="7"
        fill="currentColor"
        opacity="0.9"
      />
      <circle cx="9.5" cy="13" r="1" fill="white" />
      <circle cx="14.5" cy="13" r="1" fill="white" />
      <path
        d="M11 16 Q12 17 13 16"
        stroke="white"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
