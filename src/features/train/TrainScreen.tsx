import { getRouteApi, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  ChevronRight,
  Dumbbell,
  Moon,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, PageIntro } from "@/components/Interface";
import { ConfirmSheet, Sheet } from "@/components/Sheet";
import { useActiveSessions } from "@/hooks/store/activeSession";
import { moveExercise, useExercisesBySchedule } from "@/hooks/store/excercise";
import {
  useAddSchedule,
  useAllSchedules,
  useDeleteSchedule,
  useScheduleById,
  useUpdateSchedule,
} from "@/hooks/store/schedules";
import { DAYS } from "@/lib/weekdays";
import { capitalize, formatDuration } from "@/utils";
import { ExerciseEditor } from "./ExerciseEditor";
import { RoutineBuilder } from "./RoutineBuilder";
import { SessionComplete } from "./SessionComplete";
import { WorkoutSession } from "./WorkoutSession";

const route = getRouteApi("/train");
type Plan = ReturnType<typeof useScheduleById>;

export function TrainScreen() {
  const search = route.useSearch();
  const plan = useScheduleById(search.plan ?? "");
  if (search.view === "session" && plan)
    return (
      <WorkoutSession key={plan.id} scheduleId={plan.id} name={plan.name} />
    );
  if (search.view === "complete" && search.plan)
    return (
      <SessionComplete
        scheduleId={search.plan}
        name={plan?.name}
        workoutId={search.workout}
      />
    );
  return <TrainingPlans />;
}

function TrainingPlans() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const schedules = useAllSchedules();
  const plansExist = schedules.some((item) => item.schedules.length);
  const filtered = search.day
    ? schedules.filter((item) => item.day === search.day)
    : schedules;
  const cleanSearch = { day: search.day };
  return (
    <>
      <PageIntro
        eyebrow="Workout planning"
        title="Train"
        description="Build your weekly split and log each session."
        actions={
          <Link
            to="/train"
            search={{ ...cleanSearch, panel: "create" }}
            className="button"
          >
            <Plus size={18} aria-hidden="true" /> New plan
          </Link>
        }
      />
      <nav className="tab-strip" aria-label="Filter by weekday">
        {["", ...DAYS].map((day) => (
          <Link
            key={day}
            to="/train"
            search={{ day: day || undefined }}
            className="tab-link"
            aria-current={(search.day ?? "") === day ? "page" : undefined}
            activeOptions={{ exact: true, includeSearch: true }}
            aria-label={day ? capitalize(day) : "All days"}
          >
            {day ? capitalize(day).slice(0, 3) : "All days"}
          </Link>
        ))}
      </nav>
      {plansExist ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ day, schedules }) => (
            <section key={day} className="panel-flush self-start">
              <header className="border-line bg-inset flex items-center gap-2 border-b px-4 py-3">
                <CalendarDays
                  size={15}
                  className="text-primary"
                  aria-hidden="true"
                />
                <h2 className="font-bold capitalize">{day}</h2>
                {day === DAYS[new Date().getDay()] && (
                  <span className="chip chip-lit ml-auto">Today</span>
                )}
              </header>
              {schedules.length ? (
                <ul className="list-rows">
                  {schedules.map((schedule) => (
                    <li key={schedule.id}>
                      <Link
                        to="/train"
                        search={{ ...cleanSearch, plan: schedule.id }}
                        className="row row-link"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold break-words">
                            {schedule.name}
                          </p>
                          <p className="text-muted mt-1 text-xs break-words">
                            {schedule.exercises || "No exercises yet"}
                          </p>
                          <div className="text-muted mt-1.5 flex flex-wrap gap-x-2 text-xs">
                            {schedule.isDone && (
                              <span className="text-primary font-semibold">
                                Done
                              </span>
                            )}
                            {!schedule.isDone && schedule.isNextWeek && (
                              <span>Next week</span>
                            )}
                            {schedule.durationSeconds > 0 && (
                              <span>
                                Last: {formatDuration(schedule.durationSeconds)}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight
                          size={16}
                          className="text-highlight shrink-0"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="row text-muted justify-start text-sm">
                  <Moon size={16} aria-hidden="true" /> Rest day
                </p>
              )}
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Dumbbell size={21} aria-hidden="true" />}
          title="Your week is wide open"
        >
          Pick a day and add exercises to build your first workout plan.
        </EmptyState>
      )}
      {search.panel === "create" && (
        <Sheet
          title="New workout plan"
          description="Choose a name and a recurring day."
          onClose={() => void navigate({ search: cleanSearch, replace: true })}
        >
          <ScheduleForm
            defaultDay={search.day}
            onSaved={(id) =>
              void navigate({
                search: { ...cleanSearch, plan: id },
                replace: true,
              })
            }
          />
        </Sheet>
      )}
      {search.plan && search.panel !== "create" && (
        <PlanSheet key={search.plan} scheduleId={search.plan} />
      )}
      {!search.plan && search.view && (
        <p className="text-muted mt-4 text-sm" role="status">
          Choose a workout plan to continue.
        </p>
      )}
    </>
  );
}

function ScheduleForm({
  plan,
  defaultDay,
  onSaved,
}: {
  plan?: Plan;
  defaultDay?: string;
  onSaved: (id: string) => void;
}) {
  const add = useAddSchedule();
  const update = useUpdateSchedule();
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = String(data.get("name") ?? "").trim();
        const day = String(data.get("day") ?? "");
        if (!name || !day) return;
        if (plan) {
          update(plan.id, { name, day });
          onSaved(plan.id);
        } else onSaved(add(name, day));
      }}
    >
      <label className="field">
        Plan name
        <input
          name="name"
          className="control"
          defaultValue={plan?.name}
          placeholder="Upper body"
          required
        />
      </label>
      <label className="field">
        Training day
        <select
          name="day"
          required
          defaultValue={plan?.day ?? defaultDay ?? ""}
          className="control"
        >
          <option value="" disabled>
            Select a day
          </option>
          {DAYS.map((day) => (
            <option key={day} value={day}>
              {capitalize(day)}
            </option>
          ))}
        </select>
      </label>
      <button className="button" type="submit">
        {plan ? "Save plan" : "Create plan"}
      </button>
    </form>
  );
}

