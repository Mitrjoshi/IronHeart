import {
  getStreaks,
  getWorkoutCalendar,
  localDay,
  type Schedule,
  type Workout,
} from "./calendar.ts";
import { gameConfig, type AchievementDefinition } from "./config.ts";

type ExerciseType = "weighted" | "bodyweight" | "duration";
type Exercise = { name: string; type: ExerciseType };
type SetValues = { exerciseId: string; reps: number; weight: number };
type WorkoutSet = SetValues & { workoutId: string };
type Records = {
  schedules: readonly Schedule[];
  workouts: readonly Workout[];
  sets: readonly WorkoutSet[];
  exercises: ReadonlyMap<string, Exercise>;
};

type PersonalRecord = {
  exerciseId: string;
  name: string;
  label: string;
  value: number;
  unit: "kg" | "reps";
  bonusEligible: boolean;
};

type Metrics = {
  weight: number;
  estimatedMax: number;
  reps: number;
};

type SessionMetrics = Metrics & { credited: Metrics };
const noMetrics: Metrics = { weight: 0, estimatedMax: 0, reps: 0 };

function combine(a: Metrics, b: Metrics): Metrics {
  return {
    weight: Math.max(a.weight, b.weight),
    estimatedMax: Math.max(a.estimatedMax, b.estimatedMax),
    reps: Math.max(a.reps, b.reps),
  };
}

const positive = (n: number) => Number.isFinite(n) && n > 0;
const hasLoggedReps = (
  set: Pick<SetValues, "reps" | "weight">,
  type?: ExerciseType,
) =>
  type !== "duration" &&
  positive(set.reps) &&
  (type === "bodyweight" || (Number.isFinite(set.weight) && set.weight >= 0));

export function isSetFilled(
  set: { reps: number; weight: number; duration: number },
  type: ExerciseType,
) {
  return type === "duration"
    ? positive(set.duration)
    : hasLoggedReps(set, type);
}

function measureSets(
  sets: readonly SetValues[],
  exercises: Records["exercises"],
) {
  let count = 0;
  let volume = 0;
  const best = new Map<string, SessionMetrics>();

  for (const set of sets) {
    const type = exercises.get(set.exerciseId)?.type;
    if (!hasLoggedReps(set, type)) continue;
    const work = type === "bodyweight" ? 0 : set.weight * set.reps;
    const credit =
      count < gameConfig.xp.maxSets &&
      set.reps <= gameConfig.personalRecords.maxRepsForBodyweightBonus &&
      work <= gameConfig.volume.maxKgPerSession;
    if (credit) {
      count++;
      volume += Math.min(work, gameConfig.volume.maxKgPerSet);
    }
    if (!type) continue;

    const previous = best.get(set.exerciseId);
    const weight = type === "weighted" ? set.weight : 0;
    const estimate =
      set.reps <= gameConfig.personalRecords.maxRepsForEstimatedMax
        ? weight * (1 + set.reps / 30)
        : 0;
    const measured = { weight, estimatedMax: estimate, reps: set.reps };
    best.set(set.exerciseId, {
      ...combine(previous ?? noMetrics, measured),
      credited: combine(
        previous?.credited ?? noMetrics,
        credit ? measured : noMetrics,
      ),
    });
  }

  return {
    count,
    volume: Math.min(volume, gameConfig.volume.maxKgPerSession),
    best,
  };
}

function findRecords(
  current: Map<string, SessionMetrics>,
  earlier: Map<string, Metrics>,
  exercises: Records["exercises"],
) {
  const records: PersonalRecord[] = [];
  for (const [exerciseId, best] of current) {
    const previous = earlier.get(exerciseId);
    const exercise = exercises.get(exerciseId);
    if (!previous || !exercise) continue; // First valid entry sets a baseline.

    if (exercise.type === "bodyweight" && best.reps > previous.reps) {
      records.push({
        exerciseId,
        name: exercise.name,
        label: "New rep best",
        value: best.reps,
        unit: "reps",
        bonusEligible: best.credited.reps === best.reps,
      });
    } else if (exercise.type === "weighted" && best.weight > previous.weight) {
      records.push({
        exerciseId,
        name: exercise.name,
        label: "New top weight",
        value: best.weight,
        unit: "kg",
        bonusEligible: best.credited.weight === best.weight,
      });
    } else if (
      exercise.type === "weighted" &&
      previous.estimatedMax > 0 &&
      best.estimatedMax >
        previous.estimatedMax +
          gameConfig.personalRecords.estimatedMaxToleranceKg
    ) {
      records.push({
        exerciseId,
        name: exercise.name,
        label: "New estimated 1RM",
        value: best.estimatedMax,
        unit: "kg",
        bonusEligible: best.credited.estimatedMax === best.estimatedMax,
      });
    }
  }
  return records;
}

