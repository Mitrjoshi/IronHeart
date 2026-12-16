import { Link } from "@tanstack/react-router";
import { CalendarDays, Check, ChevronRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Sheet } from "@/components/Sheet";
import type { ActivityDay, DayStatus } from "@/features/gamification/calendar";

const labels: Record<DayStatus, string> = {
  done: "Completed",
  missed: "Missed",
  ready: "Scheduled",
  rest: "Rest",
  extra: "Extra session",
  future: "Upcoming",
};
const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: "full" });
const monthName = new Intl.DateTimeFormat(undefined, { month: "short" });
const weekdayName = new Intl.DateTimeFormat(undefined, { weekday: "short" });
const time = new Intl.DateTimeFormat(undefined, { timeStyle: "short" });
const legend = ["done", "rest", "missed", "extra"] as const;

export function ActivityCalendar({
  days,
  today,
}: {
  days: ActivityDay[];
  today: number;
}) {
  const [selected, setSelected] = useState<number>();
  const [focused, setFocused] = useState<number>();
  const grid = useRef<HTMLDivElement>(null);
  const weeks = days.filter((_, index) => index % 7 === 0);
  const currentDay = days.findIndex(({ date }) => date === today);
  const details = days.find(({ date }) => date === selected);
  const completed = days.filter(({ status }) => status === "done").length;
  const missed = days.filter(({ status }) => status === "missed").length;
  const rate =
    completed + missed > 0
      ? Math.round((completed * 100) / (completed + missed))
      : null;

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offsets = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };
    const offset = offsets[event.key as keyof typeof offsets];
    if (!offset && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? currentDay
          : index + offset;
    grid.current
      ?.querySelector<HTMLButtonElement>(`[data-cell="${next}"]`)
      ?.focus();
  }

  return (
    <section className="panel" aria-label="Training activity heatmap">
      <div className="panel-head">
        <div className="title-stack">
          <span className="icon-tile">
            <CalendarDays size={19} aria-hidden="true" />
          </span>
          <div>
            <h2 className="section-title">Training activity</h2>
            <p className="text-muted mt-1 text-xs">
              {rate == null
                ? "Completed sessions appear here."
                : `${completed} completed · ${missed} missed · ${rate}% completion`}
            </p>
          </div>
        </div>
        <span className="chip">{weeks.length} weeks</span>
      </div>
      <p className="sr-only">
        Use the arrow keys to move between days. Press Enter for details.
      </p>
      <div className="activity-scroller">
        <div className="activity-grid overflow-auto" ref={grid}>
          {weeks.map(({ date }, index) => (
            <span
              key={date}
              aria-hidden="true"
              className="text-muted self-end text-[.65rem] font-semibold"
              style={{ gridColumn: index + 2, gridRow: 1 }}
            >
              {index === 0 ||
              monthName.format(date) !== monthName.format(weeks[index - 1].date)
                ? monthName.format(date)
                : ""}
            </span>
          ))}
          {days.slice(0, 7).map(({ date }, index) => (
            <span
              key={date}
              aria-hidden="true"
              className="text-muted self-center text-[.65rem]"
              style={{ gridColumn: 1, gridRow: index + 2 }}
            >
              {weekdayName.format(date)}
            </span>
          ))}
          {days.map(({ date, status }, index) => {
            const style = {
              gridColumn: Math.floor(index / 7) + 2,
              gridRow: (index % 7) + 2,
            };
            const className = `activity-cell activity-${status}`;
            if (status === "future")
              return (
                <span
                  key={date}
                  aria-hidden="true"
                  className={className}
                  style={style}
                />
              );
            const label = `${fullDate.format(date)}: ${labels[status]}`;
            return (
              <button
                key={date}
                type="button"
                className={className}
                style={style}
                aria-label={label}
                aria-current={date === today ? "date" : undefined}
                data-today={date === today ? "" : undefined}
                data-cell={index}
                title={label}
                tabIndex={
                  index ===
                  (focused != null && focused <= currentDay
                    ? focused
                    : currentDay)
                    ? 0
                    : -1
                }
                onFocus={() => setFocused(index)}
                onKeyDown={(event) => moveFocus(event, index)}
                onClick={() => setSelected(date)}
              >
                {status === "done" && <Check size={12} aria-hidden="true" />}
                {status === "missed" && <span aria-hidden="true">×</span>}
                {(status === "ready" || status === "extra") && (
                  <span aria-hidden="true">●</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div
        className="text-muted mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs"
        aria-label="Activity legend"
      >
        {legend.map((status) => (
          <span key={status} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-xs border activity-${status}`}
            />
            {labels[status]}
          </span>
        ))}
      </div>
      {details && (
        <Sheet
          title={fullDate.format(details.date)}
          description={labels[details.status]}
          onClose={() => setSelected(undefined)}
          mode="modal"
        >
          {!!details.schedules.length && (
            <p className="text-muted mb-2 text-sm">
              Plan: {details.schedules.map(({ name }) => name).join(" / ")}
            </p>
          )}
          {details.workouts.length > 0 ? (
            <ul className="list-rows">
              {details.workouts.map((workout) => (
                <li key={workout.id}>
                  <Link
                    to="/progress"
                    search={{ tab: "history", workout: workout.id }}
                    className="row row-link px-0 font-semibold"
                    onClick={() => setSelected(undefined)}
                  >
                    <span className="min-w-0 break-words">
                      {workout.name}
                      <span className="text-muted block text-xs font-normal">
                        {time.format(workout.finishedAt)}
                      </span>
                    </span>
                    <ChevronRight
                      size={16}
                      className="text-primary shrink-0"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted text-sm">
              No workout was logged on this day.
            </p>
          )}
        </Sheet>
      )}
    </section>
  );
}
