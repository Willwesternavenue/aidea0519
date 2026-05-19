export type MorningGreeting = {
  weather: string;
  weatherEmoji: string;
  tempC: number;
  cityJp: string;
  cityEn: string;
  englishLine: string;
  japaneseHint: string;
  todayWord: { en: string; jp: string; example: string; exampleJp: string };
  streak: number;
};

export const mockMorningGreeting: MorningGreeting = {
  weather: "Sunny with a soft breeze",
  weatherEmoji: "☀️",
  tempC: 21,
  cityJp: "東京",
  cityEn: "Tokyo",
  englishLine: "Good morning, Hiroki! Did you sleep well?",
  japaneseHint:
    "「Did you sleep well?」は「よく眠れた?」というカジュアルな朝の挨拶だよ。",
  todayWord: {
    en: "cozy",
    jp: "居心地が良い",
    example: "This café feels really cozy on rainy mornings.",
    exampleJp: "このカフェは雨の朝、とても居心地がいいね。",
  },
  streak: 12,
};

export type ConversationFeedback = {
  score: number;
  level: string;
  highlights: string[];
  improvements: { issue: string; suggestion: string; jp: string }[];
  vocabUsed: string[];
  jpSummary: string;
};

export const mockConversationFeedback: ConversationFeedback = {
  score: 86,
  level: "B1 — Intermediate",
  highlights: [
    "Natural use of 'I usually ...' to describe routines",
    "Asked a clarifying question politely",
    "Maintained the topic for 4 turns without losing flow",
  ],
  improvements: [
    {
      issue: "「I went to there」",
      suggestion: "Drop the preposition: 'I went there'",
      jp: "thereの前にtoは不要だよ。go thereで「そこに行く」になるよ。",
    },
    {
      issue: "Hesitation around past tense verbs",
      suggestion:
        "Try drilling: eat→ate, go→went, see→saw, take→took, buy→bought",
      jp: "不規則動詞の過去形を声に出して練習するのがおすすめ。",
    },
  ],
  vocabUsed: ["weekend", "actually", "delicious", "by the way"],
  jpSummary:
    "とても自然な会話だったよ!過去形の不規則動詞だけ少し練習すれば、もう一段上の表現ができるね。",
};

export type CourseDay = {
  day: number;
  theme: string;
  themeJp: string;
  focus: string;
  focusJp: string;
  durationMin: number;
  activities: string[];
  emoji: string;
};

export const mockCourse: CourseDay[] = [
  {
    day: 1,
    theme: "Morning Small Talk",
    themeJp: "朝のスモールトーク",
    focus: "Greetings & weather",
    focusJp: "挨拶と天気の話",
    durationMin: 8,
    activities: [
      "Listen & repeat 6 greetings",
      "Roleplay: meeting a coworker in the elevator",
      "Vocab drill: 5 weather words",
    ],
    emoji: "🌤️",
  },
  {
    day: 2,
    theme: "Ordering at a Café",
    themeJp: "カフェで注文する",
    focus: "Polite requests",
    focusJp: "丁寧なお願いの仕方",
    durationMin: 10,
    activities: [
      "Shadowing barista dialogue",
      "Practice 'Could I have...?' patterns",
      "Roleplay with the cat barista",
    ],
    emoji: "☕",
  },
  {
    day: 3,
    theme: "Weekend Plans",
    themeJp: "週末の予定",
    focus: "Future tense — going to / will",
    focusJp: "未来形 going to / will の使い分け",
    durationMin: 9,
    activities: [
      "Mini grammar: going to vs will",
      "Free talk: 3 minutes about your plans",
      "Feedback session",
    ],
    emoji: "🗓️",
  },
  {
    day: 4,
    theme: "Asking for Directions",
    themeJp: "道を尋ねる",
    focus: "Prepositions of place",
    focusJp: "場所の前置詞",
    durationMin: 8,
    activities: [
      "Map practice with Nya-sensei",
      "Listen & sketch the route",
      "Roleplay: lost tourist",
    ],
    emoji: "🗺️",
  },
  {
    day: 5,
    theme: "At a Restaurant",
    themeJp: "レストランで",
    focus: "Food vocabulary & opinions",
    focusJp: "食べ物の語彙と感想",
    durationMin: 11,
    activities: [
      "12 food adjectives drill",
      "Roleplay: ordering + asking allergens",
      "Describe your favorite dish in 60s",
    ],
    emoji: "🍝",
  },
  {
    day: 6,
    theme: "Work Meetings",
    themeJp: "ビジネスミーティング",
    focus: "Agreeing & disagreeing politely",
    focusJp: "丁寧な賛成・反対表現",
    durationMin: 12,
    activities: [
      "Phrase bank: 10 polite disagreements",
      "Mock standup with the cat",
      "Self‑review with feedback card",
    ],
    emoji: "💼",
  },
  {
    day: 7,
    theme: "Storytelling Night",
    themeJp: "ストーリーテリングの夜",
    focus: "Past tense + linking words",
    focusJp: "過去形とつなぎ言葉",
    durationMin: 14,
    activities: [
      "Tell a 90s story about your week",
      "Cat gives a star rating",
      "Unlock next week 🎉",
    ],
    emoji: "✨",
  },
];

export type SituationFeedback = {
  score: number;
  corrections: { original: string; corrected: string; note: string }[];
  betterAnswer: string;
  jpExplanation: string;
};

export const mockSituationFeedback: SituationFeedback = {
  score: 78,
  corrections: [
    {
      original: "A man is drinking the coffee in a cafe.",
      corrected: "A man is drinking coffee at a café.",
      note: "Drop 'the' for general drinks. Use 'at' for locations.",
    },
    {
      original: "He look relaxed.",
      corrected: "He looks relaxed.",
      note: "Third person singular needs -s.",
    },
  ],
  betterAnswer:
    "A man in a cozy café is sipping coffee by the window while soft afternoon light pours in. He looks calm and content, maybe daydreaming.",
  jpExplanation:
    "「the」をつけるかどうかは、特定のものを指すか一般的なものを言いたいかで決まるよ。カフェなどの場所には『at』を使うと自然だよ。",
};
