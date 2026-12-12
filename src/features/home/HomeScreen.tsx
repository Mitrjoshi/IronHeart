import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleGauge,
  Dumbbell,
  Flame,
  History,
  Medal,
  Moon,
  Play,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { Meter, PageIntro } from "@/components/Interface";
import { useGamification } from "@/features/gamification/useGamification";
import { NutritionSummary } from "@/features/food/NutritionSummary";
import { useActiveSessions } from "@/hooks/store/activeSession";
import { useMondayLogReminder } from "@/hooks/store/reminder";
import { useSchedulePlan } from "@/hooks/store/schedules";
import { useSettings } from "@/hooks/store/settings";
import { useWeeklyStats } from "@/hooks/store/useWeeklyStats";
import { useWorkoutHistory } from "@/hooks/store/workouts";
import { formatDuration, formatElapsedTime, formatVolume } from "@/utils";
import { ActivityCalendar } from "./ActivityCalendar";

type Game = ReturnType<typeof useGamification>;
const todayLabel = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
});

function Crest() {
  return (
    <div className="level-art" aria-hidden="true">
      <svg
        viewBox="0 0 310 258"
        fill="none"
        preserveAspectRatio="xMaxYMid slice"
      >
        <defs>
          <radialGradient id="crest-halo">
            <stop stopColor="#37d36d" stopOpacity=".35" />
            <stop offset="1" stopColor="#37d36d" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id="crest-face"
            x1="190"
            x2="242"
            y1="50"
            y2="173"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#3e8b50" />
            <stop offset="1" stopColor="#183823" />
          </linearGradient>
          <linearGradient
            id="crest-edge"
            x1="200"
            x2="258"
            y1="63"
            y2="176"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#c4fd8b" />
            <stop offset="1" stopColor="#36975a" />
          </linearGradient>
        </defs>
        <ellipse cx="205" cy="117" rx="112" ry="115" fill="url(#crest-halo)" />
        <circle
          cx="206"
          cy="125"
          r="94"
          stroke="#94edab"
          strokeOpacity=".20"
          strokeDasharray="2 7"
        />
        <circle cx="206" cy="125" r="81" stroke="#84da97" strokeOpacity=".28" />
        <path
          d="M81 125h250M206 18v213"
          stroke="#84da97"
          strokeOpacity=".20"
          strokeDasharray="5 5"
        />
        <path
          d="m206 34 79 46v89l-79 46-79-46V80l79-46Z"
          stroke="#91e4a7"
          strokeOpacity=".38"
        />
        <path
          d="m206 52 57 30v77l-57 35-57-35V82l57-30Z"
          fill="#0e281a"
          stroke="#75d586"
          strokeWidth="2"
        />
        <path
          d="m206 62 48 25v67l-48 31-48-31V87l48-25Z"
          fill="url(#crest-face)"
          stroke="url(#crest-edge)"
          strokeWidth="2"
        />
        <path
          d="m206 69 39 22v58l-39 26-39-26V91l39-22Z"
          stroke="#dcffbd"
          strokeOpacity=".26"
        />
        <path d="m215 89-27 39h19l-8 31 29-41h-19l6-29Z" fill="#caff83" />
        <path
          d="M100 102h18m176 42h16m-19-68 8-8m-179 109-9 9"
          stroke="#a3e635"
          strokeOpacity=".5"
        />
        <path
          d="M106 100v5m195 36v6M279 48v11m-5-5h10M126 185v10m-5-5h10"
          stroke="#adfa9b"
          strokeOpacity=".7"
        />
        <circle cx="127" cy="80" r="2.5" fill="#a3e635" />
        <circle cx="285" cy="169" r="2.5" fill="#3fe47a" />
      </svg>
    </div>
  );
}

