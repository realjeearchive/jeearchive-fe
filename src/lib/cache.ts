import { get, set, del, keys } from "idb-keyval";

type Entry<T> = { savedAt: number; data: T };

export async function cacheGet<T>(key: string, maxAgeMs = 7 * 864e5): Promise<T | null> {
  const e = (await get(key).catch(() => null)) as Entry<T> | T | null;
  if (!e) return null;
  if (typeof e === "object" && e !== null && "savedAt" in e) {
    return Date.now() - (e as Entry<T>).savedAt > maxAgeMs ? null : (e as Entry<T>).data;
  }
  return e as T; // legacy un-wrapped value
}

export async function cacheSet<T>(key: string, data: T) {
  await set(key, { savedAt: Date.now(), data } satisfies Entry<T>).catch(() => {});
}

export async function evictOld(prefixes: string[], maxAgeMs = 7 * 864e5) {
  for (const k of (await keys().catch(() => [])) as string[]) {
    if (!prefixes.some((p) => String(k).startsWith(p))) continue;
    const e = (await get(k).catch(() => null)) as Entry<unknown> | null;
    if (!e || !("savedAt" in (e as object)) || Date.now() - e.savedAt > maxAgeMs) await del(k).catch(() => {});
  }
}
