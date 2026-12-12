import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Flame, Trophy, Zap } from "lucide-react";
import { EmptyState, Meter, Metrics, PageIntro } from "@/components/Interface";
import { useGamification } from "@/features/gamification/useGamification";
import {
  useWorkoutSummary,
  type ExSummary,
} from "@/hooks/store/workoutSummary";
import { formatDuration } from "@/utils";

function ExerciseResult({
  exercise,
  unit,
  record,
}: {
  exercise: ExSummary;
  unit: string;
  record: boolean;
}) {
  const best =
    exercise.type === "bodyweight"
      ? exercise.topReps
      : exercise.type === "duration"
        ? exercise.bestDuration
        : exercise.topWeight;
  const previous = exercise.prevTop ?? 0;
  const measure =
    exercise.type === "duration"
      ? exercise.totalDuration > 0
        ? formatDuration(exercise.totalDuration)
        : "Set times unavailable"
      : exercise.type === "bodyweight"
        ? `${exercise.totalReps} reps`
        : `${exercise.volume.toLocaleString()} ${unit} volume`;
  return (
    <article className="panel">
      <div className="panel-head">
        <div className="min-w-0">
          <h3 className="section-title break-words">{exercise.name}</h3>
          <p className="text-muted mt-1 text-xs capitalize">
            {exercise.type === "duration" ? "Timed" : exercise.type}
          </p>
        </div>
        <span className="chip">{measure}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {record && <span className="chip chip-lit">PR</span>}
        {exercise.isBaseline && (
          <span className="chip">First logged session</span>
        )}
        {exercise.hasTarget && (
          <span className={`chip ${exercise.hitTarget ? "chip-lit" : ""}`}>
            {exercise.hitTarget ? "Target hit" : "Target not hit"}
          </span>
        )}
        {exercise.sets.map((set, index) => (
          <span key={index} className="chip tabular-nums">
            {exercise.type === "duration"
              ? set.duration > 0
                ? formatDuration(set.duration)
                : `Set ${index + 1}`
              : exercise.type === "bodyweight"
                ? `${set.reps} reps`
                : `${set.reps} × ${set.weight} ${unit}`}
          </span>
        ))}
      </div>
      {(previous > 0 || exercise.suggestNext != null) && (
        <p className="border-line text-muted mt-3 border-t pt-2 text-sm">
          {previous > 0 && (
            <>
              Previous best {previous} → {best}{" "}
              {exercise.type === "bodyweight"
                ? "reps"
                : exercise.type === "duration"
                  ? "s"
                  : unit}
              .{" "}
            </>
          )}
          {exercise.suggestNext != null && (
            <>
              Suggested next: {exercise.suggestNext} {unit}.
            </>
          )}
        </p>
      )}
    </article>
  );
}

