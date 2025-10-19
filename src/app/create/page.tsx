'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PhotoUpload from '@/components/inputs/PhotoUpload';
import AudioRecorder from '@/components/inputs/AudioRecorder';
import VoiceInput from '@/components/inputs/VoiceInput';
import DrawingCanvas from '@/components/inputs/DrawingCanvas';

type InputTab = 'audio' | 'photo' | 'voice' | 'drawing';

export default function CreatePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<InputTab>('photo');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const tabs = [
    { id: 'audio' as const, label: 'Audio', icon: '🎵', description: 'Hum or sing' },
    { id: 'photo' as const, label: 'Photo', icon: '📸', description: 'Upload image' },
    { id: 'voice' as const, label: 'Voice', icon: '🗣️', description: 'Speak feeling' },
    { id: 'drawing' as const, label: 'Drawing', icon: '🎨', description: 'Draw scribble' },
  ];

  const handleAnalyze = async (inputType: string, inputData: string | Blob) => {
    setIsAnalyzing(true);
    try {
      // Step 1: Analyze the input to get emotional DNA
      const analyzeResponse = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputType, inputData }),
      });

      if (!analyzeResponse.ok) {
        throw new Error('Failed to analyze input');
      }

      const { emotionalDna } = await analyzeResponse.json();

      // Step 2: Generate complete vibe
      setIsGenerating(true);
      const generateResponse = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emotionalDna }),
      });

      if (!generateResponse.ok) {
        throw new Error('Failed to generate vibe');
      }

      const result = await generateResponse.json();

      // Store result in session storage and redirect to results page
      const resultWithInputInfo = {
        ...result,
        inputType,
        inputData: typeof inputData === 'string' ? inputData : 'blob',
      };
      sessionStorage.setItem('vibeResult', JSON.stringify(resultWithInputInfo));
      router.push('/results');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate vibe. Please try again.');
    } finally {
      setIsAnalyzing(false);
      setIsGenerating(false);
    }
  };

  const handlePhotoSelect = (imageData: string) => {
    handleAnalyze('photo', imageData);
  };

  const handleAudioCapture = (audioBlob: Blob, audioUrl: string) => {
    // For now, we'll use the URL. In production, you'd upload the blob
    handleAnalyze('audio', audioUrl);
  };

  const handleTextCapture = (text: string) => {
    handleAnalyze('voice', text);
  };

  const handleDrawingCapture = (imageData: string) => {
    handleAnalyze('drawing', imageData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold gradient-text">
              Vibe Check
            </Link>
            <div className="flex gap-4 items-center">
              <Link
                href="/library"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                My Vibes
              </Link>
              <Link
                href="/profile"
                className="px-4 py-2 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
              >
                Profile
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">
            Create Your Vibe
          </h1>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Choose an input method below to capture your vibe. We'll analyze it and
            generate a complete brand identity, products, and marketing materials.
          </p>

          {/* Tab Navigation */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`p-6 rounded-lg border-2 transition-all ${
                    activeTab === tab.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-secondary/30 hover:border-primary/50'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="text-4xl mb-2">{tab.icon}</div>
                  <div className="font-semibold mb-1">{tab.label}</div>
                  <div className="text-xs text-muted-foreground">{tab.description}</div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Input Area */}
          <div className="max-w-4xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-card rounded-lg border border-border p-8 min-h-[500px]"
              >
                {activeTab === 'photo' && (
                  <PhotoUpload
                    onImageSelect={handlePhotoSelect}
                    isAnalyzing={isAnalyzing || isGenerating}
                  />
                )}

                {activeTab === 'audio' && (
                  <AudioRecorder
                    onAudioCapture={handleAudioCapture}
                    isAnalyzing={isAnalyzing || isGenerating}
                  />
                )}

                {activeTab === 'voice' && (
                  <VoiceInput
                    onTextCapture={handleTextCapture}
                    isAnalyzing={isAnalyzing || isGenerating}
                  />
                )}

                {activeTab === 'drawing' && (
                  <DrawingCanvas
                    onDrawingCapture={handleDrawingCapture}
                    isAnalyzing={isAnalyzing || isGenerating}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Generation Status */}
          {(isAnalyzing || isGenerating) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto mt-8 p-6 bg-secondary/30 rounded-lg border border-border"
            >
              <div className="flex items-center justify-center gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                <div>
                  <div className="font-semibold">
                    {isAnalyzing && !isGenerating && 'Analyzing your vibe...'}
                    {isGenerating && 'Generating your complete vibe...'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {isAnalyzing && !isGenerating && 'Extracting emotional DNA from your input'}
                    {isGenerating && 'Creating brand identity, products, and marketing materials'}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
