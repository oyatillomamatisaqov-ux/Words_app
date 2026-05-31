/**
 * ══════════════════════════════════════════════════
 *  Hören — Tinglash bo'limi
 * ══════════════════════════════════════════════════
 * Audio materiallar ro'yxati va batafsil ko'rinish.
 * AudioPlayer komponenti bilan integratsiyalashgan.
 */

import { useState } from 'react';
import { useAudioTracks } from '../hooks/useAudioTracks';
import type { AudioTrack } from '../types';
import { DifficultyLevel, AudioCategory } from '../types';
import { LoadingSpinner, ErrorMessage } from './ui';
import { AudioPlayer } from './AudioPlayer';
import {
  Headphones,
  ArrowLeft,
  Eye,
  EyeOff,
  Play,
} from 'lucide-react';

const LEVELS: DifficultyLevel[] = [
  DifficultyLevel.A1,
  DifficultyLevel.A2,
  DifficultyLevel.B1,
  DifficultyLevel.B2,
  DifficultyLevel.C1,
];

const CATEGORIES: AudioCategory[] = [
  AudioCategory.DIALOGUE,
  AudioCategory.INTERVIEW,
  AudioCategory.NEWS,
  AudioCategory.STORY,
  AudioCategory.PODCAST,
];

const CATEGORY_LABELS: Record<AudioCategory, string> = {
  dialogue: 'Dialog',
  interview: 'Intervyu',
  news: 'Yangiliklar',
  story: 'Hikoya',
  podcast: 'Podkast',
};

function formatDuration(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

// ───────────────────────────────────────────────────
//  LIST VIEW
// ───────────────────────────────────────────────────

interface HörenListProps {
  onSelect: (track: AudioTrack) => void;
}

export function HörenList({ onSelect }: HörenListProps) {
  const { tracks, loading, error, filter, setFilter, refresh } =
    useAudioTracks();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#1a2f6e] to-[#3d6fe8] flex items-center justify-center text-white">
            <Headphones size={22} />
          </div>
          <h1 className="text-3xl font-bold playfair text-[#1a2f6e]">
            Hören — Tinglash
          </h1>
        </div>
        <p className="text-[#2d4080]">
          Nemischa audio materiallarni tinglang va tushunishingizni oshiring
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
          <span className="text-sm font-semibold text-[#1a2f6e]">Turi:</span>
          <select
            value={filter.category || ''}
            onChange={(e) =>
              setFilter({
                category: e.target.value
                  ? (e.target.value as AudioCategory)
                  : undefined,
              })
            }
            className="px-4 py-2 border border-[#dce8ff] rounded-xl text-sm focus:outline-none focus:border-[#3d6fe8] bg-white"
          >
            <option value="">Hammasi</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner message="Materiallar yuklanmoqda..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refresh} />
      ) : tracks.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#dce8ff]">
          <Headphones className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">
            Hozircha audio materiallar mavjud emas
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Admin panel orqali yangi materiallar yuklang
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {tracks.map((track) => (
            <div
              key={track.id}
              onClick={() => onSelect(track)}
              className="group bg-white rounded-2xl border border-[#dce8ff] p-6 hover:border-[#6b99f5] hover:shadow-lg transition-all cursor-pointer flex items-start gap-5"
            >
              {/* Play Icon */}
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1a2f6e] to-[#3d6fe8] flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                <Play size={24} className="ml-1" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 bg-blue-50 text-[#3d6fe8] text-[10px] font-bold rounded uppercase">
                    {track.difficulty}
                  </span>
                  <span className="text-xs text-gray-400 capitalize">
                    {CATEGORY_LABELS[track.category]}
                  </span>
                </div>
                <h3 className="font-bold text-[#1a2f6e] group-hover:text-[#3d6fe8] transition truncate">
                  {track.title}
                </h3>
                <p className="text-sm text-gray-500 mt-1 truncate">
                  {track.transcript.substring(0, 60)}...
                </p>
              </div>

              {/* Duration */}
              <span className="text-xs font-mono text-gray-400 shrink-0 mt-1">
                {formatDuration(track.duration)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ───────────────────────────────────────────────────
//  DETAIL VIEW
// ───────────────────────────────────────────────────

interface HörenDetailProps {
  track: AudioTrack;
  onBack: () => void;
}

export function HörenDetail({ track, onBack }: HörenDetailProps) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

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
              {track.difficulty}
            </span>
            <span className="text-sm text-gray-500 capitalize">
              {CATEGORY_LABELS[track.category]}
            </span>
          </div>
          <h1 className="text-3xl font-bold playfair text-[#1a2f6e] mb-6">
            {track.title}
          </h1>

          {/* Audio Player */}
          <div className="flex justify-center mb-8">
            <AudioPlayer url={track.storageUrl} title={track.title} />
          </div>

          {/* Transcript */}
          {showTranscript && (
            <div className="mt-4">
              <div className="bg-[#f8f9ff] rounded-2xl p-6 mb-4">
                <h3 className="font-semibold text-[#1a2f6e] mb-3 flex items-center gap-2">
                  <Headphones size={18} />
                  Transkripsiya
                </h3>
                <p className="text-base text-[#1a2f6e] leading-relaxed whitespace-pre-line">
                  {track.transcript}
                </p>
              </div>

              {/* Translation */}
              {showTranslation && track.translation && (
                <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                  <h3 className="font-semibold text-[#2448b0] mb-3">
                    Tarjima
                  </h3>
                  <p className="text-base text-[#2448b0] leading-relaxed whitespace-pre-line">
                    {track.translation}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Toggle Buttons */}
        <div className="p-6 bg-[#f8f9ff] flex flex-wrap justify-center gap-4">
          <button
            onClick={() => setShowTranscript(!showTranscript)}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-[#dce8ff] rounded-xl text-sm font-medium hover:border-[#6b99f5] transition"
          >
            <Headphones size={18} />
            {showTranscript
              ? 'Transkripsiyani yashirish'
              : 'Transkripsiyani ko\'rish'}
          </button>
          {showTranscript && track.translation && (
            <button
              onClick={() => setShowTranslation(!showTranslation)}
              className="flex items-center gap-2 px-6 py-3 bg-white border border-[#dce8ff] rounded-xl text-sm font-medium hover:border-[#6b99f5] transition"
            >
              {showTranslation ? <EyeOff size={18} /> : <Eye size={18} />}
              {showTranslation
                ? 'Tarjimani yashirish'
                : 'Tarjimasini ko\'rish'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
