import type { SetEntry } from "@/hooks/store/activeSession";

export const emptySet = (): SetEntry => ({
  reps: "",
  weight: "",
  duration: "",
});

export function setNumbers({ reps, weight, duration }: SetEntry) {
  const positiveNumber = (value: string) =>
    Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
  return {
    reps: positiveNumber(reps),
    weight: positiveNumber(weight),
    duration: positiveNumber(duration),
  };
}

export function setStrings(set: {
  reps: number;
  weight: number;
  duration: number;
}) {
  return {
    reps: set.reps ? String(set.reps) : "",
    weight: set.weight ? String(set.weight) : "",
    duration: set.duration ? String(set.duration) : "",
  };
}
