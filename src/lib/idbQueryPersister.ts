import { get, set, del } from "idb-keyval";
import type { Persister, PersistedClient } from "@tanstack/react-query-persist-client";

const IDB_KEY = "tanstack-query-cache";

export function createIdbQueryPersister(): Persister {
  return {
    persistClient: async (client: PersistedClient) => {
      await set(IDB_KEY, client).catch(() => {});
    },
    restoreClient: async (): Promise<PersistedClient | undefined> => {
      return (await get(IDB_KEY).catch(() => undefined)) as PersistedClient | undefined;
    },
    removeClient: async () => {
      await del(IDB_KEY).catch(() => {});
    },
  };
}
