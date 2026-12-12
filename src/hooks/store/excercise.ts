// hooks/useExercises.ts
import { v4 as uuid } from "uuid";
import { useRow, useRowIds, useTable } from "tinybase/ui-react";
import { store } from "@/store/schema";

export type ExerciseType = "weighted" | "duration" | "bodyweight";

function templateSetsFor(id: string, sets = store.getTable("sets")) {
  return Object.entries(sets)
    .filter(([, row]) => row.exerciseId === id)
    .map(([setId, row]) => ({
      id: setId,
      reps: Number(row.reps) || 0,
      weight: Number(row.weight) || 0,
      duration: Number(row.duration) || 0,
      order: Number(row.order) || 0,
    }))
    .sort((a, b) => a.order - b.order);
}

function lastExerciseOrder(scheduleId: string) {
  return Object.values(store.getTable("exercises"))
    .filter((row) => row.scheduleId === scheduleId)
    .reduce((max, row) => Math.max(max, Number(row.order) || 0), 0);
}

export function moveExercise(
  scheduleId: string,
  exerciseId: string,
  offset: -1 | 1,
) {
  const order = Object.entries(store.getTable("exercises"))
    .filter(([, row]) => row.scheduleId === scheduleId)
    .sort(([, a], [, b]) => (Number(a.order) || 0) - (Number(b.order) || 0))
    .map(([id]) => id);
  const from = order.indexOf(exerciseId);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= order.length) return;
  [order[from], order[to]] = [order[to], order[from]];
  store.transaction(() =>
    order.forEach((id, index) =>
      store.setCell("exercises", id, "order", index + 1),
    ),
  );
}

export function addGeneratedRoutine(
  scheduleId: string,
  exercises: {
    id: string;
    name: string;
    type: ExerciseType;
    order: number;
    targetSets: number;
    targetRepsMin: number;
    targetRepsMax: number;
    incrementKg: number;
    rpe: number;
  }[],
) {
  const offset = lastExerciseOrder(scheduleId);
  const createdAt = Date.now();
  store.transaction(() => {
    for (const {
      id,
      name,
      type,
      order,
      targetSets,
      targetRepsMin,
      targetRepsMax,
      incrementKg,
      rpe,
    } of exercises) {
      if (store.hasRow("exercises", id)) continue;
      store.setRow("exercises", id, {
        scheduleId,
        name,
        type,
        order: offset + order,
        targetSets,
        targetRepsMin,
        targetRepsMax,
        incrementKg,
        rpe,
        createdAt,
        completed: 0,
      });
    }
  });
}

export const useAddExercise = () => {
  return (
    name: string,
    scheduleId: string,
    type: ExerciseType,
    sets: { reps?: number; weight?: number; duration?: number }[],
  ) => {
    const exerciseId = uuid();

    const order = lastExerciseOrder(scheduleId) + 1;
    store.transaction(() => {
      store.setRow("exercises", exerciseId, {
        name,
        scheduleId,
        type,
        order,
        createdAt: Date.now(),
      });
      sets.forEach((set, index) => {
        store.setRow("sets", uuid(), {
          exerciseId,
          reps: set.reps ?? 0,
          weight: set.weight ?? 0,
          duration: set.duration ?? 0,
          order: index + 1,
        });
      });
    });

    return exerciseId;
  };
};

export const useAllExercises = () => {
  const ids = useRowIds("exercises", store);

  return ids.map((id) => ({
    id,
    name: store.getCell("exercises", id, "name") as string,
    type:
      (store.getCell("exercises", id, "type") as ExerciseType) ?? "weighted",
    scheduleId: store.getCell("exercises", id, "scheduleId") as string,
  }));
};

const getLastWorkout = (scheduleId: string, workoutIds: string[]) =>
  workoutIds
    .filter(
      (workoutId) =>
        store.getCell("workouts", workoutId, "scheduleId") === scheduleId &&
        (store.getCell("workouts", workoutId, "finishedAt") as number) > 0,
    )
    .sort(
      (a, b) =>
        (store.getCell("workouts", b, "finishedAt") as number) -
        (store.getCell("workouts", a, "finishedAt") as number),
    )[0] ?? null;

const getLastWorkoutSets = (
  exerciseId: string,
  lastWorkout: string | null,
  workoutSetIds: string[],
) => {
  if (!lastWorkout) return null;

  const sets = workoutSetIds
    .filter(
      (setId) =>
        store.getCell("workoutSets", setId, "workoutId") === lastWorkout &&
        store.getCell("workoutSets", setId, "exerciseId") === exerciseId,
    )
    .sort(
      (a, b) =>
        (store.getCell("workoutSets", a, "order") as number) -
        (store.getCell("workoutSets", b, "order") as number),
    )
    .map((setId) => ({
      id: setId,
      reps: store.getCell("workoutSets", setId, "reps") as number,
      weight: store.getCell("workoutSets", setId, "weight") as number,
      duration: store.getCell("workoutSets", setId, "duration") as number,
      order: store.getCell("workoutSets", setId, "order") as number,
    }));

  return sets.length > 0 ? sets : null;
};

