import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { searchText } from "@/lib/search";

export const Route = createFileRoute("/$")({
  beforeLoad: ({ params, location }) => {
    const parts = (params._splat ?? "").split("/").filter(Boolean);
    const [area, id, action, detail] = parts;
    const replace = true;
    const legacySearch: Record<string, unknown> = location.search;

    if (area === "schedule" && parts.length <= 4) {
      if (!id || id === "create") {
        throw redirect({
          to: "/train",
          search: { panel: id ? "create" : undefined },
          replace,
        });
      }

      switch (action) {
        case "start":
          throw redirect({
            to: "/train",
            search: { plan: id, view: "session" },
            replace,
          });
        case "summary":
          throw redirect({
            to: "/train",
            search: {
              plan: id,
              view: "complete",
              workout: searchText(legacySearch.workoutId),
            },
            replace,
          });
        case "ai":
          throw redirect({
            to: "/train",
            search: { plan: id, panel: "generator" },
            replace,
          });
        case "edit":
          throw redirect({
            to: "/train",
            search: { plan: id, panel: "edit" },
            replace,
          });
        case "excercise":
          throw redirect({
            to: "/train",
            search: { plan: id, panel: "exercise", exercise: detail },
            replace,
          });
        case undefined:
          throw redirect({ to: "/train", search: { plan: id }, replace });
      }
    }

    if (area === "food" && id && parts.length === 2) {
      if (id === "logged")
        throw redirect({ to: "/food", search: { tab: "journal" }, replace });
      throw redirect({
        to: "/food",
        search: {
          tab: "library",
          create: id === "add" ? true : undefined,
          food: id === "add" ? undefined : id,
          search: searchText(legacySearch.search),
        },
        replace,
      });
    }
    if (area === "history" && parts.length <= 2)
      throw redirect({
        to: "/progress",
        search: { tab: "history", workout: id },
        replace,
      });
    if (
      area === "measurements" &&
      (!id || id === "gallery") &&
      parts.length <= 2
    ) {
      throw redirect({
        to: "/progress",
        search: { tab: "measurements", view: id ? "photos" : undefined },
        replace,
      });
    }
    if (area === "report" && !id)
      throw redirect({ to: "/progress", search: { tab: "report" }, replace });
    if (area === "achievements" && !id)
      throw redirect({
        to: "/progress",
        search: { tab: "achievements" },
        replace,
      });
    if (area === "profile" && !id)
      throw redirect({ to: "/progress", search: { tab: "weight" }, replace });
    if (area === "profile" && id === "settings" && parts.length === 2)
      throw redirect({ to: "/settings", replace });
    if (area === "onboarding" && !id)
      throw redirect({ to: "/settings", search: { setup: true }, replace });
    throw notFound();
  },
});
