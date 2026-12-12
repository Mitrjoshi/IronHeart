export function searchText(value: unknown): string | undefined {
  // TanStack's default codec can parse an unquoted numeric search term.
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return typeof value === "string" && value !== "" ? value : undefined;
}

export function searchChoice<T extends string>(
  value: unknown,
  choices: readonly T[],
): T | undefined {
  return choices.find((choice) => choice === value);
}
