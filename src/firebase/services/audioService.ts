/**
 * ══════════════════════════════════════════════════
 *  Audio Service — Hören (Listening) Module
 * ══════════════════════════════════════════════════
 * CRUD operations for Firestore `audio_tracks` collection.
 * Parses raw documents into typed `AudioTrack` objects.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  type QueryConstraint,
  type DocumentReference,
  type Timestamp,
} from "firebase/firestore";
import { db } from "../config";
import { AudioCategory, DifficultyLevel } from "../../types";
import type { AudioTrack, ContentFilter, SortOptions } from "../../types";

// ───────────────────────────────────────────────────
//  CONSTANTS
// ───────────────────────────────────────────────────

const COLLECTION_NAME = "audio_tracks";

// ───────────────────────────────────────────────────
//  INTERNAL TYPES
// ───────────────────────────────────────────────────

/**
 * Raw Firestore document shape — timestamps may be
 * either live Timestamp objects or serverTimestamp() FieldValues.
 */
interface RawAudioDoc {
  title: string;
  storageUrl: string;
  duration: number;
  difficulty: DifficultyLevel;
  category: string;
  transcript: string;
  translation?: string;
  vocabulary: Array<{ german: string; uzbek: string; exampleDe?: string; exampleUz?: string; article?: string }>;
  tasks: Array<{ id: string; question: string; questionUz: string; options: string[]; correctIndex: number; explanation?: string }>;
  isActive: boolean;
  version: number;
  createdAt: Timestamp | ReturnType<typeof serverTimestamp>;
  updatedAt: Timestamp | ReturnType<typeof serverTimestamp>;
  createdBy: string;
  lastModifiedBy?: string;
}

// ───────────────────────────────────────────────────
//  PARSER
// ───────────────────────────────────────────────────

/**
 * Converts a raw Firestore document into a typed `AudioTrack` object.
 * Handles Timestamp → Date conversion for all date fields.
 *
 * @param id — Firestore document ID
 * @param data — Raw document data from Firestore
 * @returns Typed AudioTrack object
 */
function parseAudioTrack(id: string, data: RawAudioDoc): AudioTrack {
  const toDate = (ts: Timestamp | ReturnType<typeof serverTimestamp>): Date => {
    if (typeof ts === "object" && "toDate" in ts) {
      return ts.toDate();
    }
    return new Date();
  };

  return {
    id,
    title: data.title,
    storageUrl: data.storageUrl,
    duration: data.duration || 0,
    difficulty: data.difficulty,
    category: data.category as never,
    transcript: data.transcript,
    translation: data.translation,
    vocabulary: data.vocabulary || [],
    tasks: data.tasks || [],
    isActive: data.isActive ?? true,
    version: data.version || 1,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    createdBy: data.createdBy || "",
    lastModifiedBy: data.lastModifiedBy,
  };
}

// ───────────────────────────────────────────────────
//  READ OPERATIONS
// ──────────────────────────────────────────────────

/**
 * Fetches a single audio track by its document ID.
 *
 * @param id — The Firestore document ID of the audio track
 * @returns Parsed AudioTrack object, or null if not found
 * @throws Error if the Firestore request fails
 */
export async function getAudioTrackById(id: string): Promise<AudioTrack | null> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return parseAudioTrack(docSnap.id, docSnap.data() as RawAudioDoc);
  } catch (error) {
    console.error(`[AudioService] Failed to fetch audio track "${id}":`, error);
    throw new Error("Audio materialni yuklashda xatolik yuz berdi");
  }
}

/**
 * Fetches all audio tracks, optionally filtered and sorted.
 *
 * @param filter — Optional filters (difficulty, category, isActive)
 * @param sort — Optional sort configuration (default: createdAt desc)
 * @returns Array of parsed AudioTrack objects
 * @throws Error if the Firestore request fails
 */
export async function getAudioTracks(
  filter: ContentFilter = {},
  sort: SortOptions = { field: "createdAt", order: "desc" }
): Promise<AudioTrack[]> {
  try {
    const constraints: QueryConstraint[] = [];

    // Apply filters
    if (filter.difficulty) {
      constraints.push(where("difficulty", "==", filter.difficulty));
    }
    if (filter.category) {
      constraints.push(where("category", "==", filter.category));
    }
    if (filter.isActive !== undefined) {
      constraints.push(where("isActive", "==", filter.isActive));
    }
    if (filter.createdBy) {
      constraints.push(where("createdBy", "==", filter.createdBy));
    }

    // Apply sort
    constraints.push(orderBy(sort.field, sort.order));

    const q = query(collection(db, COLLECTION_NAME), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) =>
      parseAudioTrack(docSnap.id, docSnap.data() as RawAudioDoc)
    );
  } catch (error) {
    console.error("[AudioService] Failed to fetch audio tracks:", error);
    throw new Error("Audio materiallarni yuklashda xatolik yuz berdi");
  }
}

