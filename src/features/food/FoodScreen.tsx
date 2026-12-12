import { getRouteApi, Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Utensils,
} from "lucide-react";
import { lazy, Suspense, useState } from "react";
import {
  EmptyState,
  Loading,
  Metrics,
  PageIntro,
} from "@/components/Interface";
import { ConfirmSheet, Sheet } from "@/components/Sheet";
import { shiftDay } from "@/features/gamification/calendar";
import { useLocalDay } from "@/features/gamification/useGamification";
import {
  useDeleteFoodEntry,
  useMealEntriesByType,
  useMealTotals,
  type FoodEntry,
} from "@/hooks/store/food";
import { capitalize, dateInputValue, parseLocalDate } from "@/utils";
import { CustomFoodForm } from "./FoodForms";
import { NutritionSummary } from "./NutritionSummary";
import { macroLabels, meals } from "./nutrition";

const route = getRouteApi("/food");
const FoodLibrary = lazy(() =>
  import("./FoodLibrary").then((module) => ({ default: module.FoodLibrary })),
);

export function FoodScreen() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const tab =
    search.tab ?? (search.search || search.food ? "library" : "journal");
  const library = {
    tab: "library" as const,
    search: search.search,
    meal: search.meal,
    date: search.date,
  };
  const journal = {
    tab: "journal" as const,
    date: search.date,
    meal: search.meal,
    search: search.search,
  };
  return (
    <>
      <PageIntro
        eyebrow="Fuel & recovery"
        title="Food"
        description="Log your meals and see your nutrition at a glance."
        actions={
          tab === "journal" ? (
            <Link to="/food" search={library} className="button">
              <Plus size={18} aria-hidden="true" /> Log food
            </Link>
          ) : (
            <Link
              to="/food"
              search={{ ...library, create: true }}
              className="button"
            >
              <Plus size={18} aria-hidden="true" /> Custom food
            </Link>
          )
        }
      />
      <nav className="tab-strip" aria-label="Food views">
        <Link
          className="tab-link"
          to="/food"
          search={journal}
          aria-current={tab === "journal" ? "page" : undefined}
          activeOptions={{ includeSearch: true }}
        >
          Journal
        </Link>
        <Link
          className="tab-link"
          to="/food"
          search={library}
          aria-current={tab === "library" ? "page" : undefined}
          activeOptions={{ includeSearch: true }}
        >
          Food library
        </Link>
      </nav>
      {tab === "journal" ? (
        <FoodJournal />
      ) : (
        <Suspense fallback={<Loading label="Loading food library…" />}>
          <FoodLibrary />
        </Suspense>
      )}
      {search.create && (
        <Sheet
          title="Create custom food"
          description="Use the values for one serving from your label or recipe."
          onClose={() => void navigate({ search: library, replace: true })}
        >
          <CustomFoodForm
            onClose={() =>
              void navigate({
                search: { ...library, search: undefined },
                replace: true,
              })
            }
          />
        </Sheet>
      )}
    </>
  );
}

function FoodJournal() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const today = useLocalDay();
  const day = parseLocalDate(search.date) ?? today;
  const meal = search.meal ?? "breakfast";
  const entries = useMealEntriesByType(meal, day);
  const totals = useMealTotals(meal, day);
  const deleteEntry = useDeleteFoodEntry();
  const [removing, setRemoving] = useState<FoodEntry>();
  function selectDate(timestamp?: number) {
    void navigate({
      search: (previous) => ({
        ...previous,
        tab: "journal",
        date:
          timestamp != null && timestamp !== today
            ? dateInputValue(timestamp)
            : undefined,
      }),
    });
  }

  return (
    <div className="space-y-4">
      <div className="panel flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="icon-button"
          aria-label="Previous day"
          onClick={() => selectDate(shiftDay(day, -1))}
        >
          <ChevronLeft size={19} aria-hidden="true" />
        </button>
        <input
          type="date"
          className="control w-auto max-w-full flex-1 sm:flex-none"
          aria-label="Journal date"
          value={dateInputValue(day)}
          onChange={(event) => {
            const next = parseLocalDate(event.target.value);
            if (next !== undefined) selectDate(next);
          }}
        />
        <button
          type="button"
          className="icon-button"
          aria-label="Next day"
          onClick={() => selectDate(shiftDay(day, 1))}
        >
          <ChevronRight size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="button button-quiet"
          onClick={() => selectDate(today)}
          disabled={day === today}
        >
          Today
        </button>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <NutritionSummary day={day} />
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 className="section-title">Meal breakdown</h2>
              <p className="text-muted mt-1 text-xs">
                {entries.length} {entries.length === 1 ? "item" : "items"}
              </p>
            </div>
            <Link
              to="/food"
              search={{ ...search, tab: "library", meal }}
              className="inline-link"
            >
              Log food <Plus size={15} aria-hidden="true" />
            </Link>
          </div>
          <nav className="tab-strip" aria-label="Meals">
            {meals.map((item) => (
              <Link
                key={item}
                to="/food"
                search={{ ...search, tab: "journal", meal: item }}
                className="tab-link"
                aria-current={meal === item ? "page" : undefined}
                activeOptions={{ includeSearch: true }}
              >
                {capitalize(item)}
              </Link>
            ))}
          </nav>
          {!!entries.length && (
            <Metrics
              className="mb-3"
              items={macroLabels.map(({ key, label, unit }) => ({
                label,
                value: `${totals[key].toFixed(key === "calories" ? 0 : 1)} ${unit}`,
              }))}
            />
          )}
          {entries.length ? (
            <ul className="list-rows">
              {entries.map((entry) => (
                <li key={entry.id} className="row px-0">
                  <div className="min-w-0">
                    <p className="font-bold break-words">{entry.foodName}</p>
                    <p className="text-muted text-xs">
                      {entry.calories.toFixed(0)} kcal ·{" "}
                      {entry.protein.toFixed(1)} g P · {entry.carbs.toFixed(1)}{" "}
                      g C · {entry.fats.toFixed(1)} g F
                    </p>
                  </div>
                  <button
                    type="button"
                    className="icon-button icon-button-danger"
                    aria-label={`Remove ${entry.foodName} from ${meal}`}
                    onClick={() => setRemoving(entry)}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Utensils size={19} aria-hidden="true" />}
              title={`No ${meal} logged`}
            >
              Entries for this meal and date will appear here.
            </EmptyState>
          )}
        </section>
      </div>
      {removing && (
        <ConfirmSheet
          title={`Remove ${removing.foodName}?`}
          description="This deletes the entry and updates your meal totals."
          action="Remove entry"
          onClose={() => setRemoving(undefined)}
          onConfirm={() => {
            deleteEntry(removing.id);
            setRemoving(undefined);
          }}
        />
      )}
    </div>
  );
}
