/**
 * ══════════════════════════════════════════════════
 *  AudioPlayer — Chiroyli audio pleer komponenti
 * ══════════════════════════════════════════════════
 * HTML5 <audio> tagi ustiga Tailwind CSS bilan
 * professional dizayn berilgan. Play/pause, progress,
 * volume control, va time display funksiyalari bor.
 */

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

interface AudioPlayerProps {
  url: string;
  title: string;
}

export function AudioPlayer({ url, title }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const setAudioData = () => {
      setDuration(audio.duration);
      setCurrentTime(audio.currentTime);
    };

    const setAudioTime = () => setCurrentTime(audio.currentTime);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('loadeddata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadeddata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [url]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    isPlaying ? audio.pause() : audio.play();
    setIsPlaying(!isPlaying);
  };

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds));
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
      setIsMuted(vol === 0);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audio.currentTime = percentage * duration;
  };

  const formatTime = (time: number) => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-[#dce8ff] p-6 max-w-lg w-full">
      <audio ref={audioRef} src={url} preload="metadata" />

      <div className="mb-5">
        <h3 className="font-bold text-lg text-[#1a2f6e] truncate">{title}</h3>
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-center gap-5 mb-6">
        <button
          onClick={() => skip(-10)}
          className="p-3 hover:bg-blue-50 rounded-full transition text-[#2448b0] active:scale-90"
          aria-label="10 soniya oldinga"
        >
          <SkipBack size={22} />
        </button>

        <button
          onClick={togglePlay}
          className="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#1a2f6e] to-[#3d6fe8] text-white rounded-full shadow-lg hover:shadow-xl transition active:scale-95"
          aria-label={isPlaying ? 'To\'xtatish' : 'Boshlash'}
        >
          {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
        </button>

        <button
          onClick={() => skip(10)}
          className="p-3 hover:bg-blue-50 rounded-full transition text-[#2448b0] active:scale-90"
          aria-label="10 soniya keyinga"
        >
          <SkipForward size={22} />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-gray-400 w-10">{formatTime(currentTime)}</span>
          <div
            className="flex-1 h-2.5 bg-blue-100 rounded-full overflow-hidden cursor-pointer group"
            onClick={handleProgressClick}
          >
            <div
              className="h-full bg-gradient-to-r from-[#3d6fe8] to-[#6b99f5] rounded-full transition-all duration-200 group-hover:from-[#1a2f6e] group-hover:to-[#3d6fe8]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs font-mono text-gray-400 w-10 text-right">
            {formatTime(duration)}
          </span>
        </div>

        {/* Volume Control */}
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-gray-400 hover:text-[#1a2f6e] transition p-1"
          >
            {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="w-20 accent-[#3d6fe8] h-1"
          />
        </div>
      </div>
    </div>
  );
}