/**
 * Fetches audio tracks grouped by difficulty level.
 * Useful for building a leveled listening curriculum.
 *
 * @returns Record mapping each difficulty level to its tracks
 */
export async function getAudioTracksByLevel(): Promise<
  Record<DifficultyLevel, AudioTrack[]>
> {
  const levels: DifficultyLevel[] = [
    DifficultyLevel.A1,
    DifficultyLevel.A2,
    DifficultyLevel.B1,
    DifficultyLevel.B2,
    DifficultyLevel.C1,
  ];
  const result: Partial<Record<DifficultyLevel, AudioTrack[]>> = {};

  for (const level of levels) {
    result[level] = await getAudioTracks({ difficulty: level, isActive: true });
  }

  return result as Record<DifficultyLevel, AudioTrack[]>;
}

/**
 * Fetches audio tracks grouped by category type.
 *
 * @returns Record mapping each category to its tracks
 */
export async function getAudioTracksByCategory(): Promise<
  Record<AudioCategory, AudioTrack[]>
> {
  const categories: AudioCategory[] = [
    AudioCategory.DIALOGUE,
    AudioCategory.INTERVIEW,
    AudioCategory.NEWS,
    AudioCategory.STORY,
    AudioCategory.PODCAST,
  ];
  const result: Partial<Record<AudioCategory, AudioTrack[]>> = {};

  for (const cat of categories) {
    result[cat] = await getAudioTracks({ category: cat, isActive: true });
  }

  return result as Record<AudioCategory, AudioTrack[]>;
}

// ───────────────────────────────────────────────────
//  WRITE OPERATIONS
// ───────────────────────────────────────────────────

/**
 * Creates a new audio track document in Firestore.
 * Auto-generates timestamps and sets default values.
 *
 * @param data — Partial audio track data (title, storageUrl, etc.)
 * @param createdBy — UID of the admin creating the track
 * @returns The ID of the newly created document
 * @throws Error if the write operation fails
 */
export async function createAudioTrack(
  data: Partial<RawAudioDoc>,
  createdBy: string
): Promise<string> {
  try {
    const docData: Omit<RawAudioDoc, "id"> = {
      title: data.title || "",
      storageUrl: data.storageUrl || "",
      duration: data.duration || 0,
      difficulty: data.difficulty || DifficultyLevel.A1,
      category: data.category || AudioCategory.DIALOGUE,
      transcript: data.transcript || "",
      translation: data.translation,
      vocabulary: data.vocabulary || [],
      tasks: data.tasks || [],
      isActive: data.isActive ?? true,
      version: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdBy,
    };

    const docRef = await addDoc(collection(db, COLLECTION_NAME), docData);
    return docRef.id;
  } catch (error) {
    console.error("[AudioService] Failed to create audio track:", error);
    throw new Error("Audio material yaratishda xatolik yuz berdi");
  }
}

/**
 * Updates an existing audio track document.
 * Only updates fields that are provided (partial update).
 *
 * @param id — The document ID to update
 * @param data — Partial data to merge into the existing document
 * @throws Error if the update fails or document doesn't exist
 */
export async function updateAudioTrack(
  id: string,
  data: Partial<RawAudioDoc>
): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);

    // Verify document exists
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      throw new Error(`Audio track with ID "${id}" not found`);
    }

    const currentData = docSnap.data() as RawAudioDoc;

    await updateDoc(docRef, {
      ...data,
      version: (currentData.version || 1) + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error(`[AudioService] Failed to update audio track "${id}":`, error);
    throw new Error("Audio materialni yangilashda xatolik yuz berdi");
  }
}

/**
 * Soft-deletes an audio track by setting `isActive` to false.
 * The document remains in Firestore for audit purposes.
 *
 * @param id — The document ID to deactivate
 * @throws Error if the operation fails
 */
export async function deactivateAudioTrack(id: string): Promise<void> {
  try {
    await updateAudioTrack(id, { isActive: false });
  } catch (error) {
    console.error(`[AudioService] Failed to deactivate audio track "${id}":`, error);
    throw new Error("Audio materialni o'chirishda xatolik yuz berdi");
  }
}

/**
 * Hard-deletes an audio track document permanently.
 * ⚠️ Use with caution — this cannot be undone.
 * Note: Does NOT delete the file from Firebase Storage.
 *
 * @param id — The document ID to delete
 * @throws Error if the deletion fails
 */
export async function deleteAudioTrack(id: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`[AudioService] Failed to delete audio track "${id}":`, error);
    throw new Error("Audio materialni butunlay o'chirishda xatolik");
  }
}

// ───────────────────────────────────────────────────
//  UTILITY
// ───────────────────────────────────────────────────

/**
 * Returns a Firestore DocumentReference for an audio track.
 * Useful for building sub-collections or real-time listeners.
 *
 * @param id — The audio track document ID
 * @returns DocumentReference pointing to the audio track
 */
export function audioTrackRef(id: string): DocumentReference {
  return doc(db, COLLECTION_NAME, id);
}
