// hooks/store/useWorkout.ts
import { v4 as uuid } from "uuid";
import { store } from "@/store/schema";
import { useRow, useRowIds, useTable } from "tinybase/ui-react";

type WorkoutSetEntry = {
  exerciseId: string;
  reps: number;
  weight: number;
  duration: number;
  order: number;
};

export const useStartWorkout = () => {
  return (scheduleId: string) => {
    const workoutId = uuid();
    const scheduleName =
      (store.getCell("schedules", scheduleId, "name") as string | undefined) ??
      "";
    const scheduleDay =
      (store.getCell("schedules", scheduleId, "day") as string | undefined) ??
      "";
    store.setRow("workouts", workoutId, {
      scheduleId,
      scheduleName,
      scheduleDay,
      startedAt: Date.now(),
      finishedAt: 0,
      durationSeconds: 0,
    });
    return workoutId;
  };
};

export const useFinishWorkout = () => {
  return (
    workoutId: string,
    durationSeconds: number,
    sets: WorkoutSetEntry[],
  ) => {
    const workout = store.getRow("workouts", workoutId);
    if (!workout.scheduleId || Number(workout.finishedAt) > 0) return false;
    const scheduleId = String(workout.scheduleId);
    const scheduleName =
      (store.getCell("workouts", workoutId, "scheduleName") as
        | string
        | undefined) ||
      (store.getCell("schedules", scheduleId, "name") as string | undefined) ||
      "";
    const scheduleDay =
      (store.getCell("workouts", workoutId, "scheduleDay") as
        | string
        | undefined) ||
      (store.getCell("schedules", scheduleId, "day") as string | undefined) ||
      "";

    store.transaction(() => {
      store.setPartialRow("workouts", workoutId, {
        finishedAt: Date.now(),
        durationSeconds,
        scheduleName,
        scheduleDay,
      });
      for (const set of sets) {
        const exerciseName =
          (store.getCell("exercises", set.exerciseId, "name") as
            | string
            | undefined) ?? "";
        const exerciseType =
          (store.getCell("exercises", set.exerciseId, "type") as
            | string
            | undefined) ?? "weighted";
        store.setRow("workoutSets", uuid(), {
          workoutId,
          exerciseId: set.exerciseId,
          exerciseName,
          exerciseType,
          reps: set.reps,
          weight: set.weight,
          duration: set.duration,
          order: set.order,
        });
      }
      if (
        store.getCell("activeSessions", scheduleId, "workoutId") === workoutId
      ) {
        store.delRow("activeSessions", scheduleId);
      }
    });
    return true;
  };
};

export const useWorkoutHistory = () => {
  const workouts = useTable("workouts", store);
  const workoutSetIds = useRowIds("workoutSets", store);

  return Object.keys(workouts)
    .filter((id) => Number(workouts[id].finishedAt) > 0)
    .map((id) => {
      const scheduleId = store.getCell("workouts", id, "scheduleId") as string;
      const scheduleName =
        (store.getCell("workouts", id, "scheduleName") as string) ||
        (store.getCell("schedules", scheduleId, "name") as string) ||
        "Workout";

      const sets = workoutSetIds.filter(
        (setId) => store.getCell("workoutSets", setId, "workoutId") === id,
      );

      const totalReps = sets.reduce(
        (sum, setId) =>
          sum + ((store.getCell("workoutSets", setId, "reps") as number) || 0),
        0,
      );

      const totalVolume = sets.reduce(
        (sum, setId) =>
          sum +
          ((store.getCell("workoutSets", setId, "reps") as number) || 0) *
            ((store.getCell("workoutSets", setId, "weight") as number) || 0),
        0,
      );

      const totalDuration = sets.reduce(
        (sum, setId) =>
          sum + (Number(store.getCell("workoutSets", setId, "duration")) || 0),
        0,
      );

      const exercisesDone = [
        ...new Set(
          sets.map(
            (setId) =>
              store.getCell("workoutSets", setId, "exerciseId") as string,
          ),
        ),
      ].map((exerciseId) => {
        const sampleSetId = sets.find(
          (setId) =>
            store.getCell("workoutSets", setId, "exerciseId") === exerciseId,
        );
        return {
          id: exerciseId,
          name:
            (store.getCell("exercises", exerciseId, "name") as string) ||
            (sampleSetId
              ? (store.getCell(
                  "workoutSets",
                  sampleSetId,
                  "exerciseName",
                ) as string)
              : "") ||
            "Removed exercise",
          type:
            (store.getCell("exercises", exerciseId, "type") as string) ||
            (sampleSetId
              ? (store.getCell(
                  "workoutSets",
                  sampleSetId,
                  "exerciseType",
                ) as string)
              : "") ||
            "weighted",
        };
      });

      return {
        id,
        scheduleId,
        scheduleName,
        startedAt: store.getCell("workouts", id, "startedAt") as number,
        finishedAt: store.getCell("workouts", id, "finishedAt") as number,
        durationSeconds: store.getCell(
          "workouts",
          id,
          "durationSeconds",
        ) as number,
        totalReps,
        totalVolume,
        totalDuration,
        numberOfSets: sets.length,
        exercisesDone,
      };
    })
    .sort((a, b) => b.startedAt - a.startedAt);
};