export function SessionComplete({
  scheduleId,
  name,
  workoutId,
}: {
  scheduleId: string;
  name?: string;
  workoutId?: string;
}) {
  const summary = useWorkoutSummary(scheduleId, workoutId);
  const game = useGamification();
  if (!summary)
    return (
      <>
        <PageIntro eyebrow="Training" title="Workout summary" />
        <EmptyState title="No finished workout found">
          <Link to="/train" className="inline-link">
            Back to Train
          </Link>
        </EmptyState>
      </>
    );
  const reward = game.sessions.get(summary.workoutId);
  const recordIds = new Set(reward?.records.map((item) => item.exerciseId));
  const date = new Date(summary.finishedAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return (
    <>
      <PageIntro
        eyebrow="Session recap"
        title="Workout complete"
        description={`${name || "Workout"} · ${date}`}
        actions={
          <Link to="/" className="button">
            <Check size={17} aria-hidden="true" /> Done
          </Link>
        }
      />
      <div className="space-y-4">
        <section className="level-card rise-in">
          <p className="eyebrow text-highlight">
            {reward?.eligible ? "Quest complete" : "Workout logged"}
          </p>
          <div className="mt-3 flex flex-wrap items-end gap-x-8 gap-y-4">
            <div>
              <p className="numeral text-highlight flex items-center gap-2 text-5xl">
                <Zap size={29} fill="currentColor" aria-hidden="true" /> +
                {reward?.xp.total ?? 0} <span className="text-2xl">XP</span>
              </p>
              <p className="text-muted mt-2 text-sm">
                {reward?.eligible
                  ? `${reward.xp.base} session XP · ${reward.xp.sets} set XP${reward.xp.bonus ? ` · ${reward.xp.bonus} PR XP` : ""}`
                  : reward?.onPlan
                    ? "Today’s quest was completed earlier."
                    : "Off-schedule sessions earn no quest XP."}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-lg font-bold">
                <Flame size={21} className="text-primary" aria-hidden="true" />{" "}
                {reward?.streak.after ?? 0} session streak
              </p>
              <p className="text-muted mt-1 text-xs">
                Longest at finish: {reward?.streak.longest ?? 0}
              </p>
            </div>
          </div>
        </section>
        {!!reward?.newAchievements.length && (
          <section className="panel">
            <h2 className="section-title">Achievements unlocked</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {reward.newAchievements.map((badge) => (
                <li key={badge.id} className="chip chip-lit">
                  <Trophy size={14} aria-hidden="true" /> {badge.title}
                </li>
              ))}
            </ul>
            <Link
              to="/progress"
              search={{ tab: "achievements" }}
              className="inline-link"
            >
              View achievements <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        )}
        <section className="panel">
          <h2 className="section-title">Personal records</h2>
          {reward?.records.length ? (
            <ul className="list-rows mt-2">
              {reward.records.map((record) => (
                <li key={record.exerciseId} className="row px-0">
                  <span className="font-semibold break-words">
                    {record.name}
                  </span>
                  <span className="text-muted text-right text-sm">
                    {record.label} ·{" "}
                    {record.value.toLocaleString(undefined, {
                      maximumFractionDigits: 1,
                    })}{" "}
                    {record.unit}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted mt-2 text-sm">
              No new personal records this session.
            </p>
          )}
        </section>
        <section className="panel">
          <h2 className="section-title mb-3">Session stats</h2>
          <Metrics
            items={[
              { label: "Time", value: formatDuration(summary.duration) },
              { label: "Exercises", value: summary.exerciseCount },
              { label: "Sets", value: summary.totalSets },
              { label: "Reps", value: summary.totalReps },
            ]}
          />
          <p className="mt-3 font-semibold">
            {summary.totalVolume.toLocaleString()} {summary.unit}{" "}
            <span className="text-muted text-sm font-normal">total volume</span>
          </p>
          {summary.isFirst && (
            <p className="text-muted mt-1 text-sm">
              First session for this plan.
            </p>
          )}
          {summary.volumeDelta != null && (
            <p className="text-muted mt-1 text-sm">
              {summary.volumeDelta > 0 ? "+" : ""}
              {summary.volumeDelta.toLocaleString()} {summary.unit}
              {summary.volumePct != null &&
                ` (${summary.volumePct > 0 ? "+" : ""}${Math.round(summary.volumePct)}%)`}{" "}
              vs. last session
            </p>
          )}
          {summary.targetsTotal > 0 && (
            <div className="text-muted mt-3 flex items-center gap-3 text-sm">
              <span className="shrink-0">
                {summary.targetsHit}/{summary.targetsTotal} targets hit
              </span>
              <Meter
                label="Targets hit"
                value={summary.targetsHit}
                max={summary.targetsTotal}
              />
            </div>
          )}
        </section>
        {!!summary.exercises.length && (
          <section className="grid gap-3 md:grid-cols-2">
            <h2 className="section-title md:col-span-2">Exercise breakdown</h2>
            {summary.exercises.map((exercise) => (
              <ExerciseResult
                key={exercise.id}
                exercise={exercise}
                unit={summary.unit}
                record={recordIds.has(exercise.id)}
              />
            ))}
          </section>
        )}
        <Link
          to="/progress"
          search={{ tab: "history", workout: summary.workoutId }}
          className="inline-link"
        >
          Open workout history <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}
