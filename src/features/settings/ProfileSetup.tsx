import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { Meter, Metrics } from "@/components/Interface";
import { saveProfileSetup, useSettings } from "@/hooks/store/settings";
import { useWeightInsights } from "@/hooks/store/weight";
import {
  activityOptions,
  bmiCategory,
  calculateTargets,
  goalOptions,
  type Sex,
} from "./nutritionTargets";

const prompts = [
  [
    "Which sex should the estimate use?",
    "The energy calculation uses different base rates.",
  ],
  ["How old are you?", "Enter your age in years."],
  ["How tall are you?", "Enter your height in centimeters."],
  ["What is your current weight?", "This is used for the calculation only."],
  ["What is your target weight?", "This is used to estimate time to target."],
  ["How active are you?", "Pick the option closest to a typical week."],
  [
    "What is your main goal?",
    "This adjusts the estimate relative to maintenance.",
  ],
] as const;

export function ProfileSetup({ onSave }: { onSave: () => void }) {
  const settings = useSettings();
  const weightInsights = useWeightInsights();
  const [step, setStep] = useState(0);
  const [sex, setSex] = useState<Sex>();
  const [age, setAge] = useState(String(settings.age || 25));
  const [height, setHeight] = useState(String(settings.height || 170));
  const [weight, setWeight] = useState(
    String(weightInsights?.latest.value || 70),
  );
  const [target, setTarget] = useState(String(settings.targetWeight || 65));
  const [activity, setActivity] = useState<number>();
  const [goal, setGoal] = useState<(typeof goalOptions)[number]>();

  const fields = [
    {
      label: "Age (years)",
      value: age,
      onChange: setAge,
      min: 10,
      max: 100,
      step: 1,
    },
    {
      label: "Height (cm)",
      value: height,
      onChange: setHeight,
      min: 100,
      max: 250,
      step: 1,
    },
    {
      label: "Current weight (kg)",
      value: weight,
      onChange: setWeight,
      min: 30,
      max: 300,
      step: "any",
    },
    {
      label: "Target weight (kg)",
      value: target,
      onChange: setTarget,
      min: 30,
      max: 300,
      step: "any",
    },
  ];
  const field = fields[step - 1];
  const result =
    step === prompts.length && sex && activity && goal
      ? calculateTargets(
          sex,
          Number(age),
          Number(height),
          Number(weight),
          Number(target),
          activity,
          goal,
        )
      : undefined;
  const disabled =
    (step === 0 && !sex) || (step === 5 && !activity) || (step === 6 && !goal);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (disabled) return;
        if (!result) {
          setStep((current) => current + 1);
          return;
        }
        saveProfileSetup({
          height: Number(height),
          age: Number(age),
          targetWeight: Number(target),
          targetCalories: result.calories,
          targetProtein: result.protein,
          targetCarbs: result.carbs,
          targetFats: result.fats,
        });
        onSave();
      }}
    >
      <Meter label="Profile setup progress" value={step} max={prompts.length} />
      {result ? (
        <div className="space-y-3">
          <div className="level-card">
            <p className="eyebrow text-highlight">Daily estimate</p>
            <p className="numeral mt-3 text-5xl">
              {result.calories.toLocaleString()}{" "}
              <span className="text-muted text-xl">kcal</span>
            </p>
          </div>
          <Metrics
            items={[
              { label: "Protein", value: `${result.protein} g` },
              { label: "Carbs", value: `${result.carbs} g` },
              { label: "Fats", value: `${result.fats} g` },
              { label: "Maintenance", value: `${result.maintenance} kcal` },
            ]}
          />
          <p className="text-muted text-sm">
            BMI: {result.bmi.toFixed(1)} · {bmiCategory(result.bmi)}
          </p>
          {result.weeks > 0 && (
            <p className="text-muted text-sm">
              Estimated time to {target} kg:{" "}
              {result.weeks < 8
                ? `${Math.round(result.weeks)} weeks`
                : `${(result.weeks / 4.33).toFixed(1)} months`}
              .
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3" key={step}>
          <div aria-live="polite">
            <p className="eyebrow text-primary">
              Step {step + 1} of {prompts.length}
            </p>
            <h3 className="mt-1 text-xl font-bold">{prompts[step][0]}</h3>
            <p className="text-muted mt-1 text-sm">{prompts[step][1]}</p>
          </div>
          {step === 0 && (
            <div className="flex flex-wrap gap-2">
              {(["male", "female"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`button capitalize ${sex === option ? "" : "button-subtle"}`}
                  aria-pressed={sex === option}
                  onClick={() => setSex(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
          {field && (
            <label className="field">
              {field.label}
              <input
                className="control max-w-56"
                type="number"
                min={field.min}
                max={field.max}
                step={field.step}
                value={field.value}
                required
                onChange={(event) => field.onChange(event.target.value)}
              />
            </label>
          )}
          {step === 5 && (
            <div className="grid gap-2">
              {activityOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`button flex-wrap justify-between gap-y-1 ${activity === option.value ? "" : "button-subtle"}`}
                  aria-pressed={activity === option.value}
                  onClick={() => setActivity(option.value)}
                >
                  {option.label}
                  <span className="text-xs">{option.detail}</span>
                </button>
              ))}
            </div>
          )}
          {step === 6 && (
            <div className="flex flex-wrap gap-2">
              {goalOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`button ${goal === option ? "" : "button-subtle"}`}
                  aria-pressed={goal === option}
                  onClick={() => setGoal(option)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        {step > 0 && (
          <button
            type="button"
            className="button button-subtle"
            onClick={() => setStep((current) => current - 1)}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back
          </button>
        )}
        <button type="submit" className="button ml-auto" disabled={disabled}>
          {result ? (
            <>
              <Check size={16} aria-hidden="true" /> Save profile
            </>
          ) : (
            <>
              {step === 6 ? "Calculate" : "Continue"}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
