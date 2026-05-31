/**
 * ══════════════════════════════════════════════════
 *  Lesen — O'qish bo'limi
 * ══════════════════════════════════════════════════
 * Darslar ro'yxati va batafsil ko'rinish.
 * Custom hooks orqali ma'lumot olinadi.
 */

import { useState } from 'react';
import { useLessons } from '../hooks/useLessons';
import type { Lesson } from '../types';
import { DifficultyLevel } from '../types';
import { LoadingSpinner, ErrorMessage, ContentCard } from './ui';
import { BookOpen, ArrowLeft, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';

const LEVELS: DifficultyLevel[] = [
  DifficultyLevel.A1,
  DifficultyLevel.A2,
  DifficultyLevel.B1,
  DifficultyLevel.B2,
  DifficultyLevel.C1,
];

const CATEGORIES = [
  { value: 'reading', label: "O'qish" },
  { value: 'grammar', label: 'Grammatika' },
  { value: 'culture', label: 'Madaniyat' },
  { value: 'vocabulary', label: "Lug'at" },
];

// ───────────────────────────────────────────────────
//  LIST VIEW
// ───────────────────────────────────────────────────

interface LesenListProps {
  onSelect: (lesson: Lesson) => void;
}

export function LesenList({ onSelect }: LesenListProps) {
  const { lessons, loading, error, filter, setFilter, refresh } = useLessons();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#1a2f6e] to-[#3d6fe8] flex items-center justify-center text-white">
            <BookOpen size={22} />
          </div>
          <h1 className="text-3xl font-bold playfair text-[#1a2f6e]">
            Lesen — O'qish
          </h1>
        </div>
        <p className="text-[#2d4080]">
          Nemis tilida matnlarni o'qing va tushunchangizni oshiring
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#1a2f6e]">Daraja:</span>
          <select
            value={filter.difficulty || ''}
            onChange={(e) =>
              setFilter({
                difficulty: e.target.value
                  ? (e.target.value as DifficultyLevel)
                  : undefined,
              })
            }
            className="px-4 py-2 border border-[#dce8ff] rounded-xl text-sm focus:outline-none focus:border-[#3d6fe8] bg-white"
          >
            <option value="">Hammasi</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#1a2f6e]">Kategoriya:</span>
          <select
            value={filter.category || ''}
            onChange={(e) => setFilter({ category: e.target.value || undefined })}
            className="px-4 py-2 border border-[#dce8ff] rounded-xl text-sm focus:outline-none focus:border-[#3d6fe8] bg-white"
          >
            <option value="">Hammasi</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner message="Darslar yuklanmoqda..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refresh} />
      ) : lessons.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#dce8ff]">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">
            Hozircha darslar mavjud emas
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Admin panel orqali yangi darslar qo'shing
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessons.map((lesson) => (
            <ContentCard
              key={lesson.id}
              level={lesson.difficulty}
              category={lesson.category}
              title={lesson.title}
              preview={lesson.body.substring(0, 120)}
              metadata={`${lesson.vocabulary.length} so'z • ${lesson.tasks.length} topshiriq`}
              icon={<BookOpen size={20} />}
              onClick={() => onSelect(lesson)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ───────────────────────────────────────────────────
//  DETAIL VIEW
// ───────────────────────────────────────────────────

interface LesenDetailProps {
  lesson: Lesson;
  onBack: () => void;
}

export function LesenDetail({ lesson, onBack }: LesenDetailProps) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [taskAnswers, setTaskAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  const handleTaskSelect = (taskIndex: number, optionIndex: number) => {
    if (showResults) return;
    setTaskAnswers((prev) => ({ ...prev, [taskIndex]: optionIndex }));
  };

  const checkAnswers = () => setShowResults(true);

  const correctCount = lesson.tasks.reduce((acc, task, idx) => {
    return acc + (taskAnswers[idx] === task.correctIndex ? 1 : 0);
  }, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#2d4080] hover:text-[#1a2f6e] mb-8 transition group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">Ortga</span>
      </button>

      <div className="bg-white rounded-3xl shadow-sm border border-[#dce8ff] overflow-hidden">
        {/* Content Section */}
        <div className="p-8 border-b border-[#eef3ff]">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-blue-50 text-[#3d6fe8] text-xs font-bold rounded-full uppercase">
              {lesson.difficulty}
            </span>
            <span className="text-sm text-gray-500 capitalize">
              {lesson.category}
            </span>
          </div>
          <h1 className="text-3xl font-bold playfair text-[#1a2f6e] mb-6">
            {lesson.title}
          </h1>

          {/* German Text */}
          <div className="relative">
            <div className="prose prose-lg max-w-none">
              <p className="text-lg text-[#1a2f6e] leading-relaxed whitespace-pre-line">
                {lesson.body}
              </p>
            </div>

            {/* Translation */}
            {showTranslation && lesson.translation && (
              <div className="mt-6 pt-6 border-t border-[#eef3ff]">
                <p className="text-lg text-[#2448b0] leading-relaxed whitespace-pre-line">
                  {lesson.translation}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Translation Toggle */}
        {lesson.translation && (
          <div className="p-6 bg-[#f8f9ff] flex justify-end">
            <button
              onClick={() => setShowTranslation(!showTranslation)}
              className="flex items-center gap-2 px-6 py-3 bg-white border border-[#dce8ff] rounded-xl text-sm font-medium hover:border-[#6b99f5] transition"
            >
              {showTranslation ? <EyeOff size={18} /> : <Eye size={18} />}
              {showTranslation
                ? 'Tarjimani yashirish'
                : 'Tarjimasini ko\'rish'}
            </button>
          </div>
        )}

        {/* Tasks Section */}
        {lesson.tasks.length > 0 && (
          <div className="p-8">
            <h2 className="text-2xl font-bold text-[#1a2f6e] mb-6 flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-[#3d6fe8]" />
              Topshiriqlar
            </h2>

            <div className="space-y-8">
              {lesson.tasks.map((task, taskIdx) => (
                <div
                  key={taskIdx}
                  className="bg-white p-6 rounded-2xl border border-[#eef3ff]"
                >
                  <h3 className="font-semibold text-[#1a2f6e] mb-4">
                    {taskIdx + 1}. {task.question}
                  </h3>
                  <div className="grid gap-3">
                    {task.options.map((option, optIdx) => {
                      const isSelected = taskAnswers[taskIdx] === optIdx;
                      const isCorrect =
                        showResults && optIdx === task.correctIndex;
                      const isWrong =
                        showResults &&
                        isSelected &&
                        optIdx !== task.correctIndex;

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleTaskSelect(taskIdx, optIdx)}
                          className={`p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                            isCorrect
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                              : isWrong
                              ? 'border-red-500 bg-red-50 text-red-700'
                              : isSelected
                              ? 'border-[#3d6fe8] bg-blue-50 text-[#1a2f6e]'
                              : 'border-[#eef3ff] hover:border-[#6b99f5] text-gray-700'
                          }`}
                        >
                          <span>{option}</span>
                          {isCorrect && <CheckCircle size={20} />}
                          {isWrong && <XCircle size={20} />}
                        </button>
                      );
                    })}
                  </div>
                  {showResults && task.explanation && (
                    <p className="mt-4 text-sm text-gray-600 bg-[#f8f9ff] p-4 rounded-xl">
                      {task.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Results */}
            <div className="mt-8 flex items-center justify-between">
              {!showResults ? (
                <button
                  onClick={checkAnswers}
                  className="px-8 py-4 bg-gradient-to-r from-[#1a2f6e] to-[#3d6fe8] text-white rounded-xl font-semibold hover:shadow-lg transition active:scale-95"
                >
                  Javoblarni tekshirish
                </button>
              ) : (
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold text-[#1a2f6e]">
                    Natija: {correctCount}/{lesson.tasks.length}
                  </span>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-bold ${
                      correctCount >= lesson.tasks.length * 0.8
                        ? 'bg-emerald-100 text-emerald-700'
                        : correctCount >= lesson.tasks.length * 0.5
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {correctCount >= lesson.tasks.length * 0.8
                      ? ' Ajoyib!'
                      : correctCount >= lesson.tasks.length * 0.5
                      ? '👍 Yaxshi'
                      : '📚 Qayta urinib ko\'ring'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
