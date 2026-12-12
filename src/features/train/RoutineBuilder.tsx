import { Shuffle, Sparkles } from "lucide-react";
import { useState } from "react";
import { addGeneratedRoutine } from "@/hooks/store/excercise";
import { generateRoutine, type GeneratedRoutine } from "./routine";

const options = [
  {
    label: "Muscle group",
    values: [
      ["chest", "Chest"],
      ["back", "Back"],
      ["shoulders", "Shoulders"],
      ["arms", "Arms"],
      ["legs", "Legs"],
      ["core", "Core"],
      ["cardio", "Cardio"],
    ],
  },
  {
    label: "Goal",
    values: [
      ["hypertrophy", "Hypertrophy"],
      ["strength", "Strength"],
      ["endurance", "Endurance"],
      ["fat_loss", "Fat loss"],
      ["maintenance", "Maintenance"],
    ],
  },
  {
    label: "Experience",
    values: [
      ["beginner", "Beginner"],
      ["intermediate", "Intermediate"],
      ["advanced", "Advanced"],
    ],
  },
  {
    label: "Equipment",
    values: [
      ["full_gym", "Full gym"],
      ["home_gym", "Home gym"],
      ["dumbbells", "Dumbbells"],
      ["bodyweight", "Bodyweight"],
    ],
  },
] as const;

export function RoutineBuilder({
  scheduleId,
  onSave,
}: {
  scheduleId: string;
  onSave: () => void;
}) {
  const [routine, setRoutine] = useState<GeneratedRoutine | null>();
  return (
    <div className="space-y-4">
      <form
        className="grid grid-cols-2 gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          const [group, goal, experience, equipment] = options.map(
            ({ label }) => String(values.get(label)),
          );
          setRoutine(generateRoutine(group, goal, experience, equipment));
        }}
        onChange={() => setRoutine(undefined)}
      >
        {options.map(({ label, values }) => (
          <label key={label} className="field">
            {label}
            <select
              name={label}
              className="control"
              defaultValue={
                label === "Experience" ? "intermediate" : values[0][0]
              }
            >
              {values.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button type="submit" className="button col-span-2">
          {routine ? (
            <Shuffle size={16} aria-hidden="true" />
          ) : (
            <Sparkles size={16} aria-hidden="true" />
          )}
          {routine ? "Regenerate routine" : "Generate routine"}
        </button>
      </form>
      {routine === null && (
        <p className="panel text-muted text-sm" role="status">
          No exercises match these options. Try a different muscle group or
          equipment.
        </p>
      )}
      {routine && (
        <div className="space-y-4">
          <div className="panel">
            <h3 className="section-title">Routine preview</h3>
            <p className="text-highlight mt-1 text-sm">
              {routine.exercises.length} exercises ·{" "}
              {routine.exercises.reduce(
                (sum, exercise) => sum + exercise.targetSets,
                0,
              )}{" "}
              sets
            </p>
            <p className="text-muted mt-1 text-sm">
              {routine.estimatedDuration} estimated · {routine.restBetweenSets}
            </p>
            <p className="text-muted mt-2 text-sm">{routine.hint}</p>
          </div>
          <ol className="panel-flush list-rows">
            {routine.exercises.map((exercise) => (
              <li key={exercise.id} className="row items-start">
                <div className="min-w-0">
                  <p className="font-semibold break-words">{exercise.name}</p>
                  <p className="text-muted text-xs leading-relaxed">
                    {exercise.coachNote}
                  </p>
                </div>
                <span className="chip chip-lit shrink-0 tabular-nums">
                  {exercise.targetSets} × {exercise.targetRepsMin}–
                  {exercise.targetRepsMax}{" "}
                  {exercise.type === "duration" ? "s" : "reps"}
                </span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="button w-full"
            onClick={() => {
              addGeneratedRoutine(scheduleId, routine.exercises);
              onSave();
            }}
          >
            Add to plan
          </button>
        </div>
      )}
    </div>
  );
}
