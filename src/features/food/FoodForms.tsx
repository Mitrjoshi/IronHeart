import { Minus, Plus, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { ConfirmSheet } from "@/components/Sheet";
import { Metrics } from "@/components/Interface";
import {
  useAddFoodEntry,
  useGetOrCreateMeal,
  type MealName,
} from "@/hooks/store/food";
import {
  useAddCustomFood,
  useDeleteCustomFood,
} from "@/hooks/store/useCustomFoods";
import { capitalize } from "@/utils";
import {
  caloriesFromMacros,
  macroLabels,
  meals,
  micronutrients,
  normalizeFood,
  scaleMacros,
  toCustomFood,
  type CatalogFood,
} from "./nutrition";

export function FoodPortionForm({
  food,
  initialMeal,
  onClose,
}: {
  food: CatalogFood;
  initialMeal?: MealName;
  onClose: () => void;
}) {
  const serving = normalizeFood(food);
  const add = useAddFoodEntry();
  const mealId = useGetOrCreateMeal();
  const deleteFood = useDeleteCustomFood();
  const [meal, setMeal] = useState(initialMeal ?? "breakfast");
  const [servings, setServings] = useState("1");
  const [micro, setMicro] = useState<keyof typeof micronutrients>("Fats");
  const [confirm, setConfirm] = useState(false);
  const quantity = Number(servings);
  const scaled = scaleMacros(serving, Number.isFinite(quantity) ? quantity : 0);
  return (
    <div className="space-y-4">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!Number.isFinite(quantity) || quantity < 0.5) return;
          add({
            mealId: mealId(meal),
            foodCode: food.food_code,
            foodName: food.food_name,
            quantity: serving.quantity * quantity,
            unit: serving.unit,
            ...scaled,
          });
          toast.success(`Added to ${meal}`);
          onClose();
        }}
      >
        <label className="field">
          Log to today’s meal
          <select
            className="control"
            value={meal}
            onChange={(event) => setMeal(event.target.value as MealName)}
          >
            {meals.map((name) => (
              <option key={name} value={name}>
                {capitalize(name)}
              </option>
            ))}
          </select>
        </label>
        <div className="field">
          <label htmlFor="portion-quantity">
            Servings{" "}
            <span className="font-normal">
              · {serving.servingLabel} per serving
            </span>
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              className="icon-button"
              aria-label="Decrease servings"
              disabled={quantity <= 0.5}
              onClick={() => setServings(String(Math.max(0.5, quantity - 0.5)))}
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <input
              className="control text-center tabular-nums"
              id="portion-quantity"
              type="number"
              inputMode="decimal"
              min={0.5}
              step="any"
              value={servings}
              onChange={(event) => setServings(event.target.value)}
              required
            />
            <button
              type="button"
              className="icon-button"
              aria-label="Increase servings"
              onClick={() => setServings(String(quantity + 0.5))}
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <Metrics
          items={macroLabels.map(({ key, label, unit }) => ({
            label,
            value: `${scaled[key].toFixed(key === "calories" ? 0 : 1)} ${unit}`,
          }))}
        />
        <button type="submit" className="button w-full">
          <Plus size={17} aria-hidden="true" /> Add to {meal}
        </button>
      </form>
      <section className="panel">
        <h3 className="section-title">Micronutrients</h3>
        <p className="text-muted mt-1 mb-3 text-sm">Values per serving.</p>
        <div className="tab-strip" aria-label="Nutrient group">
          {(Object.keys(micronutrients) as (keyof typeof micronutrients)[]).map(
            (section) => (
              <button
                key={section}
                type="button"
                className="tab-link"
                aria-pressed={section === micro}
                onClick={() => setMicro(section)}
              >
                {section}
              </button>
            ),
          )}
        </div>
        <dl className="list-rows">
          {micronutrients[micro].map(([label, key, unit, precision]) => (
            <div
              key={key}
              className="flex items-baseline justify-between gap-2 py-2 text-sm"
            >
              <dt className="text-muted">{label}</dt>
              <dd className="tabular-nums">
                {typeof food[key] === "number"
                  ? `${food[key].toFixed(precision ?? 1)} ${unit}`
                  : "Not listed"}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      {food.food_code.startsWith("CUSTOM_") && (
        <button
          type="button"
          className="button button-danger"
          onClick={() => setConfirm(true)}
        >
          <Trash2 size={16} aria-hidden="true" /> Delete custom food
        </button>
      )}
      {confirm && (
        <ConfirmSheet
          title={`Delete ${food.food_name}?`}
          description="This removes it from the library. Previously logged servings stay in your journal."
          action="Delete food"
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            deleteFood(food.food_code);
            onClose();
          }}
        />
      )}
    </div>
  );
}

