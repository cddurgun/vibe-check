'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { REFINEMENT_EXAMPLES } from '@/lib/vibe-refiner';

interface RefinementPanelProps {
  onRefine: (instruction: string) => Promise<void>;
  isRefining: boolean;
  lastChanges?: string[];
}

export default function RefinementPanel({
  onRefine,
  isRefining,
  lastChanges,
}: RefinementPanelProps) {
  const [instruction, setInstruction] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showExamples, setShowExamples] = useState(true);

  // Voice input setup
  useEffect(() => {
    if (!isListening) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition not supported in this browser');
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      console.log('🎤 Voice recognition started');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      console.log('📝 Transcript:', transcript);
      setInstruction(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('❌ Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();

    return () => {
      try {
        recognition.stop();
      } catch (e) {
        // Ignore errors on cleanup
      }
    };
  }, [isListening]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instruction.trim() || isRefining) return;

    setShowExamples(false);
    await onRefine(instruction);
    setInstruction(''); // Clear after successful refinement
  };

  const handleExampleClick = (example: string) => {
    setInstruction(example);
    setShowExamples(false);
  };

  const handleVoiceClick = () => {
    setIsListening(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-lg border border-border p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold mb-1">Refine Your Vibe</h3>
          <p className="text-sm text-muted-foreground">
            Tell us how to adjust your vibe using voice or text
          </p>
        </div>
        <div className="text-4xl">🎨</div>
      </div>

      {/* Refinement Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            type="text"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g., Make it darker, Add more gold..."
            className="w-full px-4 py-3 bg-secondary/30 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary pr-12"
            disabled={isRefining || isListening}
          />

          {/* Voice Button */}
          <button
            type="button"
            onClick={handleVoiceClick}
            disabled={isRefining || isListening}
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all ${
              isListening
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            🎤
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!instruction.trim() || isRefining || isListening}
          className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isRefining ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
              Refining...
            </>
          ) : isListening ? (
            <>
              <div className="animate-pulse">🎤</div>
              Listening...
            </>
          ) : (
            <>
              <span>✨</span>
              Refine Vibe
            </>
          )}
        </button>
      </form>

      {/* Example Commands */}
      <AnimatePresence>
        {showExamples && !isRefining && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-border"
          >
            <p className="text-sm text-muted-foreground mb-3">
              Try these examples:
            </p>
            <div className="flex flex-wrap gap-2">
              {REFINEMENT_EXAMPLES.slice(0, 6).map((example, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleExampleClick(example)}
                  className="px-3 py-1.5 bg-secondary/50 hover:bg-secondary text-sm rounded-full transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Last Changes */}
      <AnimatePresence>
        {lastChanges && lastChanges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-lg"
          >
            <p className="text-sm font-semibold text-green-500 mb-2">
              ✅ Changes Applied:
            </p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {lastChanges.map((change, i) => (
                <li key={i}>• {change}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help Text */}
      {!showExamples && !isRefining && !lastChanges && (
        <p className="mt-4 text-xs text-muted-foreground text-center">
          💡 You can use voice or type commands like &quot;make it darker&quot;,
          &quot;add purple&quot;, or &quot;more energetic&quot;
        </p>
      )}
    </motion.div>
  );
}
