import {
  Check,
  Dumbbell,
  Flame,
  Layers3,
  LockKeyhole,
  Trophy,
  Zap,
} from "lucide-react";
import { EmptyState, Meter } from "@/components/Interface";
import { useGamification } from "@/features/gamification/useGamification";

const icons = {
  sessions: Dumbbell,
  streak: Flame,
  volume: Layers3,
  records: Zap,
};
const units = {
  sessions: "sessions",
  streak: "in a streak",
  volume: "credited kg",
  records: "records",
};

export function AchievementsPanel() {
  const { achievements, bests } = useGamification();
  const unlocked = achievements.filter((item) => item.unlocked).length;
  return (
    <div className="space-y-4">
      <section className="level-card">
        <div className="title-stack">
          <span className="icon-tile">
            <Trophy size={21} aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow text-highlight">Milestones</p>
            <h2 className="section-title">Achievement cabinet</h2>
          </div>
        </div>
        <p className="numeral text-highlight mt-4 text-5xl">
          {unlocked}
          <span className="text-muted text-2xl"> / {achievements.length}</span>
        </p>
        <p className="text-muted mt-2 text-sm">
          One session per scheduled day counts. Volume credit has per-set and
          per-session limits.
        </p>
      </section>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {achievements.map((badge) => {
          const Icon = icons[badge.metric];
          return (
            <li
              key={badge.id}
              className={`panel ${badge.unlocked ? "border-primary/40" : ""}`}
            >
              <div className="panel-head">
                <span
                  className={`icon-tile ${badge.unlocked ? "" : "icon-tile-neutral"}`}
                >
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span className={`chip ${badge.unlocked ? "chip-lit" : ""}`}>
                  {badge.unlocked ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    <LockKeyhole size={13} aria-hidden="true" />
                  )}
                  {badge.unlocked ? "Unlocked" : "Locked"}
                </span>
              </div>
              <h3 className="section-title">{badge.title}</h3>
              <Meter
                label={`${badge.title} progress`}
                value={badge.progress}
                max={badge.target}
                className="mt-3"
              />
              <p className="text-muted mt-2 text-sm tabular-nums">
                {Math.floor(badge.progress).toLocaleString()} /{" "}
                {badge.target.toLocaleString()} {units[badge.metric]}
              </p>
            </li>
          );
        })}
      </ul>
      <section className="panel">
        <h2 className="section-title mb-3">Personal records</h2>
        {bests.length ? (
          <ul className="list-rows">
            {bests.map((item) => (
              <li className="row px-0" key={`${item.exerciseId}-${item.label}`}>
                <span className="min-w-0 font-bold break-words">
                  {item.name}
                  <span className="text-muted block text-xs font-normal">
                    {item.label}
                  </span>
                </span>
                <span className="text-highlight shrink-0 font-bold tabular-nums">
                  {item.value.toLocaleString(undefined, {
                    maximumFractionDigits: 1,
                  })}{" "}
                  {item.unit}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No exercise bests yet">
            Log weighted or bodyweight sets to establish a baseline.
          </EmptyState>
        )}
      </section>
    </div>
  );
}
