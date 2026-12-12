import assert from "node:assert/strict";
import test from "node:test";
import { DAYS } from "../../lib/weekdays.ts";
import { getWorkoutCalendar, localDay, shiftDay } from "./calendar.ts";
import { gameConfig } from "./config.ts";
import { deriveGameProgress, getLevel, isSetFilled } from "./progress.ts";

process.env.TZ = "America/Los_Angeles";

const at = (time) => new Date(time).getTime();
const monday = at("2026-03-02T12:00:00");
const wednesday = at("2026-03-04T12:00:00");
const friday = at("2026-03-06T12:00:00");
const saturday = at("2026-03-07T12:00:00");
const plan = (day, id = day) => ({
  id,
  day,
  name: id,
  createdAt: at("2026-02-01T12:00:00"),
});
const workout = (id, scheduleId, finishedAt) => ({
  id,
  scheduleId,
  finishedAt,
});
const set = (workoutId, exerciseId, reps, weight = 0) => ({
  workoutId,
  exerciseId,
  reps,
  weight,
});
const exercises = new Map([
  ["lift", { name: "Bench press", type: "weighted" }],
  ["pull", { name: "Pull-up", type: "bodyweight" }],
  ["hold", { name: "Plank", type: "duration" }],
]);
const derive = (data, now = saturday) =>
  deriveGameProgress(
    { schedules: [], workouts: [], exercises, sets: [], ...data },
    now,
  );

test("empty data starts at level one with a rest calendar and locked badges", () => {
  const game = derive({});
  assert.deepEqual(game.streak, { current: 0, longest: 0 });
  assert.deepEqual(game.calendar.weekly, { completed: 0, scheduled: 0 });
  assert.equal(game.calendar.activity.length, 12 * 7);
  assert.equal(game.calendar.quest, undefined);
  assert.equal(game.level.totalXp, 0);
  assert.equal(game.level.level, 1);
  assert.equal(game.level.rank, gameConfig.ranks[0].title);
  assert.ok(
    game.achievements.every(
      ({ progress, unlocked }) => progress === 0 && !unlocked,
    ),
  );
});

test("rest days preserve the streak and a gap only breaks it after the scheduled day ends", () => {
  const data = {
    schedules: [plan("monday"), plan("wednesday"), plan("friday")],
    workouts: [
      workout("first", "monday", monday),
      workout("extra", "monday", at("2026-03-03T12:00:00")),
      workout("second", "wednesday", wednesday),
    ],
  };
  const pending = derive(data, at("2026-03-06T23:59:59"));
  assert.deepEqual(pending.streak, { current: 2, longest: 2 });
  assert.deepEqual(pending.calendar.weekly, { completed: 2, scheduled: 3 });
  assert.equal(pending.calendar.quest.id, "friday");
  assert.equal(pending.calendar.week[5].status, "ready");
  assert.equal(pending.calendar.week[2].status, "extra");

  const missed = derive(data, at("2026-03-07T00:00:00"));
  assert.deepEqual(missed.streak, { current: 0, longest: 2 });
  assert.equal(missed.calendar.week[5].status, "missed");

  const next = at("2026-03-09T12:00:00");
  const restarted = derive(
    {
      ...data,
      workouts: [...data.workouts, workout("third", "monday", next)],
    },
    next,
  );
  assert.deepEqual(restarted.streak, { current: 1, longest: 2 });
  assert.deepEqual(restarted.sessions.get("third").streak, {
    before: 0,
    after: 1,
    longest: 2,
  });
});

test("a rotation has one slot per weekday and a workout for a different plan does not clear it", () => {
  const schedules = [plan("monday", "a"), plan("monday", "b"), plan("friday")];
  const workouts = [workout("wrong", "friday", monday)];
  assert.equal(derive({ schedules, workouts }, monday).calendar.quest.id, "a");

  workouts.push(
    workout("first", "a", monday + 1),
    workout("extra", "b", monday + 2),
  );
  const game = derive({ schedules, workouts }, monday + 3);
  assert.deepEqual(game.calendar.weekly, { completed: 1, scheduled: 2 });
  assert.equal(game.calendar.todayWorkout.id, "first");
  assert.equal(game.sessions.get("wrong").xp.total, 0);
  assert.equal(game.sessions.get("extra").xp.total, 0);
  assert.equal(game.previewSession("b", []).xp.total, 0);

  const next = at("2026-03-09T12:00:00");
  assert.equal(
    derive({ schedules, workouts: workouts.slice(0, 2) }, next).calendar.quest
      .id,
    "b",
  );
});

