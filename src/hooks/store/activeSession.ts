import { store } from "@/store/schema";
import { useRow, useRowIds } from "tinybase/ui-react";

export type SetEntry = { reps: string; weight: string; duration: string };
export type ExerciseSets = Record<string, SetEntry[]>;

export const useSaveSession = () => {
  return (
    scheduleId: string,
    workoutId: string,
    elapsedTime: number,
    exerciseSets: ExerciseSets,
  ) => {
    const workout = store.getRow("workouts", workoutId);
    if (workout.scheduleId !== scheduleId || Number(workout.finishedAt) > 0)
      return;
    store.setRow("activeSessions", scheduleId, {
      scheduleId,
      workoutId,
      elapsedTime,
      exerciseSets: JSON.stringify(exerciseSets),
      savedAt: Date.now(),
    });
  };
};

export const useLoadSession = (scheduleId: string) => {
  const row = useRow("activeSessions", scheduleId, store);

  const workoutId = row.workoutId as string | undefined;
  const workout = useRow("workouts", workoutId ?? "", store);
  const elapsedTime = row.elapsedTime as number | undefined;
  const exerciseSets = row.exerciseSets as string | undefined;
  const savedAt = row.savedAt as number | undefined;

  if (
    !workoutId ||
    workout.scheduleId !== scheduleId ||
    Number(workout.finishedAt) > 0 ||
    !exerciseSets
  )
    return null;

  try {
    const parsed = JSON.parse(exerciseSets);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return null;
    const sets = Object.fromEntries(
      Object.entries(parsed).flatMap(([id, rows]) =>
        Array.isArray(rows)
          ? [
              [
                id,
                rows
                  .filter((set) => set && typeof set === "object")
                  .map((set) => ({
                    reps: String(set.reps ?? ""),
                    weight: String(set.weight ?? ""),
                    duration: String(set.duration ?? ""),
                  })),
              ],
            ]
          : [],
      ),
    ) as ExerciseSets;
    return {
      workoutId,
      elapsedTime: Math.max(0, elapsedTime || 0),
      exerciseSets: sets,
      savedAt: savedAt ?? 0,
    };
  } catch {
    return null;
  }
};

export const useActiveSessions = () => {
  const ids = useRowIds("activeSessions", store);

  return ids
    .map((id) => {
      const scheduleId = store.getCell(
        "activeSessions",
        id,
        "scheduleId",
      ) as string;
      const scheduleDay = store.getCell(
        "schedules",
        scheduleId,
        "day",
      ) as string;
      const scheduleName = store.getCell(
        "schedules",
        scheduleId,
        "name",
      ) as string;

      return {
        id,
        scheduleId,
        scheduleName,
        scheduleDay,
        workoutId: store.getCell("activeSessions", id, "workoutId") as string,
        elapsedTime: store.getCell(
          "activeSessions",
          id,
          "elapsedTime",
        ) as number,
        savedAt: store.getCell("activeSessions", id, "savedAt") as number,
      };
    })
    .filter(
      ({ workoutId, scheduleId }) =>
        store.getCell("workouts", workoutId, "scheduleId") === scheduleId &&
        !(Number(store.getCell("workouts", workoutId, "finishedAt")) > 0),
    );
};
