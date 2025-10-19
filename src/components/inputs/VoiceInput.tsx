'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface VoiceInputProps {
  onTextCapture: (text: string) => void;
  isAnalyzing?: boolean;
}

export default function VoiceInput({ onTextCapture, isAnalyzing }: VoiceInputProps) {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if Web Speech API is supported
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setIsSupported(false);
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setText(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleAnalyze = () => {
    if (text.trim()) {
      onTextCapture(text);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <div className="text-6xl mb-4">🗣️</div>
      <h3 className="text-2xl font-semibold mb-4">Voice Input</h3>
      <p className="text-muted-foreground mb-8 text-center max-w-md">
        Describe how you're feeling or what vibe you want. Speak naturally or type
        it out.
      </p>

      <div className="w-full max-w-md">
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isListening || isAnalyzing}
            className="w-full h-32 px-4 py-3 bg-background border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
            placeholder="e.g., 'cozy rainy day' or 'nostalgic summer evening'"
          />
          {isListening && (
            <motion.div
              className="absolute top-2 right-2 flex items-center gap-2 bg-red-500 text-white px-3 py-1 rounded-full text-sm"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className="w-2 h-2 bg-white rounded-full" />
              Listening...
            </motion.div>
          )}
        </div>

        <div className="flex gap-4 mt-4">
          <button
            onClick={handleAnalyze}
            disabled={!text.trim() || isAnalyzing || isListening}
            className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isAnalyzing ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-pulse-glow">Analyzing</span>
                <span className="animate-pulse">...</span>
              </span>
            ) : (
              'Analyze Text'
            )}
          </button>

          {isSupported && (
            <button
              onClick={isListening ? stopListening : startListening}
              disabled={isAnalyzing}
              className={`px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-secondary hover:bg-secondary/80'
              }`}
            >
              {isListening ? '⏹️ Stop' : '🎤 Speak'}
            </button>
          )}
        </div>

        {!isSupported && (
          <p className="text-sm text-yellow-500 mt-2 text-center">
            Voice input is not supported in your browser. Please type instead.
          </p>
        )}

        <div className="mt-6 p-4 bg-secondary/30 rounded-lg">
          <p className="text-sm text-muted-foreground mb-2">Examples:</p>
          <div className="flex flex-wrap gap-2">
            {[
              'cozy rainy day',
              'energetic summer morning',
              'nostalgic autumn evening',
              'peaceful ocean sunset',
              'vibrant city night',
            ].map((example) => (
              <button
                key={example}
                onClick={() => setText(example)}
                disabled={isAnalyzing || isListening}
                className="px-3 py-1 bg-background border border-border rounded-full text-xs hover:border-primary transition-colors disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
