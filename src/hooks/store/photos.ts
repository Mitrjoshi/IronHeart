import { useEffect, useRef, useState } from "react";
import { useRowIds, useTable } from "tinybase/ui-react";
import { v4 as uuid } from "uuid";
import { store } from "@/store/schema";

const database = "progress-photos";
const photoStore = "photos";

function openPhotos(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(database, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(photoStore))
        request.result.createObjectStore(photoStore);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withPhotos<T>(
  mode: IDBTransactionMode,
  run: (objectStore: IDBObjectStore) => IDBRequest<T>,
) {
  const db = await openPhotos();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(photoStore, mode);
      const request = run(transaction.objectStore(photoStore));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? request.error);
      transaction.onerror = () => reject(transaction.error ?? request.error);
    });
  } finally {
    db.close();
  }
}

export async function savePhoto(blob: Blob) {
  const id = uuid();
  await withPhotos("readwrite", (photos) => photos.put(blob, id));
  store.setRow("photos", id, { loggedAt: Date.now(), note: "" });
}

export async function deletePhoto(id: string) {
  await withPhotos("readwrite", (photos) => photos.delete(id));
  store.delRow("photos", id);
}

export function savePhotoNote(id: string, note: string) {
  if (store.hasRow("photos", id)) store.setCell("photos", id, "note", note);
}

export function usePhotos() {
  const table = useTable("photos", store);
  return Object.entries(table)
    .map(([id, row]) => ({
      id,
      loggedAt: Number(row.loggedAt) || 0,
      note: String(row.note ?? ""),
    }))
    .sort((a, b) => b.loggedAt - a.loggedAt);
}

export function usePhotoPreviews() {
  const ids = useRowIds("photos", store);
  const cache = useRef<Record<string, string | null>>({});
  const [previews, setPreviews] = useState<Record<string, string | null>>({});

  useEffect(() => {
    let active = true;
    const current = cache.current;
    const visible = new Set(ids);
    for (const [id, url] of Object.entries(current)) {
      if (visible.has(id)) continue;
      if (url) URL.revokeObjectURL(url);
      delete current[id];
    }
    const missing = ids.filter((id) => !(id in current));
    void Promise.all(
      missing.map(async (id) => {
        try {
          const blob = await withPhotos<unknown>("readonly", (photos) =>
            photos.get(id),
          );
          if (active)
            current[id] =
              blob instanceof Blob ? URL.createObjectURL(blob) : null;
        } catch {
          if (active) current[id] = null;
        }
      }),
    ).then(() => {
      if (active) setPreviews({ ...current });
    });
    return () => {
      active = false;
    };
  }, [ids]);

  useEffect(
    () => () => {
      Object.values(cache.current).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
      cache.current = {};
    },
    [],
  );

  return previews;
}
