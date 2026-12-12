import { createFileRoute } from "@tanstack/react-router";
import { ProgressScreen } from "@/features/progress/ProgressScreen";
import { searchChoice, searchText } from "@/lib/search";

type ProgressSearch = {
  tab?: "weight" | "measurements" | "history" | "report" | "achievements";
  view?: "photos";
  group?: string;
  workout?: string;
  plan?: string;
  exercise?: string;
  panel?: "log";
  photo?: string;
};

export const Route = createFileRoute("/progress")({
  validateSearch: (search: Record<string, unknown>): ProgressSearch => ({
    tab: searchChoice(search.tab, [
      "weight",
      "measurements",
      "history",
      "report",
      "achievements",
    ] as const),
    view: searchChoice(search.view, ["photos"] as const),
    group: searchText(search.group),
    workout: searchText(search.workout),
    plan: searchText(search.plan),
    exercise: searchText(search.exercise),
    panel: searchChoice(search.panel, ["log"] as const),
    photo: searchText(search.photo),
  }),
  component: ProgressScreen,
});
