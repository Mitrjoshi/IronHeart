import { getRouteApi, Link } from "@tanstack/react-router";
import { Image, Plus, Ruler, Scale, Trash2 } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { EmptyState, Loading, Meter, Metrics } from "@/components/Interface";
import { ConfirmSheet, Sheet } from "@/components/Sheet";
import { bmiCategory } from "@/features/settings/nutritionTargets";
import {
  MEASUREMENT_GROUPS,
  useDeleteMeasurement,
  useLogMeasurement,
  useMeasurementsByGroup,
} from "@/hooks/store/measurements";
import {
  useDeleteWeight,
  useLogWeight,
  useWeightHistory,
  useWeightInsights,
} from "@/hooks/store/weight";
import { toast } from "sonner";

const route = getRouteApi("/progress");
const TrendChart = lazy(() =>
  import("./Charts").then((module) => ({ default: module.TrendChart })),
);
const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const chartDate = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
});
const trends = {
  up: "Trending up",
  down: "Trending down",
  flat: "Holding steady",
};

function LogHistory({
  entries,
  unit,
  onDelete,
}: {
  entries: { id: string; value: number; note?: string; loggedAt: number }[];
  unit: string;
  onDelete: (id: string) => void;
}) {
  const [count, setCount] = useState(12);
  const [selected, setSelected] = useState<(typeof entries)[number]>();
  return (
    <section className="panel">
      <h2 className="section-title mb-3">Log history</h2>
      {entries.length ? (
        <ul className="list-rows">
          {entries
            .slice(-count)
            .reverse()
            .map((entry) => (
              <li className="row px-0" key={entry.id}>
                <div className="min-w-0">
                  <p className="font-bold tabular-nums">
                    {entry.value} {unit}
                  </p>
                  {entry.note && (
                    <p className="text-muted text-sm break-words">
                      {entry.note}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <time
                    className="text-muted text-xs"
                    dateTime={new Date(entry.loggedAt).toISOString()}
                  >
                    {fullDate.format(entry.loggedAt)}
                  </time>
                  <button
                    type="button"
                    className="icon-button icon-button-danger"
                    aria-label={`Delete ${entry.value} ${unit} entry from ${fullDate.format(entry.loggedAt)}`}
                    onClick={() => setSelected(entry)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
        </ul>
      ) : (
        <EmptyState title="No entries yet">
          Your saved check-ins will appear here.
        </EmptyState>
      )}
      {entries.length > count && (
        <button
          type="button"
          className="button button-subtle mt-3"
          onClick={() => setCount((value) => value + 12)}
        >
          Show older entries
        </button>
      )}
      {selected && (
        <ConfirmSheet
          title={`Delete the entry from ${fullDate.format(selected.loggedAt)}?`}
          description="This removes the entry from your history and charts."
          action="Delete entry"
          onClose={() => setSelected(undefined)}
          onConfirm={() => {
            onDelete(selected.id);
            setSelected(undefined);
          }}
        />
      )}
    </section>
  );
}

function BodyLogForm({
  label,
  save,
  note,
}: {
  label: string;
  save: (value: number, text: string) => void;
  note?: boolean;
}) {
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const value = Number(data.get("value"));
        if (Number.isFinite(value) && value > 0)
          save(value, String(data.get("note") ?? ""));
      }}
    >
      <label className="field">
        {label}
        <input
          className="control"
          name="value"
          type="number"
          inputMode="decimal"
          min={0.01}
          step="any"
          required
        />
      </label>
      {note && (
        <label className="field">
          Note (optional)
          <input className="control" name="note" />
        </label>
      )}
      <button type="submit" className="button">
        Save entry
      </button>
    </form>
  );
}

export function WeightPanel() {
  const { panel } = route.useSearch();
  const navigate = route.useNavigate();
  const history = useWeightHistory();
  const insights = useWeightInsights();
  const log = useLogWeight();
  const remove = useDeleteWeight();
  const close = () =>
    void navigate({ search: { tab: "weight" }, replace: true });
  const chart = history.map(({ loggedAt, value }, index) => {
    const window = history.slice(Math.max(0, index - 6), index + 1);
    return {
      date: chartDate.format(loggedAt),
      value,
      secondary:
        Math.round(
          (window.reduce((sum, entry) => sum + entry.value, 0) * 10) /
            window.length,
        ) / 10,
    };
  });
  const target = insights?.targetProgress;
  return (
    <div className="space-y-4">
      <section className="panel">
        <div className="panel-head">
          <div className="title-stack">
            <span className="icon-tile">
              <Scale size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="section-title">Body weight</h2>
              <p className="text-muted mt-1 text-xs">Check-ins and trends</p>
            </div>
          </div>
          <Link
            to="/progress"
            search={{ tab: "weight", panel: "log" }}
            className="button"
          >
            <Plus size={17} aria-hidden="true" /> Log weight
          </Link>
        </div>
        {insights ? (
          <>
            <Metrics
              items={[
                { label: "Current", value: `${insights.latest.value} kg` },
                {
                  label: "7-day average",
                  value:
                    insights.movingAverage != null
                      ? `${insights.movingAverage} kg`
                      : "No data",
                },
                {
                  label: "Weekly change",
                  value:
                    insights.weeklyChange != null
                      ? `${insights.weeklyChange > 0 ? "+" : ""}${insights.weeklyChange} kg`
                      : "No data",
                },
                {
                  label: "Logging streak",
                  value: `${insights.streak} ${insights.streak === 1 ? "day" : "days"}`,
                },
              ]}
            />
            {(insights.bmi || insights.trend) && (
              <p className="text-muted mt-3 text-sm">
                {insights.bmi
                  ? `BMI ${insights.bmi} (${bmiCategory(insights.bmi)})`
                  : ""}
                {insights.bmi && insights.trend ? " · " : ""}
                {insights.trend && `${trends[insights.trend]} over 30 days`}
              </p>
            )}
            {target && (
              <div className="border-line mt-4 border-t pt-3">
                <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                  <p className="font-semibold">
                    Weight target · {target.target} kg
                  </p>
                  <p className="text-muted">
                    {target.percentage >= 100
                      ? "Target reached"
                      : `${Math.abs(target.remaining).toFixed(1)} kg to target · ${target.percentage}%`}
                  </p>
                </div>
                <Meter
                  label="Weight target progress"
                  value={target.percentage}
                  max={100}
                  className="h-1.5"
                />
                <p className="text-muted mt-2 text-xs">
                  First entry: {target.start} kg
                </p>
              </div>
            )}
          </>
        ) : (
          <EmptyState title="No weight logged yet">
            Log your first check-in to start a history.
          </EmptyState>
        )}
      </section>
      <section className="panel">
        <h2 className="section-title mb-3">Weight trend</h2>
        {chart.length >= 2 ? (
          <Suspense fallback={<Loading label="Loading weight chart…" />}>
            <TrendChart
              data={chart}
              primary="Weight"
              secondary="7-entry average"
              unit="kg"
              target={target?.target}
            />
          </Suspense>
        ) : (
          <p className="text-muted text-sm">
            Log at least two entries to see your trend.
          </p>
        )}
      </section>
      <LogHistory entries={history} unit="kg" onDelete={remove} />
      {panel === "log" && (
        <Sheet title="Log weight" onClose={close}>
          <BodyLogForm
            label="Weight (kg)"
            note
            save={(value, text) => {
              log(value, text);
              toast.success("Weight logged");
              close();
            }}
          />
        </Sheet>
      )}
    </div>
  );
}

export function MeasurementsPanel() {
  const { group: filter, panel } = route.useSearch();
  const navigate = route.useNavigate();
  const group =
    MEASUREMENT_GROUPS.find((item) => item === filter) ?? MEASUREMENT_GROUPS[0];
  const entries = useMeasurementsByGroup(group);
  const log = useLogMeasurement();
  const remove = useDeleteMeasurement();
  const latest = entries.at(-1);
  const previous = entries.at(-2);
  const change =
    latest && previous
      ? Math.round((latest.value - previous.value) * 10) / 10
      : null;
  const close = () =>
    void navigate({ search: { tab: "measurements", group }, replace: true });
  return (
    <div className="space-y-4">
      <section className="panel">
        <div className="panel-head">
          <div className="title-stack">
            <span className="icon-tile">
              <Ruler size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="section-title">Body measurements</h2>
              <p className="text-muted mt-1 text-xs">
                Check in by measurement group
              </p>
            </div>
          </div>
          <Link
            to="/progress"
            search={{ tab: "measurements", view: "photos", group }}
            className="button button-subtle"
          >
            <Image size={16} aria-hidden="true" /> Progress photos
          </Link>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="field min-w-36 flex-1 sm:flex-none">
            Measurement group
            <select
              className="control"
              value={group}
              onChange={(event) =>
                void navigate({
                  search: { tab: "measurements", group: event.target.value },
                })
              }
            >
              {MEASUREMENT_GROUPS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <Link
            to="/progress"
            search={{ tab: "measurements", group, panel: "log" }}
            className="button"
          >
            <Plus size={17} aria-hidden="true" /> Log measurement
          </Link>
        </div>
        {latest && (
          <p className="mt-4">
            <span className="numeral text-highlight text-3xl">
              {latest.value} cm
            </span>
            {change != null && (
              <span className="text-muted ml-2 text-sm">
                {change > 0 ? "+" : ""}
                {change} cm since last entry
              </span>
            )}
          </p>
        )}
      </section>
      <section className="panel">
        <h2 className="section-title mb-3">{group} trend</h2>
        {entries.length >= 2 ? (
          <Suspense fallback={<Loading label="Loading measurement chart…" />}>
            <TrendChart
              data={entries.map(({ loggedAt, value }) => ({
                date: chartDate.format(loggedAt),
                value,
              }))}
              primary={group}
              unit="cm"
            />
          </Suspense>
        ) : (
          <p className="text-muted text-sm">
            Log at least two {group.toLowerCase()} measurements to see the
            trend.
          </p>
        )}
      </section>
      <LogHistory key={group} entries={entries} unit="cm" onDelete={remove} />
      {panel === "log" && (
        <Sheet title={`Log ${group.toLowerCase()} measurement`} onClose={close}>
          <BodyLogForm
            label={`${group} (cm)`}
            save={(value) => {
              log(group, value);
              toast.success(`${group} logged`);
              close();
            }}
          />
        </Sheet>
      )}
    </div>
  );
}