function PlanSheet({ scheduleId }: { scheduleId: string }) {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const plan = useScheduleById(scheduleId);
  const exercises = useExercisesBySchedule(scheduleId);
  const paused = useActiveSessions().find(
    (session) => session.scheduleId === scheduleId,
  );
  const deleteSchedule = useDeleteSchedule();
  const [confirm, setConfirm] = useState(false);
  const base = { day: search.day, plan: scheduleId };
  const close = () =>
    void navigate({ search: { day: search.day }, replace: true });
  const showPlan = () => void navigate({ search: base, replace: true });

  if (!plan)
    return (
      <Sheet title="Workout plan not found" onClose={close}>
        <EmptyState title="This plan may have been deleted." />
      </Sheet>
    );
  if (search.panel === "edit") {
    return (
      <Sheet key="edit" title="Edit workout plan" onClose={showPlan}>
        <ScheduleForm plan={plan} onSaved={showPlan} />
      </Sheet>
    );
  }
  if (search.panel === "exercise") {
    return (
      <Sheet
        key="exercise"
        title={search.exercise ? "Edit exercise" : "Add exercise"}
        description={plan.name}
        onClose={showPlan}
      >
        <ExerciseEditor
          scheduleId={scheduleId}
          exerciseId={search.exercise}
          onClose={showPlan}
        />
      </Sheet>
    );
  }
  if (search.panel === "generator") {
    return (
      <Sheet
        key="generator"
        title="Routine builder"
        description="Generate a routine from the exercise library."
        onClose={showPlan}
      >
        <RoutineBuilder
          scheduleId={scheduleId}
          onSave={() => {
            toast.success("Routine added");
            showPlan();
          }}
        />
      </Sheet>
    );
  }

  return (
    <Sheet
      key="plan"
      title={plan.name}
      description={`${capitalize(plan.day || "")} · Workout plan`}
      onClose={close}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Link
            to="/train"
            search={{ ...base, view: "session" }}
            className="button"
          >
            <Play size={16} fill="currentColor" aria-hidden="true" />{" "}
            {paused ? "Resume workout" : "Start workout"}
          </Link>
          <Link
            to="/train"
            search={{ ...base, panel: "edit" }}
            className="button button-subtle"
          >
            <Pencil size={15} aria-hidden="true" /> Edit plan
          </Link>
          <Link
            to="/train"
            search={{ ...base, panel: "generator" }}
            className="button button-subtle"
          >
            <Sparkles size={16} aria-hidden="true" /> Generate routine
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="section-title">
            Exercises{" "}
            <span className="text-muted text-sm">({exercises.length})</span>
          </h3>
          <Link
            to="/train"
            search={{ ...base, panel: "exercise" }}
            className="button button-subtle"
          >
            <Plus size={16} aria-hidden="true" /> Add exercise
          </Link>
        </div>
        {exercises.length ? (
          <ol className="panel-flush list-rows">
            {exercises.map((exercise, index) => {
              const sets = exercise.lastWorkoutSets ?? exercise.templateSets;
              const duration = sets.reduce(
                (sum, set) => sum + (set.duration || 0),
                0,
              );
              const summary =
                exercise.type === "duration"
                  ? duration
                    ? formatDuration(duration)
                    : "Timed"
                  : `${exercise.totalReps} reps${exercise.type === "weighted" ? ` · ${exercise.maxWeight} kg top` : ""}`;
              return (
                <li key={exercise.id} className="row gap-1.5">
                  <Link
                    to="/train"
                    search={{
                      ...base,
                      panel: "exercise",
                      exercise: exercise.id,
                    }}
                    className="row-link flex min-h-11 flex-1 items-center gap-2"
                  >
                    <span className="text-highlight w-6 shrink-0 font-mono text-xs">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 font-semibold break-words">
                      {exercise.name}
                      <span className="text-muted block text-xs font-normal">
                        {exercise.numberOfSets} sets · {summary}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Move ${exercise.name} up`}
                    disabled={index === 0}
                    onClick={() => moveExercise(scheduleId, exercise.id, -1)}
                  >
                    <ArrowUp size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Move ${exercise.name} down`}
                    disabled={index + 1 === exercises.length}
                    onClick={() => moveExercise(scheduleId, exercise.id, 1)}
                  >
                    <ArrowDown size={15} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <EmptyState title="No exercises yet">
            Add exercises from the library or generate a routine.
          </EmptyState>
        )}
        <button
          type="button"
          className="button button-danger"
          onClick={() => setConfirm(true)}
        >
          <Trash2 size={16} aria-hidden="true" /> Delete plan
        </button>
        {confirm && (
          <ConfirmSheet
            title={`Delete ${plan.name}?`}
            description="This removes the plan, its exercises and all of its logged workouts."
            action="Delete plan"
            onClose={() => setConfirm(false)}
            onConfirm={() => {
              deleteSchedule(scheduleId);
              close();
            }}
          />
        )}
      </div>
    </Sheet>
  );
}
