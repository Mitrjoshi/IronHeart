import { getRouteApi } from "@tanstack/react-router";
import { Library, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/Interface";
import { ConfirmSheet } from "@/components/Sheet";
import { Exercises } from "@/constants/excercises";
import {
  useAddExercise,
  useDeleteExercise,
  useExerciseById,
  useUpdateExercise,
  useUpdateExerciseMeta,
  type ExerciseType,
} from "@/hooks/store/excercise";
import type { SetEntry } from "@/hooks/store/activeSession";
import { capitalize } from "@/utils";
import { SetEditor } from "./SetEditor";
import { emptySet, setNumbers, setStrings } from "./setValues";

const route = getRouteApi("/train");
const groups = Object.keys(Exercises);
const library = Object.entries(Exercises).flatMap(([group, entries]) =>
  entries.map((entry) => ({ ...entry, group })),
);
type Exercise = ReturnType<typeof useExerciseById>;
type DraftSet = SetEntry & { id?: string };

export function ExerciseEditor({
  scheduleId,
  exerciseId,
  onClose,
}: {
  scheduleId: string;
  exerciseId?: string;
  onClose: () => void;
}) {
  const exercise = useExerciseById(exerciseId ?? "");
  if (exerciseId && exercise?.scheduleId !== scheduleId) {
    return (
      <EmptyState title="Exercise not found">
        <button type="button" className="inline-link" onClick={onClose}>
          Back to plan
        </button>
      </EmptyState>
    );
  }
  return (
    <ExerciseForm
      key={exerciseId ?? "new"}
      scheduleId={scheduleId}
      exercise={exercise}
      onClose={onClose}
    />
  );
}

function ExerciseForm({
  scheduleId,
  exercise,
  onClose,
}: {
  scheduleId: string;
  exercise: Exercise;
  onClose: () => void;
}) {
  const add = useAddExercise();
  const update = useUpdateExercise();
  const updateMeta = useUpdateExerciseMeta();
  const remove = useDeleteExercise();
  const [name, setName] = useState(exercise?.name ?? "");
  const [type, setType] = useState<ExerciseType>(exercise?.type ?? "weighted");
  const [initialSets] = useState<DraftSet[]>(() =>
    exercise?.sets.length
      ? exercise.sets.map((set) => ({ id: set.id, ...setStrings(set) }))
      : Array.from(
          { length: Math.min(exercise?.targetSets || 1, 100) },
          emptySet,
        ),
  );
  const [sets, setSets] = useState(initialSets);
  const [confirm, setConfirm] = useState(false);

  function selectType(next: ExerciseType) {
    if (next !== type) {
      setType(next);
      setSets([emptySet()]);
    }
  }

  return (
    <div className="space-y-4">
      {!exercise && (
        <ExerciseLibrary
          onSelect={(option) => {
            setName(option.name);
            selectType(option.type as ExerciseType);
          }}
        />
      )}
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          const data = sets.map((set) => ({ id: set.id, ...setNumbers(set) }));
          if (exercise && initialSets === sets)
            updateMeta(exercise.id, name.trim(), type);
          else if (exercise) update(exercise.id, name.trim(), type, data);
          else add(name.trim(), scheduleId, type, data);
          onClose();
        }}
      >
        <label className="field">
          Exercise name
          <input
            className="control"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Bench press"
            required
          />
        </label>
        <label className="field">
          Exercise type
          <select
            className="control"
            value={type}
            onChange={(event) => selectType(event.target.value as ExerciseType)}
          >
            <option value="weighted">Weighted</option>
            <option value="bodyweight">Bodyweight</option>
            <option value="duration">Timed</option>
          </select>
        </label>
        {exercise && type !== exercise.type && (
          <p className="text-muted text-sm">
            Changing the type starts a new set template.
          </p>
        )}
        <fieldset className="panel">
          <legend className="eyebrow px-1">Set template</legend>
          <SetEditor
            name={name || "Exercise"}
            type={type}
            sets={sets}
            onChange={setSets}
          />
        </fieldset>
        <div className="flex flex-wrap justify-between gap-2">
          <button className="button" type="submit" disabled={!name.trim()}>
            {exercise ? "Save exercise" : "Add exercise"}
          </button>
          {exercise && (
            <button
              className="button button-danger"
              type="button"
              onClick={() => setConfirm(true)}
            >
              <Trash2 size={16} aria-hidden="true" /> Delete exercise
            </button>
          )}
        </div>
      </form>
      {confirm && exercise && (
        <ConfirmSheet
          title={`Delete ${exercise.name}?`}
          description="This removes the exercise from the plan. Previously logged sets stay in workout history."
          action="Delete exercise"
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            remove(exercise.id);
            onClose();
          }}
        />
      )}
    </div>
  );
}

function ExerciseLibrary({
  onSelect,
}: {
  onSelect: (option: (typeof library)[number]) => void;
}) {
  const { group, q } = route.useSearch();
  const navigate = route.useNavigate();
  const [visible, setVisible] = useState(20);
  const query = q?.trim().toLowerCase() ?? "";
  const matches = library.filter(
    (entry) =>
      (!group || entry.group === group) &&
      entry.name.toLowerCase().includes(query),
  );
  return (
    <details className="panel" open={group || q ? true : undefined}>
      <summary className="flex min-h-11 items-center gap-2 font-semibold">
        <Library size={17} className="text-highlight" aria-hidden="true" />{" "}
        Browse exercise library
      </summary>
      <div className="mt-2 space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="field">
            Search exercises
            <input
              type="search"
              className="control"
              value={q ?? ""}
              onChange={(event) => {
                setVisible(20);
                void navigate({
                  search: (previous) => ({
                    ...previous,
                    q: event.target.value || undefined,
                  }),
                  replace: true,
                  resetScroll: false,
                });
              }}
            />
          </label>
          <label className="field">
            Muscle group
            <select
              className="control"
              value={group ?? ""}
              onChange={(event) => {
                setVisible(20);
                void navigate({
                  search: (previous) => ({
                    ...previous,
                    group: event.target.value || undefined,
                  }),
                  replace: true,
                  resetScroll: false,
                });
              }}
            >
              <option value="">All groups</option>
              {groups.map((item) => (
                <option key={item} value={item}>
                  {capitalize(item)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!matches.length ? (
          <p className="text-muted py-3 text-sm">No matching exercises.</p>
        ) : (
          <ul className="list-rows">
            {matches.slice(0, visible).map((option, index) => (
              <li key={`${option.group}-${index}`}>
                <button
                  className="row row-link px-0"
                  type="button"
                  onClick={() => onSelect(option)}
                >
                  <span className="min-w-0 text-sm font-semibold break-words">
                    {option.name}
                    <span className="text-muted block text-xs font-normal capitalize">
                      {option.group} · {option.type}
                    </span>
                  </span>
                  <Plus
                    size={18}
                    className="text-highlight shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
        {matches.length > visible && (
          <button
            type="button"
            className="button button-subtle"
            onClick={() => setVisible((count) => count + 20)}
          >
            Show more exercises
          </button>
        )}
      </div>
    </details>
  );
}
