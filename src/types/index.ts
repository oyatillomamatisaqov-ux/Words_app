/**
 * ══════════════════════════════════════════════════
 * 🇩🇪 DeutschLernen — Central Type Definitions
 * ══════════════════════════════════════════════════
 * Strict interfaces for Firestore schema validation
 * and component type safety across the entire app.
 */

// ───────────────────────────────────────────────────
//  ENUMS (No magic strings — compile-time safety)
// ───────────────────────────────────────────────────

export enum DifficultyLevel {
  A1 = "A1",
  A2 = "A2",
  B1 = "B1",
  B2 = "B2",
  C1 = "C1",
}

export enum LessonCategory {
  GRAMMAR = "grammar",
  READING = "reading",
  CULTURE = "culture",
  VOCABULARY = "vocabulary",
}

export enum AudioCategory {
  DIALOGUE = "dialogue",
  INTERVIEW = "interview",
  NEWS = "news",
  STORY = "story",
  PODCAST = "podcast",
}

export enum UserRole {
  STUDENT = "student",
  ADMIN = "admin",
}

export enum SessionType {
  FLASHCARD = "flashcard",
  TEST = "test",
  READING = "reading",
  LISTENING = "listening",
}

// ───────────────────────────────────────────────────
//  SHARED TYPES
// ───────────────────────────────────────────────────

/**
 * A single vocabulary word with German, Uzbek, and example sentence.
 */
export interface VocabularyItem {
  readonly german: string;
  readonly uzbek: string;
  readonly exampleDe?: string;
  readonly exampleUz?: string;
  readonly article?: string; // der, die, das
}

/**
 * A quiz task/question attached to a lesson or audio track.
 */
export interface TaskItem {
  readonly id: string;
  readonly question: string;
  readonly questionUz: string;
  readonly options: string[]; // Exactly 4 options
  readonly correctIndex: number; // 0-3
  readonly explanation?: string; // Shown after answering
}

/**
 * Firestore Timestamp wrapper for TypeScript strictness.
 */
export interface FirestoreTimestamp {
  readonly seconds: number;
  readonly nanoseconds: number;
  toDate(): Date;
}

// ───────────────────────────────────────────────────
//  LESEN (Reading) MODULE
// ───────────────────────────────────────────────────

/**
 * Raw data shape as stored in Firestore.
 * Use this for write operations and raw document mapping.
 */
export interface LessonDocument {
  readonly id?: string;
  readonly title: string;
  readonly body: string; // German reading text
  readonly translation?: string; // Uzbek (optional, admin-filled)
  readonly difficulty: DifficultyLevel;
  readonly category: LessonCategory;
  readonly vocabulary: VocabularyItem[];
  readonly tasks: TaskItem[];
  readonly estimatedTime: number; // Minutes
  readonly isActive: boolean; // Admin visibility toggle
  readonly version: number; // Increment on content update
  readonly createdAt: FirestoreTimestamp;
  readonly updatedAt: FirestoreTimestamp;
  readonly createdBy: string; // Admin UID who created
  readonly lastModifiedBy?: string;
}

/**
 * Client-side Lesson model (after parsing Timestamps → Date).
 * Used by React components.
 */
export interface Lesson {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly translation?: string;
  readonly difficulty: DifficultyLevel;
  readonly category: LessonCategory;
  readonly vocabulary: VocabularyItem[];
  readonly tasks: TaskItem[];
  readonly estimatedTime: number;
  readonly isActive: boolean;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly createdBy: string;
  readonly lastModifiedBy?: string;
}

// ───────────────────────────────────────────────────
//  HÖREN (Listening) MODULE
// ───────────────────────────────────────────────────

/**
 * Raw data shape as stored in Firestore.
 */
export interface AudioTrackDocument {
  readonly id?: string;
  readonly title: string;
  readonly storageUrl: string; // Firebase Storage download URL
  readonly duration: number; // Seconds
  readonly difficulty: DifficultyLevel;
  readonly category: AudioCategory;
  readonly transcript: string; // German text
  readonly translation?: string; // Uzbek (optional)
  readonly vocabulary: VocabularyItem[];
  readonly tasks: TaskItem[];
  readonly isActive: boolean;
  readonly version: number;
  readonly createdAt: FirestoreTimestamp;
  readonly updatedAt: FirestoreTimestamp;
  readonly createdBy: string;
  readonly lastModifiedBy?: string;
}

