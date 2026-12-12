import { Check, Minus, Plus } from "lucide-react";
import type { SetEntry } from "@/hooks/store/activeSession";
import type { ExerciseType } from "@/hooks/store/excercise";
import { emptySet } from "./setValues";

export function SetEditor<T extends SetEntry>({
  name,
  type,
  sets,
  onChange,
  filled,
  hints,
}: {
  name: string;
  type: ExerciseType;
  sets: T[];
  onChange: (sets: T[]) => void;
  filled?: boolean[];
  hints?: string[];
}) {
  const fields =
    type === "duration"
      ? ([{ key: "duration", label: "Seconds" }] as const)
      : type === "bodyweight"
        ? ([{ key: "reps", label: "Reps" }] as const)
        : ([
            { key: "reps", label: "Reps" },
            { key: "weight", label: "Weight (kg)" },
          ] as const);

  return (
    <div className="space-y-2.5">
      <div
        className="text-muted flex items-center gap-2 text-center text-xs font-semibold"
        aria-hidden="true"
      >
        <span className="w-8 shrink-0">Set</span>
        {fields.map(({ key, label }) => (
          <span key={key} className="flex-1">
            {label}
          </span>
        ))}
        <span className="w-11" />
      </div>
      {sets.map((set, index) => (
        <div key={index}>
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-md font-mono text-xs ${filled?.[index] ? "bg-primary/15 text-highlight" : "bg-elevated text-muted"}`}
            >
              {filled?.[index] ? (
                <>
                  <Check size={15} aria-hidden="true" />
                  <span className="sr-only">Set {index + 1} filled</span>
                </>
              ) : (
                index + 1
              )}
            </span>
            {fields.map(({ key, label }) => (
              <input
                key={key}
                type="number"
                min={0}
                step="any"
                inputMode={key === "weight" ? "decimal" : "numeric"}
                aria-label={`${name}, set ${index + 1}, ${label}`}
                value={set[key]}
                placeholder="0"
                className="control flex-1 text-center tabular-nums"
                onChange={(event) =>
                  onChange(
                    sets.map((previous, row) =>
                      row === index
                        ? { ...previous, [key]: event.target.value }
                        : previous,
                    ),
                  )
                }
              />
            ))}
            <button
              type="button"
              className="icon-button"
              aria-label={`Remove set ${index + 1} from ${name}`}
              disabled={sets.length <= 1}
              onClick={() => onChange(sets.filter((_, row) => row !== index))}
            >
              <Minus size={16} aria-hidden="true" />
            </button>
          </div>
          {hints?.[index] && (
            <p className="text-muted mt-1 ml-10 text-xs">{hints[index]}</p>
          )}
        </div>
      ))}
      <button
        type="button"
        className="button button-subtle"
        onClick={() => onChange([...sets, emptySet() as T])}
      >
        <Plus size={16} aria-hidden="true" /> Add set
      </button>
    </div>
  );
}
