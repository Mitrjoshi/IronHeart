// @/hooks/store/workoutSummary.ts
// Reads finished-workout data from the store and shapes it for the summary
// screen. Rows are normalized to typed objects immediately, so the rest of the
// hook works on plain numbers/strings rather than TinyBase Cell unions.

import { store } from "@/store/schema";
import { useMemo } from "react";
import { useTable } from "tinybase/ui-react";

export type ExType = "weighted" | "bodyweight" | "duration";

export interface ExSummary {
  id: string;
  name: string;
  type: ExType;
  order: number;
  sets: { weight: number; reps: number; duration: number }[];
  setsDone: number;
  volume: number; // weighted only
  totalReps: number; // weighted + bodyweight
  totalDuration: number; // duration only
  topWeight: number;
  topReps: number;
  bestDuration: number;
  prevTop: number | null; // type-appropriate top metric from the previous session
  isBaseline: boolean;
  hasTarget: boolean;
  hitTarget: boolean;
  suggestNext: number | null; // weighted only
}

export interface WorkoutSummary {
  workoutId: string;
  finishedAt: number;
  totalVolume: number;
  totalSets: number;
  totalReps: number;
  duration: number;
  exerciseCount: number;
  volumeDelta: number | null;
  volumePct: number | null;
  targetsHit: number;
  targetsTotal: number;
  exercises: ExSummary[];
  isFirst: boolean;
  unit: string;
}

/* ---------- coercion ---------- */
const num = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);
const str = (v: unknown) => (v == null ? "" : String(v));

const EX_TYPES: ExType[] = ["weighted", "bodyweight", "duration"];
const asExType = (v: unknown): ExType =>
  (EX_TYPES as string[]).includes(str(v)) ? (str(v) as ExType) : "weighted";

/* ---------- normalized row shapes ---------- */
interface WRow {
  id: string;
  scheduleId: string;
  startedAt: number;
  finishedAt: number;
  durationSeconds: number;
}
interface SRow {
  id: string;
  workoutId: string;
  exerciseId: string;
  exerciseName: string;
  exerciseType: ExType;
  reps: number;
  weight: number;
  duration: number;
  order: number;
}
interface ERow {
  name: string;
  type: ExType;
  order: number;
  targetSets: number;
  repMin: number;
  repMax: number;
  increment: number;
}

