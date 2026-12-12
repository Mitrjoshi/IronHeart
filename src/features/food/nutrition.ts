import type { FoodItem } from "@/constants/foods";
import type { MealName } from "@/hooks/store/food";

export const meals: MealName[] = ["breakfast", "lunch", "dinner", "snack"];
export const macroLabels = [
  { key: "calories", label: "Calories", unit: "kcal" },
  { key: "protein", label: "Protein", unit: "g" },
  { key: "carbs", label: "Carbs", unit: "g" },
  { key: "fats", label: "Fats", unit: "g" },
] as const;

export type CatalogFood = FoodItem & { customAmount?: number };

export function normalizeFood(food: CatalogFood) {
  const energy = food.energy_kcal ?? 0;
  const ratio =
    food.customAmount != null
      ? food.customAmount / 100
      : food.unit_serving_energy_kcal && energy > 0
        ? food.unit_serving_energy_kcal / energy
        : 1;
  const unit = food.servings_unit || "g";
  const quantity = food.customAmount ?? Math.round(100 * ratio);
  const exactUnit = unit.trim().toLowerCase();
  const liquid = /(?:^|\s)(?:ml|l|glass|cup)(?:\s|$)/.test(exactUnit);
  const measured = /^(g|gram|kg|ml|l)$/.test(exactUnit);
  const measure = liquid ? "ml" : "g";
  const servingLabel =
    food.customAmount != null || measured
      ? `${quantity} ${unit}`
      : liquid && !/\d/.test(unit)
        ? `${unit} (about ${quantity} ${measure})`
        : unit;

  return {
    unit,
    quantity,
    servingLabel,
    calories: food.unit_serving_energy_kcal ?? energy * ratio,
    protein: food.unit_serving_protein_g ?? (food.protein_g ?? 0) * ratio,
    carbs: food.unit_serving_carb_g ?? (food.carb_g ?? 0) * ratio,
    fats: food.unit_serving_fat_g ?? (food.fat_g ?? 0) * ratio,
  };
}

export function scaleMacros(
  serving: ReturnType<typeof normalizeFood>,
  factor: number,
) {
  return {
    calories: serving.calories * factor,
    protein: serving.protein * factor,
    carbs: serving.carbs * factor,
    fats: serving.fats * factor,
  };
}

export function caloriesFromMacros(
  protein: number,
  carbs: number,
  fats: number,
) {
  return Math.round(protein * 4 + carbs * 4 + fats * 9);
}

export function toCustomFood(
  name: string,
  unit: string,
  amount: number,
  calories: number,
  protein: number,
  carbs: number,
  fats: number,
  fibre: number,
) {
  const factor = 100 / amount;
  return {
    food_name: name,
    servings_unit: unit,
    per_amount: amount,
    energy_kcal: Math.round(calories * factor),
    protein_g: protein * factor,
    carb_g: carbs * factor,
    fat_g: fats * factor,
    fibre_g: fibre * factor,
  };
}

type Nutrient = [
  label: string,
  key: keyof FoodItem,
  unit: string,
  precision?: number,
];
export const micronutrients = {
  Fats: [
    ["Saturated fat", "unit_serving_sfa_mg", "mg"],
    ["Monounsaturated fat", "unit_serving_mufa_mg", "mg"],
    ["Polyunsaturated fat", "unit_serving_pufa_mg", "mg"],
    ["Cholesterol", "unit_serving_cholesterol_mg", "mg"],
    ["Fibre", "unit_serving_fibre_g", "g"],
  ],
  Minerals: [
    ["Calcium", "unit_serving_calcium_mg", "mg"],
    ["Phosphorus", "unit_serving_phosphorus_mg", "mg"],
    ["Magnesium", "unit_serving_magnesium_mg", "mg", 2],
    ["Sodium", "unit_serving_sodium_mg", "mg", 2],
    ["Potassium", "unit_serving_potassium_mg", "mg", 2],
    ["Iron", "unit_serving_iron_mg", "mg", 3],
    ["Zinc", "unit_serving_zinc_mg", "mg", 3],
    ["Copper", "unit_serving_copper_mg", "mg", 3],
    ["Selenium", "unit_serving_selenium_ug", "µg", 3],
  ],
  Vitamins: [
    ["Vitamin C", "unit_serving_vitc_mg", "mg", 3],
    ["Vitamin E", "unit_serving_vite_mg", "mg", 3],
    ["Vitamin K1", "unit_serving_vitk1_ug", "µg", 4],
    ["Folate (B9)", "unit_serving_folate_ug", "µg", 2],
    ["Vitamin B1", "unit_serving_vitb1_mg", "mg", 4],
    ["Vitamin B2", "unit_serving_vitb2_mg", "mg", 4],
    ["Vitamin B6", "unit_serving_vitb6_mg", "mg", 3],
    ["Biotin (B7)", "unit_serving_vitb7_ug", "µg", 3],
    ["Carotenoids", "unit_serving_carotenoids_ug", "µg"],
  ],
} satisfies Record<string, Nutrient[]>;
