/**
 * ═════════════════════════════════════════════════
 *  Lesson Service — Lesen (Reading) Module
 * ══════════════════════════════════════════════════
 * CRUD operations for Firestore `lessons` collection.
 * Parses raw documents into typed `Lesson` objects.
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
import { DifficultyLevel } from "../../types";
import type { Lesson, ContentFilter, SortOptions } from "../../types";

// ───────────────────────────────────────────────────
//  CONSTANTS
// ───────────────────────────────────────────────────

const COLLECTION_NAME = "lessons";

// ──────────────────────────────────────────────────
//  INTERNAL TYPES
// ───────────────────────────────────────────────────

/**
 * Raw Firestore document shape — timestamps may be
 * either live Timestamp objects or serverTimestamp() FieldValues.
 */
interface RawLessonDoc {
  title: string;
  body: string;
  translation?: string;
  difficulty: DifficultyLevel;
  category: string;
  vocabulary: Array<{ german: string; uzbek: string; exampleDe?: string; exampleUz?: string; article?: string }>;
  tasks: Array<{ id: string; question: string; questionUz: string; options: string[]; correctIndex: number; explanation?: string }>;
  estimatedTime: number;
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
 * Converts a raw Firestore document into a typed `Lesson` object.
 * Handles Timestamp → Date conversion for all date fields.
 *
 * @param id — Firestore document ID
 * @param data — Raw document data from Firestore
 * @returns Typed Lesson object
 */
function parseLesson(id: string, data: RawLessonDoc): Lesson {
  const toDate = (ts: Timestamp | ReturnType<typeof serverTimestamp>): Date => {
    if (typeof ts === "object" && "toDate" in ts) {
      return ts.toDate();
    }
    return new Date();
  };

  return {
    id,
    title: data.title,
    body: data.body,
    translation: data.translation,
    difficulty: data.difficulty,
    category: data.category as never,
    vocabulary: data.vocabulary || [],
    tasks: data.tasks || [],
    estimatedTime: data.estimatedTime || 0,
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
// ───────────────────────────────────────────────────

/**
 * Fetches a single lesson by its document ID.
 *
 * @param id — The Firestore document ID of the lesson
 * @returns Parsed Lesson object, or null if not found
 * @throws Error if the Firestore request fails
 */
export async function getLessonById(id: string): Promise<Lesson | null> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return parseLesson(docSnap.id, docSnap.data() as RawLessonDoc);
  } catch (error) {
    console.error(`[LessonService] Failed to fetch lesson "${id}":`, error);
    throw new Error("Darsni yuklashda xatolik yuz berdi");
  }
}

/**
 * Fetches all lessons, optionally filtered and sorted.
 *
 * @param filter — Optional filters (difficulty, category, isActive)
 * @param sort — Optional sort configuration (default: createdAt desc)
 * @returns Array of parsed Lesson objects
 * @throws Error if the Firestore request fails
 */
export async function getLessons(
  filter: ContentFilter = {},
  sort: SortOptions = { field: "createdAt", order: "desc" }
): Promise<Lesson[]> {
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
      parseLesson(docSnap.id, docSnap.data() as RawLessonDoc)
    );
  } catch (error) {
    console.error("[LessonService] Failed to fetch lessons:", error);
    throw new Error("Darslarni yuklashda xatolik yuz berdi");
  }
}

/**
 * Fetches lessons grouped by difficulty level.
 * Useful for building a leveled curriculum view.
 *
 * @returns Record mapping each difficulty level to its lessons
 */
export async function getLessonsByLevel(): Promise<
  Record<DifficultyLevel, Lesson[]>
> {
  const levels: DifficultyLevel[] = [
    DifficultyLevel.A1,
    DifficultyLevel.A2,
    DifficultyLevel.B1,
    DifficultyLevel.B2,
    DifficultyLevel.C1,
  ];
  const result: Partial<Record<DifficultyLevel, Lesson[]>> = {};

  for (const level of levels) {
    result[level] = await getLessons({ difficulty: level, isActive: true });
  }

  return result as Record<DifficultyLevel, Lesson[]>;
}

// ───────────────────────────────────────────────────
//  WRITE OPERATIONS
// ───────────────────────────────────────────────────

/**
 * Creates a new lesson document in Firestore.
 * Auto-generates timestamps and sets default values.
 *
 * @param data — Partial lesson data (title, body, etc.)
 * @param createdBy — UID of the admin creating the lesson
 * @returns The ID of the newly created document
 * @throws Error if the write operation fails
 */
export async function createLesson(
  data: Partial<RawLessonDoc>,
  createdBy: string
): Promise<string> {
  try {
    const docData: Omit<RawLessonDoc, "id"> = {
      title: data.title || "",
      body: data.body || "",
      translation: data.translation,
      difficulty: data.difficulty || DifficultyLevel.A1,
      category: data.category || "reading",
      vocabulary: data.vocabulary || [],
      tasks: data.tasks || [],
      estimatedTime: data.estimatedTime || 10,
      isActive: data.isActive ?? true,
      version: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdBy,
    };

    const docRef = await addDoc(collection(db, COLLECTION_NAME), docData);
    return docRef.id;
  } catch (error) {
    console.error("[LessonService] Failed to create lesson:", error);
    throw new Error("Dars yaratishda xatolik yuz berdi");
  }
}

/**
 * Updates an existing lesson document.
 * Only updates fields that are provided (partial update).
 *
 * @param id — The document ID to update
 * @param data — Partial data to merge into the existing document
 * @throws Error if the update fails or document doesn't exist
 */
export async function updateLesson(
  id: string,
  data: Partial<RawLessonDoc>
): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);

    // Verify document exists
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      throw new Error(`Lesson with ID "${id}" not found`);
    }

    const currentData = docSnap.data() as RawLessonDoc;

    await updateDoc(docRef, {
      ...data,
      version: (currentData.version || 1) + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error(`[LessonService] Failed to update lesson "${id}":`, error);
    throw new Error("Darsni yangilashda xatolik yuz berdi");
  }
}

/**
 * Soft-deletes a lesson by setting `isActive` to false.
 * The document remains in Firestore for audit purposes.
 *
 * @param id — The document ID to deactivate
 * @throws Error if the operation fails
 */
export async function deactivateLesson(id: string): Promise<void> {
  try {
    await updateLesson(id, { isActive: false });
  } catch (error) {
    console.error(`[LessonService] Failed to deactivate lesson "${id}":`, error);
    throw new Error("Darsni o'chirishda xatolik yuz berdi");
  }
}

/**
 * Hard-deletes a lesson document permanently.
 * ⚠️ Use with caution — this cannot be undone.
 *
 * @param id — The document ID to delete
 * @throws Error if the deletion fails
 */
export async function deleteLesson(id: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`[LessonService] Failed to delete lesson "${id}":`, error);
    throw new Error("Darsni butunlay o'chirishda xatolik");
  }
}

// ───────────────────────────────────────────────────
//  UTILITY
// ───────────────────────────────────────────────────

/**
 * Returns a Firestore DocumentReference for a lesson.
 * Useful for building sub-collections or real-time listeners.
 *
 * @param id — The lesson document ID
 * @returns DocumentReference pointing to the lesson
 */
export function lessonRef(id: string): DocumentReference {
  return doc(db, COLLECTION_NAME, id);
}
