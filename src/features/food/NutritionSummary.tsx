import { Link } from "@tanstack/react-router";
import { ChevronRight, Utensils } from "lucide-react";
import { Meter } from "@/components/Interface";
import { useDailyTotals, useMealsForDay } from "@/hooks/store/food";
import { useNutritionTargets } from "@/hooks/store/weight";

export function NutritionSummary({
  day,
  overview = false,
}: {
  day: number;
  overview?: boolean;
}) {
  const totals = useDailyTotals(day);
  const target = useNutritionTargets();
  const meals = useMealsForDay(day).filter((meal) => meal.entries.length > 0);
  const difference = Math.round(target.calories - totals.calories);
  return (
    <section className="panel">
      <div className="panel-head">
        <div className="title-stack">
          <span className="icon-tile">
            <Utensils size={19} aria-hidden="true" />
          </span>
          <div>
            <h2 className="section-title">
              {overview ? "Today’s nutrition" : "Daily nutrition"}
            </h2>
            <p className="text-muted mt-1 text-xs">
              {meals.length
                ? `${meals.length} ${meals.length === 1 ? "meal" : "meals"} logged`
                : "No meals logged"}
            </p>
          </div>
        </div>
        {overview && (
          <Link to="/food" className="inline-link">
            Food journal <ChevronRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className="numeral text-highlight text-4xl">
          {Math.round(totals.calories).toLocaleString()}
        </p>
        <p className="text-muted text-sm">
          / {target.calories.toLocaleString()} kcal
        </p>
      </div>
      <p className="text-muted mt-1.5 text-xs">
        {Math.abs(difference).toLocaleString()} kcal{" "}
        {difference >= 0 ? "remaining" : "over target"}
      </p>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {(["protein", "carbs", "fats"] as const).map((key) => (
          <div key={key}>
            <p className="mb-1 text-xs font-semibold capitalize">{key}</p>
            <Meter
              label={key}
              value={totals[key]}
              max={target[key]}
              className="h-1.5"
            />
            <p className="text-muted mt-1.5 text-xs tabular-nums">
              {totals[key].toFixed(1)} / {target[key]} g
            </p>
          </div>
        ))}
      </div>
      {!!meals.length && (
        <ul className="list-rows mt-3">
          {meals.map((meal) => (
            <li
              key={meal.id}
              className="flex items-start justify-between gap-3 py-2 text-sm"
            >
              <div className="min-w-0">
                <p className="font-semibold capitalize">{meal.name}</p>
                <p className="text-muted text-xs break-words">
                  {meal.entries.map(({ foodName }) => foodName).join(", ")}
                </p>
              </div>
              <p className="text-muted shrink-0 text-xs">
                {Math.round(
                  meal.entries.reduce((sum, entry) => sum + entry.calories, 0),
                )}{" "}
                kcal
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
