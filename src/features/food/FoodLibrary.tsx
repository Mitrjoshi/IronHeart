import { getRouteApi, Link } from "@tanstack/react-router";
import { ChevronRight, Search, Utensils } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/Interface";
import { Sheet } from "@/components/Sheet";
import { FOODS } from "@/constants/foods";
import { useCustomFoods } from "@/hooks/store/useCustomFoods";
import { FoodPortionForm } from "./FoodForms";
import { normalizeFood, type CatalogFood } from "./nutrition";

const route = getRouteApi("/food");
const batchSize = 24;

export function FoodLibrary() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const custom = useCustomFoods();
  const catalog = [...custom, ...FOODS];
  const query = search.search?.trim().toLowerCase() ?? "";
  const matches = catalog.filter((food) =>
    food.food_name.toLowerCase().includes(query),
  );
  const selected = search.food
    ? catalog.find((food) => food.food_code === search.food)
    : undefined;
  const close = () =>
    void navigate({
      search: (previous) => ({ ...previous, food: undefined }),
      replace: true,
    });
  return (
    <div className="space-y-4">
      <div className="panel">
        <label className="field">
          Search foods
          <span className="relative block">
            <Search
              size={18}
              className="text-muted pointer-events-none absolute top-3.5 left-3"
              aria-hidden="true"
            />
            <input
              className="control pl-10"
              type="search"
              value={search.search ?? ""}
              placeholder="Try banana, oats or chicken"
              onChange={(event) =>
                void navigate({
                  search: (previous) => ({
                    ...previous,
                    tab: "library",
                    search: event.target.value || undefined,
                  }),
                  replace: true,
                  resetScroll: false,
                })
              }
            />
          </span>
        </label>
        <p className="text-muted mt-2 text-xs" role="status">
          {matches.length.toLocaleString()} {query ? "matches" : "foods"} ·{" "}
          {custom.length} custom
        </p>
      </div>
      <FoodResults key={query} matches={matches} />
      {search.food && (
        <Sheet
          title={selected?.food_name ?? "Food not found"}
          description={
            selected
              ? `${selected.food_code} · ${normalizeFood(selected).servingLabel} per serving`
              : undefined
          }
          onClose={close}
        >
          {selected ? (
            <FoodPortionForm
              key={selected.food_code}
              food={selected}
              initialMeal={search.meal}
              onClose={close}
            />
          ) : (
            <EmptyState title="This food is no longer in the library." />
          )}
        </Sheet>
      )}
    </div>
  );
}

function FoodResults({ matches }: { matches: CatalogFood[] }) {
  const search = route.useSearch();
  const [visible, setVisible] = useState(batchSize);
  if (!matches.length)
    return (
      <EmptyState
        icon={<Search size={19} aria-hidden="true" />}
        title="No matching foods"
      >
        Try a different name or add a custom food.
      </EmptyState>
    );
  return (
    <>
      <ul className="panel-flush list-rows">
        {matches.slice(0, visible).map((food) => {
          const serving = normalizeFood(food);
          return (
            <li key={food.food_code}>
              <Link
                to="/food"
                search={{
                  ...search,
                  tab: "library",
                  food: food.food_code,
                  create: undefined,
                }}
                className="row row-link"
              >
                <span className="icon-tile icon-tile-neutral hidden sm:grid">
                  <Utensils size={16} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold break-words">
                    {food.food_name}{" "}
                    {food.customAmount != null && (
                      <span className="chip chip-lit ml-1">Custom</span>
                    )}
                  </p>
                  <p className="text-muted text-xs">
                    {serving.servingLabel} · {serving.protein.toFixed(1)} g P ·{" "}
                    {serving.carbs.toFixed(1)} g C · {serving.fats.toFixed(1)} g
                    F
                  </p>
                </div>
                <span className="text-highlight shrink-0 text-right text-sm font-bold tabular-nums">
                  {Math.round(serving.calories)}{" "}
                  <span className="text-muted text-xs font-normal">kcal</span>
                </span>
                <ChevronRight
                  size={16}
                  className="text-muted shrink-0"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
      {matches.length > visible && (
        <button
          className="button button-subtle"
          type="button"
          onClick={() => setVisible((value) => value + batchSize)}
        >
          Show more foods
        </button>
      )}
    </>
  );
}