export const useWorkoutById = (workoutId: string) => {
  const workout = useRow("workouts", workoutId, store);
  const workoutSetIds = useRowIds("workoutSets", store);

  if (!workout.startedAt) return null; // not found

  const scheduleId = workout.scheduleId as string;

  const setIds = workoutSetIds.filter(
    (setId) => store.getCell("workoutSets", setId, "workoutId") === workoutId,
  );

  // group this workout's sets by exercise
  const byExercise = new Map<
    string,
    {
      id: string;
      order: number;
      reps: number;
      weight: number;
      duration: number;
      exerciseName: string;
      exerciseType: string;
    }[]
  >();

  setIds.forEach((setId) => {
    const exerciseId = store.getCell(
      "workoutSets",
      setId,
      "exerciseId",
    ) as string;

    const list = byExercise.get(exerciseId) ?? [];
    list.push({
      id: setId,
      order: (store.getCell("workoutSets", setId, "order") as number) ?? 0,
      reps: (store.getCell("workoutSets", setId, "reps") as number) ?? 0,
      weight: (store.getCell("workoutSets", setId, "weight") as number) ?? 0,
      duration:
        (store.getCell("workoutSets", setId, "duration") as number) ?? 0,
      exerciseName:
        (store.getCell("workoutSets", setId, "exerciseName") as string) ?? "",
      exerciseType:
        (store.getCell("workoutSets", setId, "exerciseType") as string) ?? "",
    });
    byExercise.set(exerciseId, list);
  });

  const exercises = [...byExercise.entries()]
    .map(([exerciseId, rawSets]) => {
      const sets = rawSets
        .sort((a, b) => a.order - b.order)
        .map((set, i) => ({ ...set, setNumber: i + 1 }));

      const totalReps = sets.reduce((s, set) => s + set.reps, 0);
      const totalVolume = sets.reduce((s, set) => s + set.reps * set.weight, 0);
      const totalDuration = sets.reduce((s, set) => s + set.duration, 0);

      const bestSet = sets.reduce<{ weight: number; reps: number } | null>(
        (best, set) =>
          !best || set.weight > best.weight
            ? { weight: set.weight, reps: set.reps }
            : best,
        null,
      );
      const snapshotName = rawSets.find((set) => set.exerciseName)?.exerciseName;
      const snapshotType = rawSets.find((set) => set.exerciseType)?.exerciseType;

      return {
        id: exerciseId,
        name:
          (store.getCell("exercises", exerciseId, "name") as string) ||
          snapshotName ||
          "Removed exercise",
        type:
          (store.getCell("exercises", exerciseId, "type") as string) ||
          snapshotType ||
          "weighted",
        order: (store.getCell("exercises", exerciseId, "order") as number) ?? 0,
        sets,
        setCount: sets.length,
        totalReps,
        totalVolume,
        totalDuration,
        bestSet,
      };
    })
    .sort((a, b) => a.order - b.order);

  return {
    id: workoutId,
    scheduleId,
    scheduleName:
      (workout.scheduleName as string) ||
      (store.getCell("schedules", scheduleId, "name") as string) ||
      "Workout",
    scheduleDay:
      (workout.scheduleDay as string) ||
      (store.getCell("schedules", scheduleId, "day") as string) ||
      "",
    startedAt: workout.startedAt as number,
    finishedAt: workout.finishedAt as number,
    durationSeconds: workout.durationSeconds as number,
    exerciseCount: exercises.length,
    numberOfSets: setIds.length,
    totalReps: exercises.reduce((s, e) => s + e.totalReps, 0),
    totalVolume: exercises.reduce((s, e) => s + e.totalVolume, 0),
    totalDuration: exercises.reduce((s, e) => s + e.totalDuration, 0),
    exercises,
  };
};

export const useDeleteWorkout = () => {
  return (workoutId: string) => {
    store.transaction(() => {
      // 1. all sets belonging to this workout
      store.getRowIds("workoutSets").forEach((setId) => {
        if (store.getCell("workoutSets", setId, "workoutId") === workoutId) {
          store.delRow("workoutSets", setId);
        }
      });

      // 2. any active/paused session pointing at it (keyed by scheduleId,
      //    but references workoutId — would otherwise resume a dead workout)
      store.getRowIds("activeSessions").forEach((sessionId) => {
        if (
          store.getCell("activeSessions", sessionId, "workoutId") === workoutId
        ) {
          store.delRow("activeSessions", sessionId);
        }
      });

      // 3. the workout row itself
      store.delRow("workouts", workoutId);
    });
  };
};