export const useExercisesBySchedule = (scheduleId: string) => {
  const exerciseRows = useTable("exercises", store);
  const setRows = useTable("sets", store);
  const workoutIds = useRowIds("workouts", store);
  const workoutSetIds = useRowIds("workoutSets", store);

  const lastWorkout = getLastWorkout(scheduleId, workoutIds);

  return Object.keys(exerciseRows)
    .reduce(
      (acc, id) => {
        const rowScheduleId = store.getCell(
          "exercises",
          id,
          "scheduleId",
        ) as string;

        if (rowScheduleId === scheduleId) {
          const lastWorkoutSets = getLastWorkoutSets(
            id,
            lastWorkout,
            workoutSetIds,
          );

          const templateSets = templateSetsFor(id, setRows);
          const targetSets = Number(exerciseRows[id].targetSets) || 0;
          const numberOfSets =
            lastWorkoutSets?.length ?? (templateSets.length || targetSets);

          const totalReps =
            lastWorkoutSets?.reduce((sum, s) => sum + s.reps, 0) ??
            templateSets.reduce((sum, set) => sum + set.reps, 0);

          const maxWeight =
            lastWorkoutSets && lastWorkoutSets.length > 0
              ? Math.max(...lastWorkoutSets.map((s) => s.weight))
              : templateSets.length > 0
                ? Math.max(...templateSets.map((set) => set.weight))
                : 0;

          acc.push({
            id,
            scheduleId,
            name: store.getCell("exercises", id, "name") as string,
            type:
              (store.getCell("exercises", id, "type") as ExerciseType) ??
              "weighted",
            order: (store.getCell("exercises", id, "order") as number) ?? 0,
            numberOfSets,
            totalReps,
            maxWeight,
            targetSets,
            targetRepsMin: Number(exerciseRows[id].targetRepsMin) || 0,
            targetRepsMax: Number(exerciseRows[id].targetRepsMax) || 0,
            templateSets,
            lastWorkoutSets,
            lastWorkedOutAt: lastWorkout
              ? (store.getCell("workouts", lastWorkout, "finishedAt") as number)
              : null,
          });
        }

        return acc;
      },
      [] as {
        id: string;
        name: string;
        type: ExerciseType;
        order: number;
        scheduleId: string;
        numberOfSets: number;
        totalReps: number;
        maxWeight: number;
        targetSets: number;
        targetRepsMin: number;
        targetRepsMax: number;
        templateSets: ReturnType<typeof templateSetsFor>;
        lastWorkoutSets:
          | {
              id: string;
              reps: number;
              weight: number;
              duration: number;
              order: number;
            }[]
          | null;
        lastWorkedOutAt: number | null;
      }[],
    )
    .sort((a, b) => a.order - b.order);
};

export const useExerciseById = (id: string) => {
  const row = useRow("exercises", id, store);
  const setRows = useTable("sets", store);
  const workoutIds = useRowIds("workouts", store);
  const workoutSetIds = useRowIds("workoutSets", store);

  if (!row.name) return null;

  const scheduleId = row.scheduleId as string;
  const lastWorkout = getLastWorkout(scheduleId, workoutIds);
  const lastWorkoutSets = getLastWorkoutSets(id, lastWorkout, workoutSetIds);

  const template = templateSetsFor(id, setRows);
  const sets = template.length
    ? template
    : (lastWorkoutSets ?? []).map((set) => ({ ...set, id: undefined }));

  return {
    id,
    name: row.name as string,
    type: (row.type as ExerciseType) ?? "weighted",
    scheduleId,
    sets,
    targetSets: Number(row.targetSets) || 0,
  };
};

export const useDeleteExercise = () => {
  return (id: string) => {
    store.transaction(() => {
      templateSetsFor(id).forEach((set) => store.delRow("sets", set.id));
      store.delRow("exercises", id);
    });
  };
};

// ✅ NEW: updates only the exercise meta (name + type), used by the "Done" button
export const useUpdateExerciseMeta = () => {
  return (id: string, name: string, type: ExerciseType) => {
    store.setPartialRow("exercises", id, { name, type });
  };
};

export const useUpdateExercise = () => {
  return (
    id: string,
    name: string,
    type: ExerciseType,
    sets: { id?: string; reps: number; weight: number; duration: number }[],
  ) => {
    store.transaction(() => {
      store.setPartialRow("exercises", id, { name, type });
      const existingSets = templateSetsFor(id);
      const ids = new Set(existingSets.map((set) => set.id));
      existingSets.forEach((set) => {
        if (!sets.some(({ id }) => id === set.id)) store.delRow("sets", set.id);
      });
      sets.forEach((set, index) => {
        store.setRow("sets", set.id && ids.has(set.id) ? set.id : uuid(), {
          exerciseId: id,
          reps: set.reps,
          weight: set.weight,
          duration: set.duration,
          order: index + 1,
        });
      });
    });
  };
};
