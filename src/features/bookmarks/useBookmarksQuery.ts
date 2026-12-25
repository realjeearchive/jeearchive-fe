"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchBookmarkedQuestions,
  addBookmarkApi,
  removeBookmarkApi,
  BookmarkedQuestion,
} from "./api";

export const BOOKMARKS_QUERY_KEY = ["bookmarks"] as const;

export function useBookmarksQuery() {
  return useQuery<BookmarkedQuestion[]>({
    queryKey: BOOKMARKS_QUERY_KEY,
    queryFn: fetchBookmarkedQuestions,
  });
}

export function useAddBookmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (questionId: string) => addBookmarkApi(questionId),
    onMutate: async (questionId: string) => {
      await queryClient.cancelQueries({ queryKey: BOOKMARKS_QUERY_KEY });
      const previous = queryClient.getQueryData<BookmarkedQuestion[]>(BOOKMARKS_QUERY_KEY) ?? [];
      const optimistic = [...previous, { id: questionId } as BookmarkedQuestion];
      queryClient.setQueryData(BOOKMARKS_QUERY_KEY, optimistic);
      return { previous };
    },
    onError: (_err, _questionId, context) => {
      toast.error("Couldn't save bookmark. Check connection.");
      if (context) queryClient.setQueryData(BOOKMARKS_QUERY_KEY, context.previous);
    },
    onSuccess: () => {
      // Re-fetch to sync full bookmark details from the backend.
      queryClient.invalidateQueries({ queryKey: BOOKMARKS_QUERY_KEY });
    },
  });
}

export function useRemoveBookmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (questionId: string) => removeBookmarkApi(questionId),
    onMutate: async (questionId: string) => {
      await queryClient.cancelQueries({ queryKey: BOOKMARKS_QUERY_KEY });
      const previous = queryClient.getQueryData<BookmarkedQuestion[]>(BOOKMARKS_QUERY_KEY) ?? [];
      queryClient.setQueryData(
        BOOKMARKS_QUERY_KEY,
        previous.filter((q) => q.id !== questionId)
      );
      return { previous };
    },
    onError: (_err, _questionId, context) => {
      toast.error("Couldn't remove bookmark. Check connection.");
      if (context) queryClient.setQueryData(BOOKMARKS_QUERY_KEY, context.previous);
    },
  });
}
