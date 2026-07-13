"use client";

import { useCallback, useEffect, useState } from "react";

/** Persisted step bookmarks scoped per problem + approach. */
export function useBookmarks(slug: string, approachId: string) {
  const key = `bookmarks-${slug}-${approachId}`;
  const [bookmarks, setBookmarks] = useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(bookmarks));
    } catch {
      /* ignore */
    }
  }, [key, bookmarks]);

  // Reset when scope changes so stale bookmarks from another approach don't linger.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(key);
      setBookmarks(raw ? (JSON.parse(raw) as number[]) : []);
    } catch {
      setBookmarks([]);
    }
  }, [key]);

  const toggle = useCallback((i: number) => {
    setBookmarks((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i].sort((a, b) => a - b)));
  }, []);

  const clear = useCallback(() => setBookmarks([]), []);

  return { bookmarks, toggle, clear };
}
