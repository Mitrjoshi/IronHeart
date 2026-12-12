import { getRouteApi, Link } from "@tanstack/react-router";
import { ChartNoAxesCombined, ChevronRight, Dumbbell } from "lucide-react";
import { lazy, Suspense } from "react";
import { EmptyState, Loading, Metrics } from "@/components/Interface";
import { useAllExercisesProgress } from "@/hooks/store/useWeeklyStats";
import { capitalize, formatDuration, formatVolume } from "@/utils";

const route = getRouteApi("/progress");
const WeeklyChart = lazy(() =>
  import("./Charts").then((module) => ({
    default: module.WeeklyTrainingChart,
  })),
);
const TrendChart = lazy(() =>
  import("./Charts").then((module) => ({ default: module.TrendChart })),
);
const label = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
});

export function TrainingReport() {
  const { plan, exercise } = route.useSearch();
  const navigate = route.useNavigate();
  const schedules = useAllExercisesProgress();
  const selectedPlan = schedules.find((item) => item.scheduleId === plan);
  const displayed = selectedPlan ? [selectedPlan] : schedules;
  const selected = displayed
    .flatMap((item) => item.exercises)
    .find((item) => item.exerciseId === exercise);
  const timed = selected?.type === "duration";
  const weighted = selected?.type === "weighted";
  const canChart =
    selected &&
    selected.progress.length >= 2 &&
    (!timed || selected.progress.some((point) => point.totalDuration > 0));
  const latest = selected?.latestSession;
  const latestValue = !latest
    ? "No data"
    : weighted
      ? formatVolume(latest.totalVolume)
      : timed
        ? latest.totalDuration
          ? formatDuration(latest.totalDuration)
          : "Time unavailable"
        : `${latest.totalReps} reps`;

  return (
    <div className="space-y-4">
      <section className="panel">
        <div className="title-stack mb-4">
          <span className="icon-tile">
            <ChartNoAxesCombined size={19} aria-hidden="true" />
          </span>
          <div>
            <h2 className="section-title">Weekly training</h2>
            <p className="text-muted mt-1 text-xs">
              Reps and lifting volume by day
            </p>
          </div>
        </div>
        <Suspense fallback={<Loading label="Loading weekly chart…" />}>
          <WeeklyChart />
        </Suspense>
      </section>
      <section className="panel">
        <div className="panel-head">
          <div className="title-stack">
            <span className="icon-tile">
              <Dumbbell size={19} aria-hidden="true" />
            </span>
            <h2 className="section-title">Exercise report</h2>
          </div>
          <label className="field">
            Training plan
            <select
              className="control min-w-40"
              value={selectedPlan?.scheduleId ?? ""}
              onChange={(event) =>
                void navigate({
                  search: {
                    tab: "report",
                    plan: event.target.value || undefined,
                  },
                })
              }
            >
              <option value="">All plans</option>
              {schedules.map((item) => (
                <option key={item.scheduleId} value={item.scheduleId}>
                  {item.scheduleName}
                </option>
              ))}
            </select>
          </label>
        </div>
        {selected && (
          <article className="border-primary/30 bg-inset rounded-xl border p-3 sm:p-4">
            <div className="panel-head">
              <h3 className="section-title break-words">{selected.name}</h3>
              <Link
                to="/progress"
                search={{ tab: "report", plan }}
                className="inline-link"
              >
                Close chart
              </Link>
            </div>
            <Metrics
              className="mb-3"
              items={[
                { label: "Sessions", value: selected.totalSessions },
                { label: "Latest", value: latestValue },
                ...(weighted
                  ? [{ label: "Top weight", value: `${selected.allTimePR} kg` }]
                  : []),
              ]}
            />
            {canChart ? (
              <Suspense fallback={<Loading label="Loading exercise chart…" />}>
                <TrendChart
                  data={selected.progress.map((point) => ({
                    date: label.format(point.finishedAt),
                    value: weighted
                      ? point.maxWeight
                      : timed
                        ? point.totalDuration
                        : point.totalReps,
                    secondary: weighted ? point.totalVolume : undefined,
                  }))}
                  primary={
                    weighted
                      ? "Top weight"
                      : timed
                        ? "Total duration"
                        : "Total reps"
                  }
                  unit={weighted ? "kg" : timed ? "s" : "reps"}
                  secondary={weighted ? "Volume (kg)" : undefined}
                  separateScale={weighted}
                />
              </Suspense>
            ) : (
              <p className="text-muted text-sm">
                {timed
                  ? "Finished sets don’t store individual exercise times."
                  : "Complete two workouts with this exercise to compare sessions."}
              </p>
            )}
          </article>
        )}
        {displayed.length ? (
          displayed.map((schedule) => (
            <details
              key={schedule.scheduleId}
              className="border-line mt-3 rounded-lg border px-3"
              open={
                Boolean(
                  selectedPlan ||
                  schedule.exercises.some(
                    (item) => item.exerciseId === exercise,
                  ),
                ) || undefined
              }
            >
              <summary className="flex min-h-11 items-center gap-2 font-bold">
                <span className="text-primary text-xs capitalize">
                  {capitalize(schedule.scheduleDay || "")}
                </span>{" "}
                {schedule.scheduleName}
              </summary>
              {schedule.exercises.length ? (
                <ul className="list-rows">
                  {schedule.exercises.map((item) => (
                    <li key={item.exerciseId}>
                      <Link
                        to="/progress"
                        search={{
                          tab: "report",
                          plan,
                          exercise: item.exerciseId,
                        }}
                        className="row row-link px-0"
                        aria-current={
                          item.exerciseId === exercise ? "true" : undefined
                        }
                      >
                        <span className="min-w-0 font-semibold break-words">
                          {item.name}
                          <span className="text-muted block text-xs font-normal">
                            {item.totalSessions}{" "}
                            {item.totalSessions === 1 ? "session" : "sessions"}
                            {item.type === "weighted"
                              ? ` · ${item.allTimePR} kg best`
                              : ""}
                          </span>
                        </span>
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
                <p className="text-muted py-3 text-sm">
                  No workouts logged for this plan.
                </p>
              )}
            </details>
          ))
        ) : (
          <EmptyState title="No exercise reports yet">
            Finish a workout to start tracking exercise trends.
          </EmptyState>
        )}
      </section>
    </div>
  );
}