test("a new plan does not create missed days before it was created", () => {
  const game = derive({
    schedules: [plan("monday"), { ...plan("wednesday"), createdAt: friday }],
    workouts: [workout("first", "monday", monday)],
  });
  assert.equal(game.streak.current, 1);
  assert.equal(game.calendar.week[3].status, "rest");
  assert.equal(game.calendar.weekly.scheduled, 1);
});

test("a legacy plan without a creation date starts at its first known matching workout", () => {
  const game = derive({
    schedules: [{ ...plan("monday"), createdAt: undefined }],
    workouts: [workout("first", "monday", monday)],
  });
  assert.equal(game.streak.current, 1);
  assert.equal(
    game.calendar.activity.filter(({ status }) => status === "missed").length,
    0,
  );
});

test("the week and credit roll over at local midnight, including a 23-hour DST day", () => {
  const sundayLate = at("2026-03-09T06:59:59.000Z");
  const mondayStart = at("2026-03-09T07:00:00.000Z");
  assert.equal(localDay(sundayLate), at("2026-03-08T08:00:00.000Z"));
  assert.equal(shiftDay(localDay(sundayLate), 1), mondayStart);
  const schedules = [plan("sunday"), plan("monday")];
  const workouts = [
    workout("local-sunday", "sunday", sundayLate),
    workout("local-monday", "monday", mondayStart),
  ];
  const before = derive({ schedules, workouts }, sundayLate);
  assert.equal(before.calendar.todayWorkout.id, "local-sunday");
  assert.equal(before.sessions.has("local-monday"), false);

  const after = derive({ schedules, workouts }, mondayStart);
  assert.equal(after.calendar.todayWorkout.id, "local-monday");
  assert.deepEqual(after.calendar.weekly, { completed: 2, scheduled: 2 });
  assert.equal(after.streak.current, 2);
  const nextWeek = getWorkoutCalendar(
    schedules,
    workouts,
    at("2026-03-15T07:00:00.000Z"),
  );
  assert.deepEqual(nextWeek.weekly, { completed: 0, scheduled: 2 });
});

test("the activity grid keeps each local date once across the fall DST change", () => {
  const game = derive({}, at("2026-11-03T12:00:00"));
  const localDates = game.calendar.activity.map(({ date }) =>
    new Date(date).toDateString(),
  );
  assert.equal(new Set(localDates).size, 84);
  const fallBack = localDay(at("2026-11-01T12:00:00"));
  assert.equal(shiftDay(fallBack, 1) - fallBack, 25 * 60 * 60 * 1000);
  assert.equal(
    game.calendar.activity.filter(({ date }) => date === fallBack).length,
    1,
  );
});

test("XP rewards a finish, recorded sets and one PR bonus; blank, timed and unfinished sets earn no set XP", () => {
  const { xp } = gameConfig;
  const data = {
    schedules: [plan("monday"), plan("wednesday")],
    workouts: [
      workout("baseline", "monday", monday),
      workout("abandoned", "wednesday", 0),
      workout("off-plan", "monday", at("2026-03-03T12:00:00")),
      workout("improved", "wednesday", wednesday),
    ],
    sets: [
      set("baseline", "lift", 5, 80),
      set("baseline", "pull", 5),
      set("abandoned", "lift", 5, 999),
      set("off-plan", "lift", 5, 90),
      ...Array.from({ length: 20 }, () => set("improved", "lift", 5, 100)),
      set("improved", "pull", 6),
      set("improved", "lift", 0, 500),
      set("improved", "lift", -1, 40),
      set("improved", "lift", 5, -100),
      set("improved", "hold", 0),
    ],
  };
  const draft = derive(data, wednesday - 1);
  const preview = draft.previewSession(
    "wednesday",
    data.sets.filter((s) => s.workoutId === "improved"),
  );
  const game = derive(data, wednesday);
  assert.equal(game.sessions.get("baseline").xp.total, xp.session + 2 * xp.set);
  assert.equal(game.sessions.get("baseline").records.length, 0);
  assert.equal(game.sessions.get("off-plan").xp.total, 0);
  assert.equal(game.sessions.get("off-plan").records.length, 1);
  assert.equal(game.sessions.has("abandoned"), false);
  const improved = game.sessions.get("improved");
  assert.equal(improved.records.length, 2);
  assert.deepEqual(improved.xp, {
    base: xp.session,
    sets: xp.maxSets * xp.set,
    bonus: xp.personalRecord,
    total: xp.session + xp.maxSets * xp.set + xp.personalRecord,
  });
  assert.deepEqual(improved.xp, preview.xp);
  assert.deepEqual(
    improved.newAchievements.map(({ id }) => id),
    ["first-pr"],
  );
  assert.ok(game.achievements.find(({ id }) => id === "first-pr").unlocked);
  assert.equal(
    game.achievements.find(({ id }) => id === "volume-5k").progress,
    gameConfig.volume.maxKgPerSet + gameConfig.volume.maxKgPerSession,
  );
  assert.equal(
    isSetFilled({ reps: 0, weight: 0, duration: 60 }, "duration"),
    true,
  );
  assert.equal(
    isSetFilled({ reps: 0, weight: 100, duration: 0 }, "weighted"),
    false,
  );
});