export function getLevel(totalXp: number) {
  const { perLevel } = gameConfig.xp;
  const level = 1 + Math.floor(totalXp / perLevel);
  return {
    totalXp,
    level,
    rank: gameConfig.ranks.findLast((rank) => rank.level <= level)!.title,
    xpInLevel: totalXp % perLevel,
    xpPerLevel: perLevel,
  };
}

function sessionXp(eligible: boolean, sets: number, records: PersonalRecord[]) {
  const { xp } = gameConfig;
  const base = eligible ? xp.session : 0;
  const setXp = eligible ? Math.min(sets, xp.maxSets) * xp.set : 0;
  const bonus =
    eligible && records.some((record) => record.bonusEligible)
      ? xp.personalRecord
      : 0;
  return { base, sets: setXp, bonus, total: base + setXp + bonus };
}

type AchievementTotals = Record<AchievementDefinition["metric"], number>;

export function getAchievements(totals: AchievementTotals) {
  return gameConfig.achievements.map((definition) => ({
    ...definition,
    progress: Math.min(totals[definition.metric], definition.target),
    unlocked: totals[definition.metric] >= definition.target,
  }));
}

export function deriveGameProgress(data: Records, asOf: number) {
  const calendar = getWorkoutCalendar(data.schedules, data.workouts, asOf);
  const streak = getStreaks(calendar);
  const totals: AchievementTotals = {
    sessions: 0,
    volume: 0,
    streak: 0,
    records: 0,
  };
  const setsByWorkout = new Map<string, WorkoutSet[]>();
  const personalBests = new Map<string, Metrics>();
  const unlocked = new Set<string>();
  let totalXp = 0;

  for (const set of data.sets) {
    const sets = setsByWorkout.get(set.workoutId) ?? [];
    sets.push(set);
    setsByWorkout.set(set.workoutId, sets);
  }

  const sessions = new Map(
    calendar.completed.map((workout) => {
      const date = localDay(workout.finishedAt);
      const onPlan = calendar
        .schedulesOn(date)
        .some((plan) => plan.id === workout.scheduleId);
      const eligible = calendar.creditedByDay.get(date)?.id === workout.id;
      const measured = measureSets(
        setsByWorkout.get(workout.id) ?? [],
        data.exercises,
      );
      const records = findRecords(measured.best, personalBests, data.exercises);
      const xp = sessionXp(eligible, measured.count, records);
      const streakUpdate = streak.byWorkout.get(workout.id)!;
      const newAchievements: AchievementDefinition[] = [];

      // Extra sessions can establish training baselines but never earn rewards.
      for (const [id, best] of measured.best) {
        personalBests.set(
          id,
          combine(personalBests.get(id) ?? noMetrics, best),
        );
      }
      if (eligible) {
        totalXp += xp.total;
        totals.sessions++;
        totals.streak = streakUpdate.longest;
        totals.volume += measured.volume;
        totals.records += records.filter(
          (record) => record.bonusEligible,
        ).length;
        for (const achievement of gameConfig.achievements) {
          if (
            totals[achievement.metric] >= achievement.target &&
            !unlocked.has(achievement.id)
          ) {
            unlocked.add(achievement.id);
            newAchievements.push(achievement);
          }
        }
      }

      return [
        workout.id,
        {
          eligible,
          onPlan,
          xp,
          records,
          streak: streakUpdate,
          newAchievements,
        },
      ] as const;
    }),
  );

  const bests = [...personalBests]
    .flatMap(([exerciseId, best]) => {
      const exercise = data.exercises.get(exerciseId);
      if (!exercise) return [];
      const metrics =
        exercise.type === "bodyweight"
          ? [{ label: "Most reps in a set", value: best.reps, unit: "reps" }]
          : [
              { label: "Top weight", value: best.weight, unit: "kg" },
              { label: "Estimated 1RM", value: best.estimatedMax, unit: "kg" },
            ];
      return metrics
        .filter(({ value }) => value > 0)
        .map((metric) => ({ exerciseId, name: exercise.name, ...metric }));
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    calendar,
    streak: { current: streak.current, longest: streak.longest },
    level: getLevel(totalXp),
    achievements: getAchievements(totals),
    bests,
    sessions,
    previewSession(scheduleId: string, sets: readonly SetValues[]) {
      const onPlan = calendar
        .schedulesOn(calendar.today)
        .some((s) => s.id === scheduleId);
      const eligible = onPlan && !calendar.todayWorkout;
      const measured = measureSets(sets, data.exercises);
      const records = findRecords(measured.best, personalBests, data.exercises);
      return {
        eligible,
        onPlan,
        xp: sessionXp(eligible, measured.count, records),
      };
    },
  };
}
