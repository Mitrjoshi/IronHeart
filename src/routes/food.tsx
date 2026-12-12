import { createFileRoute } from "@tanstack/react-router";
import { FoodScreen } from "@/features/food/FoodScreen";
import { searchChoice, searchText } from "@/lib/search";

type FoodSearch = {
  tab?: "journal" | "library";
  meal?: "breakfast" | "lunch" | "dinner" | "snack";
  date?: string;
  search?: string;
  food?: string;
  create?: true;
};

export const Route = createFileRoute("/food")({
  validateSearch: (search: Record<string, unknown>): FoodSearch => ({
    tab: searchChoice(search.tab, ["journal", "library"] as const),
    meal: searchChoice(search.meal, [
      "breakfast",
      "lunch",
      "dinner",
      "snack",
    ] as const),
    date: searchText(search.date),
    search: searchText(search.search),
    food: searchText(search.food),
    create: search.create === true ? true : undefined,
  }),
  component: FoodScreen,
});