test("extreme rep counts do not earn the PR bonus or inflate estimated-max rewards", () => {
  const game = derive({
    schedules: [plan("monday"), plan("wednesday")],
    workouts: [
      workout("start", "monday", monday),
      workout("later", "wednesday", wednesday),
    ],
    sets: [
      set("start", "pull", 5),
      set("start", "lift", 5, 60),
      set("later", "pull", 500),
      set("later", "lift", 500, 60),
    ],
  });
  assert.equal(game.sessions.get("later").xp.bonus, 0);
  assert.equal(game.sessions.get("later").xp.sets, 0);
  assert.equal(
    game.achievements.find(({ id }) => id === "volume-5k").progress,
    300,
  );
  assert.equal(
    game.achievements.find(({ id }) => id === "first-pr").unlocked,
    false,
  );
});

test("sets past the credit cap and rest-day bests can be recorded without earning rewards", () => {
  const gamesFor = (extras) =>
    derive(
      {
        schedules: [plan("monday")],
        workouts: [
          workout("base", "monday", monday),
          workout("rest", "monday", wednesday),
          workout("next", "monday", at("2026-03-09T12:00:00")),
        ],
        sets: [
          set("base", "lift", 5, 40),
          set("rest", "lift", 5, 45),
          ...Array.from({ length: gameConfig.xp.maxSets }, () =>
            set("next", "lift", 1, 35),
          ),
          ...extras,
        ],
      },
      at("2026-03-09T15:00:00"),
    );
  const baseline = gamesFor([]);
  const extra = gamesFor([set("next", "lift", 5, 50)]);
  assert.equal(extra.sessions.get("rest").xp.total, 0);
  assert.equal(extra.sessions.get("rest").newAchievements.length, 0);
  assert.equal(extra.sessions.get("next").records[0].value, 50);
  assert.equal(
    extra.bests.find(({ label }) => label === "Top weight").value,
    50,
  );
  assert.equal(extra.level.totalXp, baseline.level.totalXp);
  assert.deepEqual(extra.achievements, baseline.achievements);
  assert.deepEqual(extra.streak, { current: 2, longest: 2 });
});

test("achievement milestones unlock once on the matching session and later gaps keep earned badges", () => {
  const schedules = DAYS.map((day) => plan(day));
  const workouts = Array.from({ length: 100 }, (_, index) => {
    const date = shiftDay(localDay(monday), index);
    return workout(`session-${index + 1}`, DAYS[new Date(date).getDay()], date);
  });
  const sets = workouts.map(({ id }) => set(id, "lift", 5, 100));
  const asOf = shiftDay(localDay(monday), 102);
  const game = derive(
    { schedules, workouts: [...workouts].reverse(), sets },
    asOf,
  );
  for (const [session, id] of [
    [1, "first-workout"],
    [7, "streak-7"],
    [10, "sessions-10"],
    [17, "volume-5k"],
    [30, "streak-30"],
    [50, "sessions-50"],
    [84, "volume-25k"],
    [100, "sessions-100"],
  ]) {
    assert.ok(
      game.sessions
        .get(`session-${session}`)
        .newAchievements.some((badge) => badge.id === id),
    );
    const unlocks = [...game.sessions.values()].flatMap(
      (entry) => entry.newAchievements,
    );
    assert.equal(unlocks.filter((badge) => badge.id === id).length, 1);
  }
  assert.deepEqual(game.streak, { current: 0, longest: 100 });
  assert.ok(game.achievements.find(({ id }) => id === "streak-30").unlocked);
  const volume = game.achievements.find(({ id }) => id === "volume-100k");
  assert.equal(volume.unlocked, false);
  assert.equal(volume.progress, 30_000);
});

test("levels carry unused XP and ranks start at their configured boundaries", () => {
  const { xp, ranks } = gameConfig;
  assert.equal(getLevel(xp.perLevel - 1).level, 1);
  assert.equal(getLevel(xp.perLevel + 9).level, 2);
  assert.equal(getLevel(xp.perLevel + 9).xpInLevel, 9);
  for (const rank of ranks) {
    assert.equal(getLevel((rank.level - 1) * xp.perLevel).rank, rank.title);
  }
});
