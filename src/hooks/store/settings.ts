import { store } from "@/store/schema";
import { useRow } from "tinybase/ui-react";

export const useSettings = () => {
  const row = useRow("settings", "user", store);

  return {
    weightUnit: (row.weightUnit as "kg" | "lbs") || "kg",
    theme: (row.theme as "light" | "dark" | "system") || "system",
    height: (row.height as number) || 0,
    age: (row.age as number) || 0,
    targetWeight: (row.targetWeight as number) || 0,
    hasProfile: Boolean(row.targetCalories),
  };
};

export const useUpdateSettings = () => {
  return (
    settings: Partial<{
      weightUnit: "kg" | "lbs";
      theme: "light" | "dark" | "system";
      height: number;
      age: number;
      targetWeight: number;
    }>,
  ) => {
    store.setPartialRow("settings", "user", settings);
  };
};

export function saveProfileSetup(input: {
  height: number;
  age: number;
  targetWeight: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFats: number;
}) {
  store.setPartialRow("settings", "user", {
    weightUnit: store.getCell("settings", "user", "weightUnit") || "kg",
    theme: store.getCell("settings", "user", "theme") || "system",
    ...input,
  });
}
