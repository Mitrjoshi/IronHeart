import { store } from "@/store/schema";

export function downloadBackup() {
  const url = URL.createObjectURL(
    new Blob([store.getJson()], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `fitness-data-${new Date().toISOString().split("T")[0]}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function copyBackup() {
  return navigator.clipboard.writeText(store.getJson());
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

export function validateBackup(text: string) {
  const parsed: unknown = JSON.parse(text);
  if (
    !Array.isArray(parsed) ||
    parsed.length !== 2 ||
    !isObject(parsed[0]) ||
    !isObject(parsed[1])
  ) {
    throw new Error("Expected an Iron Heart JSON backup.");
  }
  for (const table of Object.values(parsed[0])) {
    if (!isObject(table) || !Object.values(table).every(isObject))
      throw new Error("Expected an Iron Heart JSON backup.");
  }
}

export function restoreBackup(text: string) {
  validateBackup(text);
  store.setJson(text);
}

export function resetTracker() {
  store.delTables();
}
