export const gameConfig = {
  xp: {
    session: 80,
    set: 5,
    maxSets: 12,
    personalRecord: 25, // One bonus per session.
    perLevel: 400,
  },
  personalRecords: {
    maxRepsForEstimatedMax: 10,
    estimatedMaxToleranceKg: 0.01,
    maxRepsForBodyweightBonus: 30,
  },
  volume: {
    maxKgPerSet: 300,
    maxKgPerSession: 1_500,
  },
  ranks: [
    { level: 1, title: "Recruit" },
    { level: 5, title: "Ironhand" },
    { level: 10, title: "Vanguard" },
    { level: 20, title: "Iron Legend" },
  ],
  activityWeeks: 12,
  achievements: [
    {
      id: "first-workout",
      title: "First Strike",
      metric: "sessions",
      target: 1,
    },
    { id: "streak-7", title: "On a Roll", metric: "streak", target: 7 },
    { id: "streak-30", title: "Unbroken", metric: "streak", target: 30 },
    { id: "sessions-10", title: "Showed Up", metric: "sessions", target: 10 },
    { id: "sessions-50", title: "Iron Habit", metric: "sessions", target: 50 },
    {
      id: "sessions-100",
      title: "Century Club",
      metric: "sessions",
      target: 100,
    },
    {
      id: "volume-5k",
      title: "Five Ton Club",
      metric: "volume",
      target: 5_000,
    },
    {
      id: "volume-25k",
      title: "Heavy Metal",
      metric: "volume",
      target: 25_000,
    },
    {
      id: "volume-100k",
      title: "Iron Works",
      metric: "volume",
      target: 100_000,
    },
    { id: "first-pr", title: "New Ground", metric: "records", target: 1 },
  ],
} as const;

export type AchievementDefinition = (typeof gameConfig.achievements)[number];
