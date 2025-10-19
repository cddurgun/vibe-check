'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TTSPlayerProps {
  text: string;
  voice?: string;
  autoPlay?: boolean;
  onPlay?: () => void;
  onComplete?: () => void;
}

export default function TTSPlayer({
  text,
  voice = 'en-US-AvaNeural',
  autoPlay = false,
  onPlay,
  onComplete,
}: TTSPlayerProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (autoPlay && text) {
      handleGenerate();
    }
  }, [autoPlay, text]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate speech');
      }

      const data = await response.json();
      setAudioUrl(data.audioUrl);

      // Auto-play if enabled
      if (autoPlay) {
        setTimeout(() => {
          audioRef.current?.play();
        }, 100);
      }
    } catch (err) {
      console.error('TTS Generation error:', err);
      setError('Failed to generate speech. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlay = () => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      onPlay?.();
    } else if (!audioUrl) {
      handleGenerate();
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    onComplete?.();
  };

  return (
    <div className="flex items-center gap-3">
      {/* Play/Pause Button */}
      <motion.button
        onClick={isPlaying ? handlePause : handlePlay}
        disabled={isGenerating}
        className={`flex items-center justify-center w-12 h-12 rounded-full transition-all ${
          isGenerating
            ? 'bg-secondary cursor-not-allowed'
            : 'bg-primary text-primary-foreground hover:opacity-90'
        }`}
        whileHover={{ scale: isGenerating ? 1 : 1.05 }}
        whileTap={{ scale: isGenerating ? 1 : 0.95 }}
      >
        {isGenerating ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
        ) : isPlaying ? (
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
          </svg>
        ) : (
          <svg
            className="w-5 h-5 ml-0.5"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </motion.button>

      {/* Text Preview */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-muted-foreground truncate">{text}</p>
        {error && (
          <p className="text-xs text-destructive mt-1">{error}</p>
        )}
      </div>

      {/* Voice Indicator */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-secondary/50 rounded-lg">
        <span className="text-xs text-muted-foreground">
          {voice === 'en-US-AvaNeural' ? '🎙️ Ava' : '🎙️'}
        </span>
      </div>

      {/* Hidden Audio Element */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={handleAudioEnded}
          onError={() => setError('Failed to play audio')}
        />
      )}
    </div>
  );
}
