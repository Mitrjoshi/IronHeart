import { getRouteApi, Link } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Loading, PageIntro } from "@/components/Interface";
import { AchievementsPanel } from "./AchievementsPanel";
import { MeasurementsPanel, WeightPanel } from "./BodyProgress";
import { HistoryPanel } from "./HistoryPanel";
import { TrainingReport } from "./TrainingReport";

const route = getRouteApi("/progress");
const PhotoGallery = lazy(() =>
  import("./PhotoGallery").then((module) => ({ default: module.PhotoGallery })),
);
const tabs = [
  ["history", "History"],
  ["report", "Training report"],
  ["weight", "Weight"],
  ["measurements", "Measurements"],
  ["achievements", "Achievements"],
] as const;

export function ProgressScreen() {
  const search = route.useSearch();
  const tab = search.tab ?? "history";
  return (
    <>
      <PageIntro
        eyebrow="Your training record"
        title="Progress"
        description="Review your training, check-ins and milestones."
      />
      <nav className="tab-strip" aria-label="Progress views">
        {tabs.map(([id, label]) => (
          <Link
            key={id}
            to="/progress"
            search={tab === id ? { ...search, tab: id } : { tab: id }}
            className="tab-link"
            aria-current={tab === id ? "page" : undefined}
            activeOptions={{ includeSearch: true }}
          >
            {label}
          </Link>
        ))}
      </nav>
      {tab === "history" && <HistoryPanel />}
      {tab === "report" && <TrainingReport />}
      {tab === "achievements" && <AchievementsPanel />}
      {tab === "weight" && <WeightPanel />}
      {tab === "measurements" &&
        (search.view === "photos" ? (
          <Suspense fallback={<Loading label="Loading photos…" />}>
            <PhotoGallery />
          </Suspense>
        ) : (
          <MeasurementsPanel />
        ))}
    </>
  );
}