const units = ["g", "ml", "piece", "cup", "tbsp", "tsp", "slice"];
const emptyMacros = { protein: "", carbs: "", fats: "", fibre: "" };

export function CustomFoodForm({ onClose }: { onClose: () => void }) {
  const add = useAddCustomFood();
  const unitOptions = useId();
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("g");
  const [amount, setAmount] = useState("100");
  const [macros, setMacros] = useState(emptyMacros);
  const [manual, setManual] = useState<string>();
  const calculated = caloriesFromMacros(
    Number(macros.protein),
    Number(macros.carbs),
    Number(macros.fats),
  );
  const calories =
    manual ?? (Object.values(macros).some(Boolean) ? String(calculated) : "");
  const valid = Boolean(
    name.trim() &&
    unit.trim() &&
    Number(amount) > 0 &&
    calories !== "" &&
    macros.protein !== "" &&
    macros.carbs !== "" &&
    macros.fats !== "",
  );

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        add(
          toCustomFood(
            name.trim(),
            unit.trim(),
            Number(amount),
            Number(calories),
            Number(macros.protein),
            Number(macros.carbs),
            Number(macros.fats),
            Number(macros.fibre),
          ),
        );
        toast.success("Custom food added");
        onClose();
      }}
    >
      <label className="field">
        Food name
        <input
          className="control"
          placeholder="Homemade granola"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="field">
          Serving amount
          <input
            className="control"
            type="number"
            min={0.01}
            step="any"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <label className="field">
          Unit
          <input
            className="control"
            list={unitOptions}
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            required
          />
        </label>
        <datalist id={unitOptions}>
          {units.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </div>
      <fieldset className="panel">
        <legend className="eyebrow px-1">Nutrition per serving</legend>
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(macros) as (keyof typeof macros)[]).map((macro) => (
            <label key={macro} className="field capitalize">
              {macro} (g{macro === "fibre" ? ", optional" : ""})
              <input
                type="number"
                min={0}
                step="any"
                inputMode="decimal"
                className="control"
                placeholder="0"
                required={macro !== "fibre"}
                value={macros[macro]}
                onChange={(event) =>
                  setMacros({ ...macros, [macro]: event.target.value })
                }
              />
            </label>
          ))}
        </div>
        <label className="field mt-3">
          Calories (kcal)
          <input
            type="number"
            min={0}
            step="any"
            className="control"
            value={calories}
            onChange={(event) => setManual(event.target.value)}
            required
          />
        </label>
        {manual === undefined ? (
          <p className="text-muted mt-2 text-xs">
            Calculated from your macros. Type a value to override it.
          </p>
        ) : (
          <button
            type="button"
            className="inline-link"
            onClick={() => setManual(undefined)}
          >
            Reset to auto calculation
          </button>
        )}
      </fieldset>
      {valid && (
        <section className="border-primary/25 bg-primary/6 rounded-lg border p-3">
          <p className="eyebrow text-primary">Preview</p>
          <p className="mt-1 font-bold break-words">{name}</p>
          <p className="text-muted text-xs">
            {calories} kcal per {amount} {unit} · {macros.protein} g protein ·{" "}
            {macros.carbs} g carbs · {macros.fats} g fats
            {macros.fibre && ` · ${macros.fibre} g fibre`}
          </p>
        </section>
      )}
      <button type="submit" className="button" disabled={!valid}>
        Save custom food
      </button>
    </form>
  );
}