export function useWorkoutSummary(
  scheduleId: string,
  workoutId?: string,
): WorkoutSummary | null {
  const workoutsTable = useTable("workouts", store);
  const workoutSetsTable = useTable("workoutSets", store);
  const exercisesTable = useTable("exercises", store);
  const settingsTable = useTable("settings", store);

  return useMemo(() => {
    const unit = str(Object.values(settingsTable)[0]?.weightUnit) || "kg";

    const allWorkouts: WRow[] = Object.entries(workoutsTable).map(
      ([id, w]) => ({
        id,
        scheduleId: str(w.scheduleId),
        startedAt: num(w.startedAt),
        finishedAt: num(w.finishedAt),
        durationSeconds: num(w.durationSeconds),
      }),
    );

    const allSets: SRow[] = Object.entries(workoutSetsTable).map(([id, s]) => ({
      id,
      workoutId: str(s.workoutId),
      exerciseId: str(s.exerciseId),
      exerciseName: str(s.exerciseName),
      exerciseType: asExType(s.exerciseType),
      reps: num(s.reps),
      weight: num(s.weight),
      duration: num(s.duration),
      order: num(s.order),
    }));

    const exerciseById = (exId: string, fallback?: { name?: string; type?: ExType }): ERow => {
      const e = exercisesTable[exId];
      return {
        name: str(e?.name) || fallback?.name || "Exercise",
        type: e?.type ? asExType(e.type) : (fallback?.type ?? "weighted"),
        order: num(e?.order),
        targetSets: num(e?.targetSets),
        repMin: num(e?.targetRepsMin),
        repMax: num(e?.targetRepsMax),
        increment: num(e?.incrementKg) || 2.5,
      };
    };

    const mine = allWorkouts
      .filter((w) => w.scheduleId === scheduleId && w.finishedAt > 0)
      .sort((a, b) => b.finishedAt - a.finishedAt || b.id.localeCompare(a.id));

    const index = workoutId ? mine.findIndex((w) => w.id === workoutId) : 0;
    const current = mine[index];
    if (!current) return null;
    const previous = mine[index + 1];
    const curFinish = current.finishedAt;

    const curSets = allSets.filter((s) => s.workoutId === current.id);

    // Check whether each exercise had any sets before this session.
    const earlier = new Set(
      allWorkouts
        .filter(
          (w) =>
            w.finishedAt > 0 &&
            (w.finishedAt < curFinish ||
              (w.finishedAt === curFinish &&
                w.id.localeCompare(current.id) < 0)),
        )
        .map((w) => w.id),
    );
    const priorExercises = new Set(
      allSets.filter((s) => earlier.has(s.workoutId)).map((s) => s.exerciseId),
    );

    // previous-session top metric per exercise (for the "vs last" line)
    const prevTopW: Record<string, number> = {};
    const prevTopR: Record<string, number> = {};
    const prevTopD: Record<string, number> = {};
    if (previous) {
      for (const s of allSets) {
        if (s.workoutId !== previous.id) continue;
        prevTopW[s.exerciseId] = Math.max(
          prevTopW[s.exerciseId] ?? 0,
          s.weight,
        );
        prevTopR[s.exerciseId] = Math.max(prevTopR[s.exerciseId] ?? 0, s.reps);
        prevTopD[s.exerciseId] = Math.max(
          prevTopD[s.exerciseId] ?? 0,
          s.duration,
        );
      }
    }

    const grouped: Record<string, SRow[]> = {};
    for (const s of curSets) (grouped[s.exerciseId] ??= []).push(s);

    const exSummaries: ExSummary[] = Object.entries(grouped).map(
      ([exId, raw]) => {
        const snapshot = raw.find((set) => set.exerciseName || set.exerciseType);
        const ex = exerciseById(exId, {
          name: snapshot?.exerciseName,
          type: snapshot?.exerciseType,
        });
        const type = ex.type;
        const sets = raw
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((s) => ({
            weight: s.weight,
            reps: s.reps,
            duration: s.duration,
          }));

        const volume = sets.reduce((a, s) => a + s.weight * s.reps, 0);
        const totalReps = sets.reduce((a, s) => a + s.reps, 0);
        const totalDuration = sets.reduce((a, s) => a + s.duration, 0);
        const topWeight = sets.reduce((m, s) => Math.max(m, s.weight), 0);
        const topReps = sets.reduce((m, s) => Math.max(m, s.reps), 0);
        const bestDuration = sets.reduce((m, s) => Math.max(m, s.duration), 0);
        const isBaseline = !priorExercises.has(exId);
        const prevByType = {
          weighted: prevTopW,
          bodyweight: prevTopR,
          duration: prevTopD,
        };
        const prevTop = prevByType[type][exId] ?? null;

        const { targetSets, repMin, repMax, increment } = ex;
        const hasTarget =
          (targetSets > 0 || repMin > 0 || repMax > 0) &&
          (type !== "duration" || sets.some((set) => set.duration > 0));
        const enoughSets = targetSets === 0 || sets.length >= targetSets;
        const repsOk =
          repMin === 0 ||
          sets.every(
            (s) => (type === "duration" ? s.duration : s.reps) >= repMin,
          );
        const hitTarget = hasTarget && enoughSets && repsOk;

        const clearedTop =
          type === "weighted" &&
          repMax > 0 &&
          enoughSets &&
          sets.length > 0 &&
          sets.every((s) => s.reps >= repMax);
        const suggestNext = clearedTop ? topWeight + increment : null;

        return {
          id: exId,
          name: ex.name,
          type,
          order: ex.order,
          sets,
          setsDone: sets.length,
          volume,
          totalReps,
          totalDuration,
          topWeight,
          topReps,
          bestDuration,
          prevTop,
          isBaseline,
          hasTarget,
          hitTarget,
          suggestNext,
        };
      },
    );

    exSummaries.sort((a, b) => a.order - b.order);

    const totalVolume = exSummaries.reduce((a, e) => a + e.volume, 0);
    const totalReps = exSummaries.reduce((a, e) => a + e.totalReps, 0);
    const duration =
      current.durationSeconds ||
      (current.finishedAt && current.startedAt
        ? (current.finishedAt - current.startedAt) / 1000
        : 0);

    let prevVolume: number | null = null;
    if (previous) {
      prevVolume = allSets
        .filter((s) => s.workoutId === previous.id)
        .reduce((a, s) => a + s.weight * s.reps, 0);
    }
    const volumeDelta = prevVolume == null ? null : totalVolume - prevVolume;
    const volumePct =
      prevVolume && volumeDelta != null
        ? (volumeDelta / prevVolume) * 100
        : null;

    const withTargets = exSummaries.filter((e) => e.hasTarget);

    return {
      workoutId: current.id,
      finishedAt: curFinish,
      totalVolume,
      totalSets: curSets.length,
      totalReps,
      duration,
      exerciseCount: exSummaries.length,
      volumeDelta,
      volumePct,
      targetsHit: withTargets.filter((e) => e.hitTarget).length,
      targetsTotal: withTargets.length,
      exercises: exSummaries,
      isFirst: !previous,
      unit,
    };
  }, [
    workoutsTable,
    workoutSetsTable,
    exercisesTable,
    settingsTable,
    scheduleId,
    workoutId,
  ]);
}
