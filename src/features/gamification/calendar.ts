import { DAYS } from "../../lib/weekdays.ts";
import { gameConfig } from "./config.ts";

export type Schedule = {
  id: string;
  name: string;
  day: string;
  createdAt?: number;
};

export type Workout = {
  id: string;
  scheduleId: string;
  finishedAt: number;
  scheduleName?: string;
  scheduleDay?: string;
};

export type DayStatus =
  | "done"
  | "missed"
  | "ready"
  | "rest"
  | "extra"
  | "future";

export type ActivityDay = {
  date: number;
  status: DayStatus;
  schedules: Schedule[];
  workouts: (Workout & { name: string })[];
};

export function localDay(timestamp: number) {
  return new Date(timestamp).setHours(0, 0, 0, 0);
}

export function shiftDay(day: number, offset: number) {
  const date = new Date(day);
  date.setDate(date.getDate() + offset);
  return localDay(date.getTime());
}

export function getWorkoutCalendar(
  schedules: readonly Schedule[],
  workouts: readonly Workout[],
  asOf: number,
) {
  const today = localDay(asOf);
  const completed = workouts
    .filter(({ finishedAt }) => finishedAt > 0 && finishedAt <= asOf)
    .sort((a, b) => a.finishedAt - b.finishedAt || a.id.localeCompare(b.id));
  const workoutsByDay = new Map<number, Workout[]>();
  const firstMatchingDay = new Map<string, number>();
  const lastFinish = new Map<string, number>();
  const scheduleById = new Map(schedules.map((s) => [s.id, s]));

  // Preserve deleted routines as synthetic schedule slots when workouts still
  // carry a schedule name/day snapshot.
  for (const workout of completed) {
    if (scheduleById.has(workout.scheduleId)) continue;
    const day = String(workout.scheduleDay ?? "").toLowerCase();
    if (!DAYS.includes(day as (typeof DAYS)[number])) continue;
    scheduleById.set(workout.scheduleId, {
      id: workout.scheduleId,
      name: String(workout.scheduleName || "Workout"),
      day,
    });
  }

  for (const workout of completed) {
    const date = localDay(workout.finishedAt);
    const dayWorkouts = workoutsByDay.get(date) ?? [];
    dayWorkouts.push(workout);
    workoutsByDay.set(date, dayWorkouts);
    lastFinish.set(workout.scheduleId, workout.finishedAt);
    const schedule = scheduleById.get(workout.scheduleId);
    const workoutDay = String(workout.scheduleDay ?? schedule?.day ?? "").toLowerCase();
    if (
      !firstMatchingDay.has(workout.scheduleId) &&
      workoutDay === DAYS[new Date(date).getDay()]
    ) {
      firstMatchingDay.set(workout.scheduleId, date);
    }
  }

  // Only the current weekday and creation date survive schedule edits. For
  // older plans without a creation date, don't assume earlier missed workouts.
  // Deleted plans are inferred from their logged workout snapshots.
  const plansByWeekday = DAYS.map((weekday) =>
    [...scheduleById.values()]
      .filter((schedule) => schedule.day === weekday)
      .map((schedule) => ({
        schedule,
        since:
          schedule.createdAt && Number.isFinite(schedule.createdAt)
            ? localDay(schedule.createdAt)
            : (firstMatchingDay.get(schedule.id) ?? today),
      })),
  );
  const schedulesOn = (date: number) =>
    plansByWeekday[new Date(date).getDay()]
      .filter(({ since }) => since <= date)
      .map(({ schedule }) => schedule);

  // Several plans on one weekday form a rotation, so there is one quest slot.
  const creditedByDay = new Map<number, Workout>();
  for (const [date, dayWorkouts] of workoutsByDay) {
    const planned = schedulesOn(date);
    const qualifying = dayWorkouts.find((w) =>
      planned.some((s) => s.id === w.scheduleId),
    );
    if (qualifying) creditedByDay.set(date, qualifying);
  }

  function getDay(date: number): ActivityDay {
    const planned = schedulesOn(date);
    const logged = workoutsByDay.get(date) ?? [];
    let status: DayStatus = "rest";
    if (date > today) status = "future";
    else if (creditedByDay.has(date)) status = "done";
    else if (planned.length) status = date === today ? "ready" : "missed";
    else if (logged.length) status = "extra";
    return {
      date,
      status,
      schedules: planned,
      workouts: logged.map((workout) => ({
        ...workout,
        name:
          scheduleById.get(workout.scheduleId)?.name ||
          workout.scheduleName ||
          "Workout",
      })),
    };
  }

  const weekStart = shiftDay(today, -new Date(today).getDay());
  const week = DAYS.map((_, offset) => getDay(shiftDay(weekStart, offset)));
  const gridStart = shiftDay(weekStart, -7 * (gameConfig.activityWeeks - 1));
  const activity = Array.from(
    { length: gameConfig.activityWeeks * 7 },
    (_, offset) => getDay(shiftDay(gridStart, offset)),
  );

  const todayPlan = getDay(today);
  const todayWorkout = creditedByDay.get(today);
  const quest = todayWorkout
    ? todayPlan.schedules.find((s) => s.id === todayWorkout.scheduleId)
    : todayPlan.schedules.sort(
        (a, b) =>
          (lastFinish.get(a.id) ?? 0) - (lastFinish.get(b.id) ?? 0) ||
          (a.createdAt ?? 0) - (b.createdAt ?? 0),
      )[0];

  return {
    today,
    completed,
    workoutsByDay,
    creditedByDay,
    schedulesOn,
    activity,
    quest,
    todayWorkout,
    week,
    weekly: {
      completed: week.filter((day) => day.status === "done").length,
      scheduled: week.filter((day) => day.schedules.length > 0).length,
    },
  };
}

export function getStreaks(calendar: ReturnType<typeof getWorkoutCalendar>) {
  const { today, workoutsByDay, creditedByDay, schedulesOn } = calendar;
  let current = 0;
  let longest = 0;
  const byWorkout = new Map<
    string,
    { before: number; after: number; longest: number }
  >();
  const firstDay = workoutsByDay.keys().next().value ?? today;

  for (let date = firstDay; date <= today; date = shiftDay(date, 1)) {
    const credited = creditedByDay.get(date);
    for (const workout of workoutsByDay.get(date) ?? []) {
      const before = current;
      if (workout.id === credited?.id) current++;
      longest = Math.max(longest, current);
      byWorkout.set(workout.id, { before, after: current, longest });
    }
    if (!credited && date < today && schedulesOn(date).length > 0) current = 0;
  }

  return { current, longest, byWorkout };
}
