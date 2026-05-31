/**
 * ══════════════════════════════════════════════════
 *  Service Layer Barrel Export
 * ══════════════════════════════════════════════════
 * Centralized export point for all Firebase services.
 * Components import from here, not directly from individual files.
 */

// ─── Lesen (Reading) ──────────────────────────────
export {
  getLessonById,
  getLessons,
  getLessonsByLevel,
  createLesson,
  updateLesson,
  deactivateLesson,
  deleteLesson,
  lessonRef,
} from "./lessonService";

// ─── Hören (Listening) ────────────────────────────
export {
  getAudioTrackById,
  getAudioTracks,
  getAudioTracksByLevel,
  getAudioTracksByCategory,
  createAudioTrack,
  updateAudioTrack,
  deactivateAudioTrack,
  deleteAudioTrack,
  audioTrackRef,
} from "./audioService";
