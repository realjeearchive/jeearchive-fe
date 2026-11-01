"use client";

import React, { useState } from "react";
import { defaultShouldDehydrateQuery } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { queryClient } from "@/lib/queryClient";
import { createIdbQueryPersister } from "@/lib/idbQueryPersister";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [persister] = useState(() => createIdbQueryPersister());

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        dehydrateOptions: {
          // Queries can opt out of IndexedDB persistence with `meta: { persist: false }`.
          shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) && query.meta?.persist !== false,
        },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
