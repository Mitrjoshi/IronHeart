export type Sex = "male" | "female";
export const activityOptions = [
  { label: "Sedentary", detail: "Little regular exercise", value: 1.2 },
  { label: "Light", detail: "1–3 days a week", value: 1.375 },
  { label: "Moderate", detail: "3–5 days a week", value: 1.55 },
  { label: "Very active", detail: "6–7 days a week", value: 1.725 },
  { label: "Athlete", detail: "Physical job and training", value: 1.9 },
] as const;
export const goalOptions = [
  { label: "Lose weight", value: "lose", delta: -500 },
  { label: "Maintain", value: "maintain", delta: 0 },
  { label: "Build muscle", value: "gain", delta: 300 },
] as const;

export function bmiCategory(bmi: number) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy weight";
  return bmi < 30 ? "Overweight" : "Obese";
}

export function calculateTargets(
  sex: Sex,
  age: number,
  height: number,
  weight: number,
  target: number,
  activity: number,
  goal: (typeof goalOptions)[number],
) {
  const bmr =
    10 * weight + 6.25 * height - 5 * age + (sex === "female" ? -161 : 5);
  const maintenance = Math.round(bmr * activity);
  const calories = maintenance + goal.delta;
  const protein = Math.round(weight * 2);
  const fats = Math.round((calories * 0.25) / 9);
  const carbs = Math.round((calories - protein * 4 - fats * 9) / 4);
  const bmi = weight / (height / 100) ** 2;
  const weeks = goal.delta
    ? Math.abs(((target - weight) * 7700) / goal.delta)
    : 0;
  return { calories, protein, carbs, fats, bmi, weeks, maintenance };
}
