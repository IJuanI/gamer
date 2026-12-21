"use client";

/** Keeps the music track the user picked in the story editor, so it survives a reload. */
const DB = "gamer-story";
const STORE = "track";
const KEY = "current";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function saveTrack(file: File): Promise<void> {
  try {
    await run("readwrite", (s) => s.put({ blob: file, name: file.name, type: file.type }, KEY));
  } catch {
    // Storage unavailable or full: the track just won't be remembered.
  }
}

export async function loadTrack(): Promise<File | null> {
  try {
    const v = (await run("readonly", (s) => s.get(KEY))) as { blob: Blob; name: string; type: string } | undefined;
    return v ? new File([v.blob], v.name, { type: v.type }) : null;
  } catch {
    return null;
  }
}
