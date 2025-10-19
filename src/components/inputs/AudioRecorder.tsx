'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface AudioRecorderProps {
  onAudioCapture: (audioBlob: Blob, audioUrl: string) => void;
  isAnalyzing?: boolean;
}

export default function AudioRecorder({ onAudioCapture, isAnalyzing }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        onAudioCapture(audioBlob, url);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          const newTime = prev + 1;
          // Auto-stop at 30 seconds
          if (newTime >= 30) {
            stopRecording();
          }
          return newTime;
        });
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please ensure you have granted permission.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const resetRecording = () => {
    setAudioUrl(null);
    setRecordingTime(0);
    setDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <div className="text-6xl mb-4">🎵</div>
      <h3 className="text-2xl font-semibold mb-4">Audio Input</h3>
      <p className="text-muted-foreground mb-8 text-center max-w-md">
        Hum, sing, or play a melody. We'll analyze the tempo, mood, and energy to
        create your vibe.
      </p>

      {!audioUrl ? (
        <div className="flex flex-col items-center gap-6">
          {/* Recording visualizer */}
          {isRecording && (
            <motion.div
              className="flex items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-red-500 rounded-full"
                  animate={{
                    height: [20, 60, 20],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.1,
                  }}
                />
              ))}
            </motion.div>
          )}

          {/* Recording timer */}
          {isRecording && (
            <div className="text-2xl font-mono text-red-500">
              {formatTime(recordingTime)} / 0:30
            </div>
          )}

          {/* Record button */}
          <motion.button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isAnalyzing}
            className={`w-24 h-24 rounded-full font-semibold transition-all disabled:opacity-50 ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-red-500 hover:bg-red-600'
            } text-white flex items-center justify-center`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isRecording ? (
              <div className="w-8 h-8 bg-white rounded-sm" />
            ) : (
              <div className="w-0 h-0 border-l-[16px] border-l-white border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent ml-1" />
            )}
          </motion.button>

          <p className="text-sm text-muted-foreground">
            {isRecording ? 'Click to stop recording' : 'Click to start recording (3-30 seconds)'}
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          {/* Audio player */}
          <div className="bg-secondary/30 rounded-lg p-6 mb-4">
            <audio
              ref={audioRef}
              src={audioUrl}
              controls
              className="w-full mb-2"
              onLoadedMetadata={(e) => {
                const audio = e.target as HTMLAudioElement;
                setDuration(Math.floor(audio.duration));
              }}
            />
            <div className="text-sm text-muted-foreground text-center">
              Duration: {formatTime(duration)}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={resetRecording}
              disabled={isAnalyzing}
              className="flex-1 px-6 py-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors disabled:opacity-50"
            >
              Re-record
            </button>
            <button
              disabled={isAnalyzing}
              className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isAnalyzing ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-pulse-glow">Analyzing</span>
                  <span className="animate-pulse">...</span>
                </span>
              ) : (
                'Analyze Audio'
              )}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
