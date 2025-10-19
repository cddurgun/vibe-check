'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ProductAnalysis } from '@/lib/reverse-vibe';

interface MelodyPlayerProps {
  analysis: ProductAnalysis;
  melodyDescription: string;
}

export default function MelodyPlayer({ analysis, melodyDescription }: MelodyPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNote, setCurrentNote] = useState<number>(-1);
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Generate a simple melody based on the analysis
  const generateMelody = () => {
    // Map mood and pattern to actual notes
    const scales = {
      major: [0, 2, 4, 5, 7, 9, 11, 12], // C major scale intervals
      minor: [0, 2, 3, 5, 7, 8, 10, 12], // C minor scale intervals
    };

    const baseFreq = 261.63; // C4
    const scale = scales[analysis.tonality as 'major' | 'minor'] || scales.major;

    // Create melody pattern based on analysis
    let pattern: number[] = [];

    if (analysis.melodyPattern === 'rising') {
      pattern = [0, 1, 2, 3, 4, 5, 6, 7];
    } else if (analysis.melodyPattern === 'falling') {
      pattern = [7, 6, 5, 4, 3, 2, 1, 0];
    } else if (analysis.melodyPattern === 'repetitive') {
      pattern = [0, 2, 0, 2, 4, 2, 4, 2];
    } else {
      pattern = [0, 4, 2, 5, 3, 6, 4, 7]; // Complex
    }

    // Convert to frequencies
    return pattern.map(idx => {
      const semitone = scale[idx % scale.length];
      const octaveShift = Math.floor(idx / scale.length);
      return baseFreq * Math.pow(2, (semitone + octaveShift * 12) / 12);
    });
  };

  const playMelody = async () => {
    if (isPlaying) {
      stopMelody();
      return;
    }

    setIsPlaying(true);

    // Create audio context
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = new AudioContext();
    audioContextRef.current = audioContext;

    // Create gain node for volume control
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0.3;
    gainNode.connect(audioContext.destination);
    gainNodeRef.current = gainNode;

    const melody = generateMelody();
    const noteDuration = 60 / analysis.tempo; // Duration in seconds based on BPM

    // Play each note
    for (let i = 0; i < melody.length; i++) {
      if (!isPlaying) break;

      setCurrentNote(i);

      const oscillator = audioContext.createOscillator();
      oscillator.type = analysis.instruments.includes('synth') ? 'sine' : 'triangle';
      oscillator.frequency.value = melody[i];

      const noteGain = audioContext.createGain();
      noteGain.gain.setValueAtTime(0, audioContext.currentTime);
      noteGain.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
      noteGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + noteDuration);

      oscillator.connect(noteGain);
      noteGain.connect(gainNode);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + noteDuration);

      await new Promise(resolve => setTimeout(resolve, noteDuration * 1000));
    }

    setIsPlaying(false);
    setCurrentNote(-1);
  };

  const stopMelody = () => {
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsPlaying(false);
    setCurrentNote(-1);
  };

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="text-5xl">🎵</div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold mb-2">Your Product's Melody</h2>
          <p className="text-muted-foreground">{melodyDescription}</p>
        </div>
      </div>

      {/* Musical DNA Display */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-secondary/20 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Style</div>
          <div className="font-semibold capitalize">{analysis.style}</div>
        </div>
        <div className="bg-secondary/20 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Mood</div>
          <div className="font-semibold capitalize">{analysis.mood}</div>
        </div>
        <div className="bg-secondary/20 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Tempo</div>
          <div className="font-semibold">{analysis.tempo} BPM</div>
        </div>
        <div className="bg-secondary/20 rounded-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Tonality</div>
          <div className="font-semibold capitalize">{analysis.tonality}</div>
        </div>
      </div>

      {/* Instruments */}
      <div className="mb-6">
        <div className="text-sm text-muted-foreground mb-2">Instruments</div>
        <div className="flex flex-wrap gap-2">
          {analysis.instruments.map((instrument, i) => (
            <span
              key={i}
              className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm capitalize"
            >
              {instrument}
            </span>
          ))}
        </div>
      </div>

      {/* Visual Melody Pattern */}
      <div className="mb-6">
        <div className="text-sm text-muted-foreground mb-3">Melody Pattern</div>
        <div className="flex items-end gap-1 h-20">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const heights = analysis.melodyPattern === 'rising'
              ? [20, 30, 40, 50, 60, 70, 80, 90]
              : analysis.melodyPattern === 'falling'
              ? [90, 80, 70, 60, 50, 40, 30, 20]
              : [40, 70, 40, 70, 60, 50, 60, 80];

            return (
              <motion.div
                key={i}
                className={`flex-1 rounded-t-lg transition-all ${
                  currentNote === i
                    ? 'bg-primary'
                    : 'bg-secondary/50'
                }`}
                style={{ height: `${heights[i]}%` }}
                animate={{
                  opacity: currentNote === i ? 1 : 0.5,
                  scale: currentNote === i ? 1.1 : 1,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Play Button */}
      <button
        onClick={playMelody}
        disabled={isPlaying && currentNote >= 0}
        className="w-full px-6 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-70 flex items-center justify-center gap-3"
      >
        {isPlaying ? (
          <>
            <div className="animate-pulse">🔊</div>
            Playing Melody...
          </>
        ) : (
          <>
            <span>▶️</span>
            Play Melody
          </>
        )}
      </button>

      <p className="text-xs text-muted-foreground text-center mt-4">
        This is a simple synthesized preview. The actual melody represents your product's visual vibe.
      </p>
    </div>
  );
}