function PlayerLevel({ level }: { level: Game["level"] }) {
  return (
    <section className="level-card" aria-label="Training level">
      <Crest />
      <p className="eyebrow text-highlight flex items-center gap-2">
        <Zap size={15} fill="currentColor" aria-hidden="true" /> Player level
      </p>
      <h2 className="numeral level-value">
        Level <span>{String(level.level).padStart(2, "0")}</span>
      </h2>
      <p className="text-ink/90 mt-2 text-sm font-semibold">
        {level.rank}{" "}
        <span className="text-muted font-normal">
          {" "}
          / {level.totalXp.toLocaleString()} total XP
        </span>
      </p>
      <div className="level-bar">
        <div className="mb-2 flex justify-between gap-2 text-xs">
          <span className="text-muted font-semibold">Next level</span>
          <span className="text-highlight font-bold tabular-nums">
            {level.xpInLevel} / {level.xpPerLevel} XP
          </span>
        </div>
        <Meter
          label="XP toward next level"
          value={level.xpInLevel}
          max={level.xpPerLevel}
        />
      </div>
    </section>
  );
}

function TodayWorkout({
  calendar,
  resume,
  hasPlans,
}: {
  calendar: Game["calendar"];
  resume: boolean;
  hasPlans: boolean;
}) {
  const { quest, todayWorkout } = calendar;
  const plan = useSchedulePlan(quest?.id);
  const title = quest?.name ?? (hasPlans ? "Rest day" : "Your first workout");
  const startLabel = resume ? "Resume workout" : "Start workout";
  return (
    <section className="panel today-card">
      {quest ? <Dumbbell aria-hidden="true" /> : <Moon aria-hidden="true" />}
      <div>
        <div className="panel-head">
          <p className="eyebrow text-primary flex items-center gap-2">
            <Target size={16} aria-hidden="true" /> Today&apos;s workout
          </p>
          <span className="chip chip-lit">
            {todayWorkout
              ? "Complete"
              : quest
                ? "On the plan"
                : hasPlans
                  ? "Recovery"
                  : "Get started"}
          </span>
        </div>
        <h2 className="mr-5 text-2xl leading-tight font-black tracking-[-.045em] break-words sm:text-3xl">
          {title}
        </h2>
        <p className="text-muted mt-2 max-w-[28ch] text-sm leading-relaxed">
          {quest
            ? [
                `${plan.exerciseCount} ${plan.exerciseCount === 1 ? "exercise" : "exercises"}`,
                `${plan.totalSets} ${plan.totalSets === 1 ? "set" : "sets"}`,
                plan.totalReps > 0 && `${plan.totalReps} reps`,
                plan.totalDuration > 0 &&
                  `${formatDuration(plan.totalDuration)} timed`,
              ]
                .filter(Boolean)
                .join(" · ")
            : hasPlans
              ? "Take time to recover. Rest days keep your streak intact."
              : "Build a weekly plan to give your training a starting point."}
        </p>
      </div>
      <div className="mt-5">
        {todayWorkout ? (
          <Link
            to="/progress"
            search={{ tab: "history", workout: todayWorkout.id }}
            className="button button-subtle"
          >
            <Check size={17} aria-hidden="true" /> View workout
          </Link>
        ) : quest ? (
          <Link
            to="/train"
            search={{ plan: quest.id, view: "session" }}
            className="button"
          >
            <Play size={15} fill="currentColor" aria-hidden="true" />{" "}
            {startLabel}
          </Link>
        ) : (
          <Link
            to="/train"
            search={hasPlans ? {} : { panel: "create" }}
            className={`button ${hasPlans ? "button-subtle" : ""}`}
          >
            {hasPlans ? "View training plan" : "Create a plan"}{" "}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}

function WeeklyQuest({ calendar }: { calendar: Game["calendar"] }) {
  const { completed, scheduled } = calendar.weekly;
  return (
    <section className="panel flex flex-col">
      <div className="title-stack">
        <span className="icon-tile">
          <Target size={19} aria-hidden="true" />
        </span>
        <div>
          <h2 className="section-title">Weekly quest</h2>
          <p className="text-muted mt-1 text-xs">Sunday to Saturday</p>
        </div>
      </div>
      <p className="numeral mt-5 text-4xl sm:text-5xl">
        <span className="text-highlight">{completed}</span>
        <span className="text-muted ml-1.5 text-2xl">/ {scheduled}</span>
      </p>
      <p className="text-muted mt-1.5 text-xs">
        {scheduled
          ? "Scheduled workouts complete"
          : "No workouts planned this week"}
      </p>
      <Meter
        label="Weekly quest progress"
        value={completed}
        max={scheduled}
        className="mt-3"
      />
      <ul className="mt-4 grid grid-cols-7 gap-1.5">
        {calendar.week.map((day) => {
          const planned = day.schedules.length > 0;
          const name = new Date(day.date).toLocaleDateString(undefined, {
            weekday: "short",
          });
          const label =
            day.status === "done"
              ? "Completed"
              : day.status === "missed"
                ? "Missed"
                : planned
                  ? "Scheduled"
                  : "Rest";
          return (
            <li
              key={day.date}
              title={`${name}: ${label}`}
              aria-label={`${name}: ${label}`}
              className="text-muted grid justify-items-center gap-1.5 text-xs"
            >
              <span aria-hidden="true">{name.slice(0, 2)}</span>
              <span
                className={`grid size-6 place-items-center rounded-md border ${day.status === "done" ? "activity-done" : day.status === "missed" ? "activity-missed" : planned ? "activity-ready" : "activity-rest"}`}
                aria-hidden="true"
              >
                {day.status === "done" ? (
                  <Check size={13} />
                ) : day.status === "missed" ? (
                  "×"
                ) : planned ? (
                  "·"
                ) : (
                  "–"
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <Link to="/train" className="inline-link mt-auto pt-1">
        View weekly plan <ChevronRight size={15} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function HomeScreen() {
  const { level, streak, calendar, achievements } = useGamification();
  const paused = useActiveSessions();
  const reminder = useMondayLogReminder(calendar.today);
  const settings = useSettings();
  const history = useWorkoutHistory();
  const stats = useWeeklyStats();
  const todayResume = paused.some(
    (session) => session.scheduleId === calendar.quest?.id,
  );
  const otherPaused = paused.filter(
    (session) =>
      session.scheduleName &&
      (calendar.todayWorkout || session.scheduleId !== calendar.quest?.id),
  );
  const achievementsCount = achievements.filter(
    ({ unlocked }) => unlocked,
  ).length;
  const reps = stats.reduce((sum, day) => sum + day.totalReps, 0);
  const volume = stats.reduce((sum, day) => sum + day.totalWeight, 0);

  return (
    <>
      <PageIntro
        eyebrow="Overview"
        title="Training HQ"
        description="A little stronger, one session at a time."
        actions={
          <span className="chip px-3 py-2">
            <CalendarDays size={15} aria-hidden="true" />
            {todayLabel.format(calendar.today)}
          </span>
        }
      />
      <div className="space-y-3.5 lg:space-y-4">
        <div className="dashboard-grid dashboard-hero">
          <PlayerLevel level={level} />
          <TodayWorkout
            calendar={calendar}
            resume={todayResume}
            hasPlans={calendar.week.some((day) => day.schedules.length > 0)}
          />
        </div>
        <section aria-label="Training milestones" className="streak-grid">
          {[
            { label: "Current streak", value: streak.current, icon: Flame },
            { label: "Longest streak", value: streak.longest, icon: Medal },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="panel streak-card">
              <span className="icon-tile">
                <Icon size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="eyebrow">{label}</p>
                <p className="numeral mt-1.5 text-2xl sm:text-3xl">
                  {value}{" "}
                  <span className="text-muted text-[.7rem] font-semibold tracking-normal">
                    {value === 1 ? "session" : "sessions"}
                  </span>
                </p>
              </div>
            </div>
          ))}
          <Link
            to="/progress"
            search={{ tab: "achievements" }}
            className="panel streak-card hover:border-primary/60 transition-colors"
          >
            <span className="icon-tile">
              <Trophy size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="eyebrow">Badges earned</p>
              <p className="numeral mt-1.5 text-2xl sm:text-3xl">
                {achievementsCount}{" "}
                <span className="text-muted text-[.7rem] font-semibold tracking-normal">
                  / {achievements.length}
                </span>
              </p>
            </div>
            <ChevronRight
              size={16}
              aria-hidden="true"
              className="text-muted ml-auto hidden shrink-0 sm:block"
            />
          </Link>
        </section>
        {otherPaused.length > 0 && (
          <section className="panel-flush">
            <h2 className="section-title px-4 pt-4">Paused workouts</h2>
            <ul className="list-rows">
              {otherPaused.map((session) => (
                <li key={session.id}>
                  <Link
                    to="/train"
                    search={{ plan: session.scheduleId, view: "session" }}
                    className="row row-link"
                  >
                    <span className="font-semibold break-words">
                      Resume {session.scheduleName}
                    </span>
                    <span className="text-highlight flex shrink-0 items-center gap-1 text-sm">
                      {formatElapsedTime(session.elapsedTime)}{" "}
                      <ChevronRight size={15} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="dashboard-grid dashboard-activity">
          <ActivityCalendar days={calendar.activity} today={calendar.today} />
          <WeeklyQuest calendar={calendar} />
        </div>
        {reminder.show && (
          <section className="panel">
            <h2 className="section-title">Monday check-in</h2>
            <div className="flex flex-wrap gap-x-4">
              {reminder.needsWeight && (
                <Link
                  to="/progress"
                  search={{ tab: "weight", panel: "log" }}
                  className="inline-link"
                >
                  Log your weight <ChevronRight size={14} aria-hidden="true" />
                </Link>
              )}
              {reminder.needsMeasurements && (
                <Link
                  to="/progress"
                  search={{ tab: "measurements", panel: "log" }}
                  className="inline-link"
                >
                  Log measurements <ChevronRight size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
          </section>
        )}
        <div className="dashboard-grid dashboard-hero">
          <NutritionSummary day={calendar.today} overview />
          <section className="panel">
            <div className="panel-head">
              <div className="title-stack">
                <span className="icon-tile">
                  <CircleGauge size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="section-title">This week in training</h2>
                  <p className="text-muted mt-1 text-xs">
                    Across all finished sessions
                  </p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="border-line bg-inset rounded-lg border p-3">
                <p className="numeral text-2xl">{reps.toLocaleString()}</p>
                <p className="text-muted mt-1 text-xs">Reps</p>
              </div>
              <div className="border-line bg-inset rounded-lg border p-3">
                <p className="numeral text-2xl">{formatVolume(volume)}</p>
                <p className="text-muted mt-1 text-xs">Lifting volume</p>
              </div>
            </div>
            <Link
              to="/progress"
              search={{ tab: "report" }}
              className="inline-link mt-2"
            >
              Training report <ChevronRight size={15} aria-hidden="true" />
            </Link>
          </section>
        </div>
        <section className="panel">
          <div className="panel-head mb-0">
            <div className="title-stack">
              <span className="icon-tile">
                <History size={19} aria-hidden="true" />
              </span>
              <h2 className="section-title">Recent workouts</h2>
            </div>
            <Link
              to="/progress"
              search={{ tab: "history" }}
              className="inline-link"
            >
              View history <ChevronRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {history.length ? (
            <ul className="list-rows">
              {history.slice(0, 3).map((workout) => (
                <li key={workout.id}>
                  <Link
                    to="/progress"
                    search={{ tab: "history", workout: workout.id }}
                    className="row row-link px-0"
                  >
                    <span className="min-w-0 font-semibold break-words">
                      {workout.scheduleName || "Workout"}
                      <span className="text-muted block text-xs font-normal">
                        {workout.numberOfSets} sets · {workout.totalReps} reps ·{" "}
                        {formatVolume(workout.totalVolume)}
                      </span>
                    </span>
                    <span className="text-muted shrink-0 text-xs">
                      {formatDuration(workout.durationSeconds ?? 0)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted mt-3 text-sm">
              Your finished workouts will show up here.
            </p>
          )}
        </section>
        {!settings.hasProfile && (
          <section className="panel flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="section-title">Set up your profile</h2>
              <p className="text-muted mt-1 text-sm">
                Calculate your nutrition targets and add your body metrics.
              </p>
            </div>
            <Link
              to="/settings"
              search={{ setup: true }}
              className="button button-subtle"
            >
              Profile setup <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        )}
      </div>
    </>
  );
}
