/**
 * ═════════════════════════════════════════════════
 *  useLessons — Lesen moduli uchun custom hook
 * ═════════════════════════════════════════════════
 * Darslarni Firestore'dan yuklaydi, loading/error/data
 * holatlarini boshqaradi. Filter va sort imkoniyati.
 */

import { useState, useEffect, useCallback } from 'react';
import { getLessons, getLessonById } from '../firebase/services/lessonService';
import type { Lesson, ContentFilter } from '../types';

interface UseLessonsReturn {
  lessons: Lesson[];
  loading: boolean;
  error: string | null;
  filter: ContentFilter;
  setFilter: (f: ContentFilter) => void;
  refresh: () => void;
}

/**
 * Barcha darslarni yuklaydi.
 * Filter va sort o'zgarganda avtomatik qayta yuklanadi.
 */
export function useLessons(initialFilter: ContentFilter = {}): UseLessonsReturn {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilterState] = useState<ContentFilter>(initialFilter);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const setFilter = useCallback((f: ContentFilter) => {
    setFilterState((prev) => ({ ...prev, ...f }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getLessons(filter, { field: 'createdAt', order: 'desc' })
      .then((data) => {
        if (!cancelled) {
          setLessons(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Noma\'lum xatolik');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filter, refreshKey]);

  return { lessons, loading, error, filter, setFilter, refresh };
}

/**
 * Bitta darsni ID bo'yicha yuklaydi.
 * Detail sahifalar uchun mo'ljallangan.
 */
export function useLesson(id: string | null) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLesson(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getLessonById(id)
      .then((data) => {
        if (!cancelled) {
          setLesson(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Noma\'lum xatolik');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { lesson, loading, error };
}
