import { store } from "@/store/schema";
import { useMemo } from "react";
import { useTable } from "tinybase/ui-react";

export interface MondayLogReminder {
  isMonday: boolean;
  needsWeight: boolean;
  needsMeasurements: boolean;
  /** true when it's Monday and at least one thing is still unlogged */
  show: boolean;
}

export const useMondayLogReminder = (todayStart: number): MondayLogReminder => {
  const weights = useTable("weights", store);
  const measurements = useTable("measurements", store);

  return useMemo(() => {
    const monday = new Date(todayStart).getDay() === 1;
    const tomorrow = new Date(todayStart);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const isToday = (loggedAt: number) =>
      loggedAt >= todayStart && loggedAt < tomorrow.getTime();

    const weightLoggedToday = Object.values(weights).some((row) =>
      isToday(Number(row.loggedAt)),
    );

    const measurementsLoggedToday = Object.values(measurements).some((row) =>
      isToday(Number(row.loggedAt)),
    );

    const needsWeight = monday && !weightLoggedToday;
    const needsMeasurements = monday && !measurementsLoggedToday;

    return {
      isMonday: monday,
      needsWeight,
      needsMeasurements,
      show: needsWeight || needsMeasurements,
    };
  }, [todayStart, weights, measurements]);
};
