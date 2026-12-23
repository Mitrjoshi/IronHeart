import { useEffect, useMemo, useState } from "react";
import { useTable } from "tinybase/ui-react";
import { store } from "@/store/schema";
import { localDay, shiftDay } from "./calendar";
import { deriveGameProgress } from "./progress";

export function useLocalDay() {
  const [day, setDay] = useState(() => localDay(Date.now()));

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    function sync() {
      const now = Date.now();
      const today = localDay(now);
      setDay(today);
      clearTimeout(timeout);
      timeout = setTimeout(sync, shiftDay(today, 1) - now);
    }

    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return day;
}

export function useGamification() {
  const scheduleRows = useTable("schedules", store);
  const workoutRows = useTable("workouts", store);
  const setRows = useTable("workoutSets", store);
  const exerciseRows = useTable("exercises", store);
  const day = useLocalDay();

  return useMemo(() => {
    const schedules = Object.entries(scheduleRows).map(([id, row]) => ({
      id,
      name: String(row.name || "Workout"),
      day: String(row.day ?? "").toLowerCase(),
      createdAt: Number(row.createdAt) || undefined,
    }));
    const workouts = Object.entries(workoutRows).map(([id, row]) => ({
      id,
      scheduleId: String(row.scheduleId ?? ""),
      scheduleName: String(row.scheduleName ?? ""),
      scheduleDay: String(row.scheduleDay ?? "").toLowerCase(),
      finishedAt: Number(row.finishedAt),
    }));
    const sets = Object.values(setRows).map((row) => ({
      workoutId: String(row.workoutId ?? ""),
      exerciseId: String(row.exerciseId ?? ""),
      reps: Number(row.reps ?? 0),
      weight: Number(row.weight ?? 0),
      exerciseName: String(row.exerciseName ?? ""),
      exerciseType:
        row.exerciseType === "duration"
          ? ("duration" as const)
          : row.exerciseType === "bodyweight"
            ? ("bodyweight" as const)
            : row.exerciseType === "weighted"
              ? ("weighted" as const)
              : undefined,
    }));
    const exercises = new Map(
      [
        ...Object.entries(exerciseRows).map(([id, row]) => [
          id,
          {
            name: String(row.name || "Exercise"),
            type:
              row.type === "duration"
                ? ("duration" as const)
                : row.type === "bodyweight"
                  ? ("bodyweight" as const)
                  : ("weighted" as const),
          },
        ] as const),
        ...sets
          .filter((set) => !exerciseRows[set.exerciseId] && set.exerciseName)
          .map((set) => [
            set.exerciseId,
            {
              name: set.exerciseName,
              type: set.exerciseType ?? ("weighted" as const),
            },
          ] as const),
      ],
    );
    // Read the clock when TinyBase changes as well as when the local date rolls over.
    return deriveGameProgress(
      { schedules, workouts, sets, exercises },
      Math.max(day, new Date().getTime()),
    );
  }, [day, scheduleRows, workoutRows, setRows, exerciseRows]);
}
