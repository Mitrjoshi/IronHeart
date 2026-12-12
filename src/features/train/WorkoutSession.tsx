import { getRouteApi } from "@tanstack/react-router";
import {
  Check,
  Clock3,
  Dumbbell,
  LogOut,
  Plus,
  Trash2,
  Zap,
} from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";
import { EmptyState, Meter, PageIntro } from "@/components/Interface";
import { ConfirmSheet, Sheet } from "@/components/Sheet";
import { useDeleteExercise } from "@/hooks/store/excercise";
import { ExerciseEditor } from "./ExerciseEditor";
import { SetEditor } from "./SetEditor";
import { useWorkoutSession } from "./useWorkoutSession";

const route = getRouteApi("/train");

function Countdown({
  onReady,
  onCancel,
}: {
  onReady: () => void;
  onCancel: () => void;
}) {
  const [count, setCount] = useState(3);
  const ready = useEffectEvent(onReady);
  useEffect(() => {
    const timeout = setTimeout(
      () => {
        if (count === 0) ready();
        else setCount(count - 1);
      },
      count === 0 ? 350 : 1000,
    );
    return () => clearTimeout(timeout);
  }, [count]);
  return (
    <Sheet title="Get ready" onClose={onCancel} mode="modal">
      <div className="level-card grid min-h-40 place-items-center">
        <p
          key={count}
          role="status"
          className="numeral rise-in text-highlight text-7xl"
        >
          {count || "GO"}
        </p>
      </div>
    </Sheet>
  );
}

function timerLabel(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const parts = [Math.floor((seconds % 3600) / 60), seconds % 60];
  if (hours) parts.unshift(hours);
  return parts.map((part) => String(part).padStart(2, "0")).join(":");
}

export function WorkoutSession({
  scheduleId,
  name,
}: {
  scheduleId: string;
  name: string;
}) {
  const { panel } = route.useSearch();
  const navigate = route.useNavigate();
  const session = useWorkoutSession(scheduleId);
  const removeExercise = useDeleteExercise();
  const [removing, setRemoving] = useState<{ id: string; name: string }>();
  const closeExercise = () =>
    void navigate({
      search: (previous) => ({
        ...previous,
        panel: undefined,
        group: undefined,
        q: undefined,
      }),
      replace: true,
    });

  return (
    <>
      <PageIntro
        eyebrow={session.resuming ? "Session resumed" : "Active workout"}
        title={name}
        actions={
          <button
            type="button"
            className="button button-subtle"
            onClick={session.openExit}
          >
            <LogOut size={16} aria-hidden="true" /> Exit workout
          </button>
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,.48fr)]">
        <section
          className="panel order-first lg:sticky lg:top-5 lg:order-last"
          aria-label="Live workout progress"
        >
          <div className="flex items-start justify-between gap-2 lg:flex-col lg:gap-4">
            <div>
              <p className="eyebrow flex items-center gap-1.5">
                <Clock3 size={15} aria-hidden="true" /> Elapsed time
              </p>
              <p className="numeral mt-2 text-4xl sm:text-5xl">
                {timerLabel(session.seconds)}
              </p>
            </div>
            <div>
              <p className="eyebrow flex items-center gap-1.5">
                <Zap size={15} aria-hidden="true" /> XP on finish
              </p>
              <p className="numeral text-highlight mt-2 text-3xl">
                {session.preview.xp.total}
              </p>
            </div>
          </div>
          <p className="text-muted mt-4 mb-2 text-sm">
            {session.filledCount} of {session.totalSets} sets filled ·{" "}
            {session.groups.length} exercises
          </p>
          <Meter
            label="Sets filled"
            value={session.filledCount}
            max={session.totalSets}
          />
          <p className="text-muted mt-3 text-xs leading-relaxed">
            {session.preview.eligible
              ? "Review any prefilled sets before finishing."
              : session.preview.onPlan
                ? "Today’s quest is already complete. You can still log this workout."
                : "This session is off schedule and earns no quest XP."}
          </p>
          <button
            type="button"
            className="button mt-4 w-full"
            disabled={!session.running}
            onClick={session.finish}
          >
            <Check size={18} aria-hidden="true" /> Finish workout
          </button>
        </section>
        <div className="min-w-0 space-y-3.5">
          {!session.groups.length && (
            <EmptyState
              icon={<Dumbbell size={19} aria-hidden="true" />}
              title="This plan has no exercises yet"
            >
              Add an exercise to start filling sets.
            </EmptyState>
          )}
          {session.groups.map(({ exercise, sets, filled, hints }, index) => (
            <section className="panel" key={exercise.id}>
              <div className="panel-head">
                <div className="title-stack">
                  <span
                    className="icon-tile font-mono text-sm"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h2 className="section-title break-words">
                      {exercise.name}
                    </h2>
                    <p className="text-muted mt-1 text-xs capitalize">
                      {exercise.type === "duration" ? "Timed" : exercise.type} ·{" "}
                      {filled.filter(Boolean).length}/{sets.length} filled
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-button icon-button-danger"
                  aria-label={`Delete ${exercise.name}`}
                  onClick={() => setRemoving(exercise)}
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
              {!!exercise.targetSets && (
                <p className="text-muted mb-3 text-sm">
                  Target: {exercise.targetSets} sets
                  {exercise.targetRepsMin > 0 &&
                    ` · ${exercise.targetRepsMin}–${exercise.targetRepsMax} ${exercise.type === "duration" ? "seconds" : "reps"}`}
                </p>
              )}
              <SetEditor
                name={exercise.name}
                type={exercise.type}
                sets={sets}
                filled={filled}
                hints={hints}
                onChange={(next) => session.updateSets(exercise.id, next)}
              />
              {exercise.type === "duration" && (
                <p className="text-muted mt-3 text-xs">
                  Timed sets are saved in paused workouts. Finished sessions
                  don’t store individual set times.
                </p>
              )}
            </section>
          ))}
          <button
            type="button"
            className="button button-subtle border-dashed"
            onClick={() =>
              void navigate({
                search: (previous) => ({ ...previous, panel: "exercise" }),
              })
            }
          >
            <Plus size={17} aria-hidden="true" /> Add exercise
          </button>
        </div>
      </div>
      {!session.running && (
        <Countdown
          onReady={session.ready}
          onCancel={() => session.exit(false)}
        />
      )}
      {panel === "exercise" && session.running && (
        <Sheet title="Add exercise" description={name} onClose={closeExercise}>
          <ExerciseEditor scheduleId={scheduleId} onClose={closeExercise} />
        </Sheet>
      )}
      {session.exitOpen && (
        <Sheet
          title="Exit workout?"
          description="Save this session to finish later, or discard the workout."
          onClose={session.closeExit}
          mode="modal"
        >
          <div className="grid gap-2">
            <button
              type="button"
              className="button"
              onClick={() => session.exit(true)}
            >
              Save &amp; exit
            </button>
            <button
              type="button"
              className="button button-danger"
              onClick={() => session.exit(false)}
            >
              Discard workout
            </button>
            <button
              type="button"
              className="button button-subtle"
              onClick={session.closeExit}
            >
              Keep training
            </button>
          </div>
        </Sheet>
      )}
      {removing && (
        <ConfirmSheet
          title={`Delete ${removing.name}?`}
          description="This removes the exercise from the session and from the plan."
          action="Delete exercise"
          onClose={() => setRemoving(undefined)}
          onConfirm={() => {
            removeExercise(removing.id);
            setRemoving(undefined);
          }}
        />
      )}
    </>
  );
}
