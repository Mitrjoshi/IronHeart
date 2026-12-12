import { getRouteApi, Link } from "@tanstack/react-router";
import { Award, ChevronRight, History, Trash2 } from "lucide-react";
import { useState } from "react";
import { EmptyState, Meter, Metrics } from "@/components/Interface";
import { ConfirmSheet, Sheet } from "@/components/Sheet";
import { ActivityCalendar } from "@/features/home/ActivityCalendar";
import { useGamification } from "@/features/gamification/useGamification";
import {
  useDeleteWorkout,
  useWorkoutById,
  useWorkoutHistory,
} from "@/hooks/store/workouts";
import { capitalize, formatDuration, formatVolume } from "@/utils";

const route = getRouteApi("/progress");
const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const detailedDate = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});
type Workout = ReturnType<typeof useWorkoutHistory>[number];

export function HistoryPanel() {
  const { workout, plan } = route.useSearch();
  const navigate = route.useNavigate();
  const history = useWorkoutHistory();
  const { calendar } = useGamification();
  const plans = new Map(
    history.map((item) => [item.scheduleId, item.scheduleName || "Workout"]),
  );
  const close = () =>
    void navigate({ search: { tab: "history", plan }, replace: true });
  return (
    <div className="space-y-4">
      <ActivityCalendar days={calendar.activity} today={calendar.today} />
      <section className="panel">
        <div className="panel-head">
          <div className="title-stack">
            <span className="icon-tile">
              <History size={19} aria-hidden="true" />
            </span>
            <h2 className="section-title">Workout history</h2>
          </div>
          <label className="field">
            Filter by plan
            <select
              className="control min-w-40"
              value={plan ?? ""}
              onChange={(event) =>
                void navigate({
                  search: {
                    tab: "history",
                    plan: event.target.value || undefined,
                  },
                })
              }
            >
              <option value="">All plans</option>
              {[...plans].map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <HistoryList
          key={plan ?? "all"}
          plan={plan}
          data={history.filter((item) => !plan || item.scheduleId === plan)}
        />
      </section>
      {workout && <WorkoutDetail key={workout} id={workout} onClose={close} />}
    </div>
  );
}

function HistoryList({ plan, data }: { plan?: string; data: Workout[] }) {
  const [visible, setVisible] = useState(12);
  if (!data.length)
    return (
      <EmptyState title="No workouts to show">
        Finished workouts appear in your history.
      </EmptyState>
    );
  return (
    <>
      <ul className="list-rows">
        {data.slice(0, visible).map((workout) => (
          <li key={workout.id}>
            <Link
              to="/progress"
              search={{ tab: "history", plan, workout: workout.id }}
              className="row row-link px-0"
            >
              <div className="min-w-0">
                <p className="font-bold break-words">
                  {workout.scheduleName || "Workout"}
                </p>
                <p className="text-muted text-xs break-words">
                  {workout.exercisesDone
                    .map(({ name }) => name)
                    .filter(Boolean)
                    .join(", ") || "No exercises recorded"}
                </p>
                <p className="text-muted mt-1 text-xs">
                  {workout.numberOfSets} sets · {workout.totalReps} reps ·{" "}
                  {formatVolume(workout.totalVolume)}
                </p>
              </div>
              <span className="text-muted shrink-0 text-right text-xs">
                {dateLabel.format(workout.finishedAt)}
                <span className="text-highlight block font-semibold">
                  {formatDuration(workout.durationSeconds)}
                </span>
              </span>
              <ChevronRight
                size={17}
                className="text-muted shrink-0"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
      {data.length > visible && (
        <button
          type="button"
          className="button button-subtle mt-3"
          onClick={() => setVisible((value) => value + 12)}
        >
          Show older workouts
        </button>
      )}
    </>
  );
}

function WorkoutDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const workout = useWorkoutById(id);
  const remove = useDeleteWorkout();
  const [confirm, setConfirm] = useState(false);
  if (!workout?.finishedAt)
    return (
      <Sheet title="Workout not found" onClose={onClose}>
        <EmptyState title="This workout is missing or unfinished." />
      </Sheet>
    );
  return (
    <Sheet
      title={workout.scheduleName || "Workout"}
      description={detailedDate.format(workout.finishedAt)}
      onClose={onClose}
    >
      <div className="space-y-4">
        <p className="eyebrow">
          {workout.scheduleDay && `${capitalize(workout.scheduleDay)} · `}
          {formatDuration(workout.durationSeconds)} elapsed
        </p>
        <Metrics
          items={[
            { label: "Exercises", value: workout.exerciseCount },
            { label: "Sets", value: workout.numberOfSets },
            { label: "Reps", value: workout.totalReps },
            { label: "Volume", value: formatVolume(workout.totalVolume) },
          ]}
        />
        {!workout.exercises.length && <EmptyState title="No sets recorded" />}
        {workout.exercises.map((exercise) => {
          const timed = exercise.type === "duration";
          const intensity = (set: (typeof exercise.sets)[number]) =>
            timed
              ? set.duration
              : set.weight > 0
                ? set.reps * set.weight
                : set.reps;
          const top = Math.max(1, ...exercise.sets.map(intensity));
          const best = exercise.sets.reduce(
            (max, set) => (intensity(set) > intensity(max) ? set : max),
            exercise.sets[0],
          );
          return (
            <article key={exercise.id} className="panel">
              <div className="panel-head">
                <h3 className="section-title break-words">
                  {exercise.name || "Removed exercise"}
                </h3>
                <span className="chip capitalize">
                  {timed ? "Timed" : exercise.type || "Set log"}
                </span>
              </div>
              <ol className="space-y-2.5">
                {exercise.sets.map((set) => (
                  <li
                    className="flex items-center gap-2.5 text-sm tabular-nums"
                    key={set.id}
                  >
                    <span className="bg-elevated text-muted grid size-6 shrink-0 place-items-center rounded text-xs">
                      {set.setNumber}
                    </span>
                    <Meter
                      label={`Set ${set.setNumber} relative to the best set`}
                      max={top}
                      value={intensity(set)}
                      className="h-1.5"
                    />
                    <span className="shrink-0 text-right">
                      {timed
                        ? set.duration
                          ? formatDuration(set.duration)
                          : "Time unavailable"
                        : set.weight
                          ? `${set.reps} × ${set.weight} kg`
                          : `${set.reps} reps`}
                    </span>
                  </li>
                ))}
              </ol>
              {timed ? (
                <p className="text-muted mt-3 text-xs">
                  {exercise.totalDuration
                    ? `Total ${formatDuration(exercise.totalDuration)}`
                    : "Individual set times were not persisted."}
                </p>
              ) : (
                <p className="text-muted mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                  <Award
                    size={14}
                    className="text-primary"
                    aria-hidden="true"
                  />{" "}
                  Best {best.reps}{" "}
                  {best.weight ? `× ${best.weight} kg` : "reps"} ·{" "}
                  {formatVolume(exercise.totalVolume)} volume
                </p>
              )}
            </article>
          );
        })}
        <button
          type="button"
          className="button button-danger"
          onClick={() => setConfirm(true)}
        >
          <Trash2 size={16} aria-hidden="true" /> Delete workout
        </button>
        {confirm && (
          <ConfirmSheet
            title="Delete this workout?"
            description="This removes the session and its sets from your history and recalculates your training progress."
            action="Delete workout"
            onClose={() => setConfirm(false)}
            onConfirm={() => {
              remove(id);
              onClose();
            }}
          />
        )}
      </div>
    </Sheet>
  );
}