/**
 * Client-side AudioTrack model (after parsing).
 */
export interface AudioTrack {
  readonly id: string;
  readonly title: string;
  readonly storageUrl: string;
  readonly duration: number;
  readonly difficulty: DifficultyLevel;
  readonly category: AudioCategory;
  readonly transcript: string;
  readonly translation?: string;
  readonly vocabulary: VocabularyItem[];
  readonly tasks: TaskItem[];
  readonly isActive: boolean;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly createdBy: string;
  readonly lastModifiedBy?: string;
}

// ───────────────────────────────────────────────────
//  USER PROGRESS (Normalized, separate from content)
// ───────────────────────────────────────────────────

export interface LessonScore {
  readonly score: number;
  readonly total: number;
  readonly percentage: number;
  readonly completedAt: Date;
}

export interface AudioScore {
  readonly score: number;
  readonly total: number;
  readonly percentage: number;
  readonly completedAt: Date;
}

export interface UserProgress {
  readonly userId: string;
  readonly lessonsCompleted: string[]; // Lesson IDs
  readonly tracksCompleted: string[]; // AudioTrack IDs
  readonly lessonScores: Record<string, LessonScore>;
  readonly trackScores: Record<string, AudioScore>;
  readonly totalStudyMinutes: number;
  readonly lastActiveAt: Date;
}

// ───────────────────────────────────────────────────
//  SESSION / ACTIVITY LOGGING
// ───────────────────────────────────────────────────

export interface ActivitySession {
  readonly id?: string;
  readonly userId: string;
  readonly userEmail: string;
  readonly userName: string;
  readonly type: SessionType;
  readonly contentId: string; // lessonId or trackId
  readonly contentTitle: string;
  readonly difficulty: DifficultyLevel;
  readonly score?: number;
  readonly total?: number;
  readonly percentage?: number;
  readonly duration?: number; // Session duration in seconds
  readonly timestamp: FirestoreTimestamp;
}

export interface ParsedActivitySession {
  readonly id: string;
  readonly userId: string;
  readonly userEmail: string;
  readonly userName: string;
  readonly type: SessionType;
  readonly contentId: string;
  readonly contentTitle: string;
  readonly difficulty: DifficultyLevel;
  readonly score?: number;
  readonly total?: number;
  readonly percentage?: number;
  readonly duration?: number;
  readonly timestamp: Date;
}

// ───────────────────────────────────────────────────
//  ADMIN / SETTINGS
// ──────────────────────────────────────────────────

export interface TelegramSettings {
  readonly chatId: string;
  readonly isEnabled: boolean;
}

export interface AdminSettings {
  readonly adminCode: string;
  readonly updatedAt: Date;
}

export interface AppUser {
  readonly uid: string;
  readonly email: string;
  readonly displayName: string;
  readonly role: UserRole;
  readonly createdAt: Date;
  readonly lastActiveAt: Date;
}

// ───────────────────────────────────────────────────
//  UTILITY TYPES
// ───────────────────────────────────────────────────

/**
 * Filter options for fetching lessons/tracks.
 */
export interface ContentFilter {
  readonly difficulty?: DifficultyLevel;
  readonly category?: string;
  readonly isActive?: boolean;
  readonly createdBy?: string;
}

/**
 * Sorting options.
 */
export type SortOrder = "asc" | "desc";
export type SortField = "createdAt" | "updatedAt" | "title" | "difficulty";

export interface SortOptions {
  readonly field: SortField;
  readonly order: SortOrder;
}

/**
 * Paginated result for large collections.
 */
export interface PaginatedResult<T> {
  readonly items: T[];
  readonly total: number;
  readonly hasMore: boolean;
  readonly lastVisible?: unknown; // Firestore query cursor
}

// ───────────────────────────────────────────────────
//  FORM TYPES (For AdminPanel inputs)
// ───────────────────────────────────────────────────

export interface LessonFormData {
  title: string;
  body: string;
  translation: string;
  difficulty: DifficultyLevel;
  category: LessonCategory;
  estimatedTime: number;
  vocabulary: VocabularyItem[];
  tasks: Omit<TaskItem, "id">[];
}

export interface AudioTrackFormData {
  title: string;
  audioFile: File | null;
  storageUrl: string;
  duration: number;
  difficulty: DifficultyLevel;
  category: AudioCategory;
  transcript: string;
  translation: string;
  vocabulary: VocabularyItem[];
  tasks: Omit<TaskItem, "id">[];
}
