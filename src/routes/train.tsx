import { createFileRoute } from "@tanstack/react-router";
import { TrainScreen } from "@/features/train/TrainScreen";
import { searchChoice, searchText } from "@/lib/search";
import { DAYS } from "@/lib/weekdays";

type TrainSearch = {
  day?: string;
  plan?: string;
  view?: "session" | "complete";
  panel?: "create" | "edit" | "exercise" | "generator";
  exercise?: string;
  group?: string;
  q?: string;
  workout?: string;
};

export const Route = createFileRoute("/train")({
  validateSearch: (search: Record<string, unknown>): TrainSearch => ({
    day: searchChoice(search.day, DAYS),
    plan: searchText(search.plan),
    view: searchChoice(search.view, ["session", "complete"] as const),
    panel: searchChoice(search.panel, [
      "create",
      "edit",
      "exercise",
      "generator",
    ] as const),
    exercise: searchText(search.exercise),
    group: searchText(search.group),
    q: searchText(search.q),
    workout: searchText(search.workout),
  }),
  component: TrainScreen,
});
