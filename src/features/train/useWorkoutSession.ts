import { getRouteApi, useBlocker } from "@tanstack/react-router";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { isSetFilled } from "@/features/gamification/progress";
import { useGamification } from "@/features/gamification/useGamification";
import {
  useLoadSession,
  useSaveSession,
  type ExerciseSets,
  type SetEntry,
} from "@/hooks/store/activeSession";
import { useExercisesBySchedule } from "@/hooks/store/excercise";
import { useAllSuggestedSets } from "@/hooks/store/suggestedSets";
import {
  useDeleteWorkout,
  useFinishWorkout,
  useStartWorkout,
} from "@/hooks/store/workouts";
import { store } from "@/store/schema";
import { emptySet, setNumbers, setStrings } from "./setValues";

const route = getRouteApi("/train");

export function useWorkoutSession(scheduleId: string) {
  const navigate = route.useNavigate();
  const saved = useLoadSession(scheduleId);
  const exercises = useExercisesBySchedule(scheduleId);
  const suggestions = useAllSuggestedSets(exercises);
  const game = useGamification();
  const startWorkout = useStartWorkout();
  const finishWorkout = useFinishWorkout();
  const deleteWorkout = useDeleteWorkout();
  const saveSession = useSaveSession();

  const [resuming] = useState(Boolean(saved));
  const [initialElapsed] = useState(saved?.elapsedTime ?? 0);
  const [running, setRunning] = useState(resuming);
  const [seconds, setSeconds] = useState(Math.floor(initialElapsed / 1000));
  const [draft, setDraft] = useState<ExerciseSets>(saved?.exerciseSets ?? {});
  const [exitRequested, setExitRequested] = useState(false);
  const workoutId = useRef(saved?.workoutId);
  const started = useRef<number>(null);
  const leaving = useRef(false);

  const blocker = useBlocker({
    shouldBlockFn: ({ next }) =>
      Boolean(workoutId.current) &&
      !leaving.current &&
      !(
        next.routeId === "/train" &&
        next.search.plan === scheduleId &&
        next.search.view === "session"
      ),
    enableBeforeUnload: () => Boolean(workoutId.current) && !leaving.current,
    withResolver: true,
  });

  useEffect(() => {
    if (!running) return;
    const start = performance.now() - initialElapsed;
    started.current = start;
    const interval = window.setInterval(
      () => setSeconds(Math.floor((performance.now() - start) / 1000)),
      250,
    );
    return () => window.clearInterval(interval);
  }, [running, initialElapsed]);

  const groups = exercises.map((exercise) => {
    const sets =
      draft[exercise.id] ??
      (!resuming && exercise.lastWorkoutSets?.length
        ? exercise.lastWorkoutSets.map(setStrings)
        : Array.from(
            { length: Math.min(exercise.numberOfSets || 1, 100) },
            emptySet,
          ));
    const entries = sets.map((set, index) => ({
      exerciseId: exercise.id,
      ...setNumbers(set),
      order: index + 1,
    }));
    const filled = entries.map((entry) => isSetFilled(entry, exercise.type));
    return {
      exercise,
      sets,
      entries,
      filled,
      hints: resuming
        ? undefined
        : suggestions[exercise.id]?.map((set) => set.hint),
    };
  });
  const entries = groups.flatMap((group) => group.entries);
  const preview = game.previewSession(scheduleId, entries);

  function elapsedMs() {
    return started.current === null
      ? initialElapsed
      : performance.now() - started.current;
  }

  function save() {
    if (workoutId.current) {
      saveSession(
        scheduleId,
        workoutId.current,
        elapsedMs(),
        Object.fromEntries(
          groups.map(({ exercise, sets }) => [exercise.id, sets]),
        ),
      );
    }
  }

  const saveOnPageHide = useEffectEvent(() => {
    if (!leaving.current) save();
  });

  useEffect(() => {
    const onPageHide = () => saveOnPageHide();
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  function ready() {
    if (leaving.current || workoutId.current) return;
    workoutId.current = startWorkout(scheduleId);
    setRunning(true);
  }

  function finish() {
    if (leaving.current || !workoutId.current) return;
    const id = workoutId.current;
    if (!finishWorkout(id, Math.floor(elapsedMs() / 1000), entries)) {
      toast.error("This workout is already finished or no longer exists.");
      return;
    }
    leaving.current = true;
    void navigate({
      search: (previous) => ({
        day: previous.day,
        plan: scheduleId,
        view: "complete",
        workout: id,
      }),
      replace: true,
    });
  }

  function exit(keep: boolean) {
    if (leaving.current) return;
    leaving.current = true;
    if (keep) save();
    else if (
      workoutId.current &&
      store.getCell("workouts", workoutId.current, "finishedAt") === 0
    ) {
      deleteWorkout(workoutId.current);
    }
    if (blocker.status === "blocked") blocker.proceed();
    else
      void navigate({
        search: (previous) => ({ day: previous.day, plan: scheduleId }),
        replace: true,
      });
  }

  function closeExit() {
    setExitRequested(false);
    if (blocker.status === "blocked") blocker.reset();
  }

  return {
    running,
    resuming,
    seconds,
    groups,
    preview,
    totalSets: entries.length,
    filledCount: groups.reduce(
      (sum, group) => sum + group.filled.filter(Boolean).length,
      0,
    ),
    ready,
    finish,
    exit,
    closeExit,
    openExit: () => setExitRequested(true),
    exitOpen: exitRequested || blocker.status === "blocked",
    updateSets: (id: string, sets: SetEntry[]) =>
      setDraft((current) => ({ ...current, [id]: sets })),
  };
}
