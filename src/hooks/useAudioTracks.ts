/**
 * ═════════════════════════════════════════════════
 *  useAudioTracks — Hören moduli uchun custom hook
 * ═════════════════════════════════════════════════
 * Audio materiallarni Firestore'dan yuklaydi,
 * loading/error/data holatlarini boshqaradi.
 */

import { useState, useEffect, useCallback } from 'react';
import { getAudioTracks, getAudioTrackById } from '../firebase/services/audioService';
import type { AudioTrack, ContentFilter } from '../types';

interface UseAudioTracksReturn {
  tracks: AudioTrack[];
  loading: boolean;
  error: string | null;
  filter: ContentFilter;
  setFilter: (f: ContentFilter) => void;
  refresh: () => void;
}

/**
 * Barcha audio materiallarni yuklaydi.
 * Filter o'zgarganda avtomatik qayta yuklanadi.
 */
export function useAudioTracks(initialFilter: ContentFilter = {}): UseAudioTracksReturn {
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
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

    getAudioTracks(filter, { field: 'createdAt', order: 'desc' })
      .then((data) => {
        if (!cancelled) {
          setTracks(data);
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

  return { tracks, loading, error, filter, setFilter, refresh };
}

/**
 * Bitta audio trackni ID bo'yicha yuklaydi.
 * Detail sahifalar uchun mo'ljallangan.
 */
export function useAudioTrack(id: string | null) {
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setTrack(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getAudioTrackById(id)
      .then((data) => {
        if (!cancelled) {
          setTrack(data);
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

  return { track, loading, error };
}
