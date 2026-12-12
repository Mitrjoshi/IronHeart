import { createFileRoute } from "@tanstack/react-router";
import { SettingsScreen } from "@/features/settings/SettingsScreen";

export const Route = createFileRoute("/settings")({
  validateSearch: (search: Record<string, unknown>): { setup?: true } => ({
    setup: search.setup === true ? true : undefined,
  }),
  component: SettingsScreen,
});
