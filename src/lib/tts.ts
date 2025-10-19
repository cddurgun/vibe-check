/**
 * Text-to-Speech Library using EdgeTTS
 * Provides natural-sounding voice synthesis using Microsoft Edge's TTS service
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

// Available voices (can be expanded)
export const VOICES = {
  AVA_NEURAL: 'en-US-AvaNeural', // Female, natural
  ANDREW_NEURAL: 'en-US-AndrewNeural', // Male, natural
  EMMA_NEURAL: 'en-US-EmmaNeural', // Female, professional
  BRIAN_NEURAL: 'en-US-BrianNeural', // Male, professional
  ARIA_NEURAL: 'en-US-AriaNeural', // Female, conversational
  GUY_NEURAL: 'en-US-GuyNeural', // Male, conversational
} as const;

export type Voice = (typeof VOICES)[keyof typeof VOICES];

export interface TTSOptions {
  voice?: Voice;
  outputDir?: string;
}

/**
 * Generate speech from text using EdgeTTS
 */
export async function generateSpeech(
  text: string,
  options: TTSOptions = {}
): Promise<string> {
  const {
    voice = VOICES.AVA_NEURAL,
    outputDir = path.join(process.cwd(), 'public', 'audio'),
  } = options;

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Generate unique filename
  const filename = `speech_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.mp3`;
  const outputPath = path.join(outputDir, filename);

  // Path to Python script and venv
  const scriptPath = path.join(process.cwd(), 'scripts', 'tts.py');
  const pythonPath = path.join(process.cwd(), 'venv', 'bin', 'python');

  try {
    // Execute Python script
    const { stdout, stderr } = await execAsync(
      `"${pythonPath}" "${scriptPath}" "${text}" "${outputPath}" "${voice}"`
    );

    console.log('TTS Generation:', stderr); // EdgeTTS logs to stderr

    // Return the public URL
    const publicUrl = `/audio/${filename}`;
    return publicUrl;
  } catch (error) {
    console.error('Error generating speech:', error);
    throw new Error('Failed to generate speech');
  }
}

/**
 * Clean up old audio files (optional maintenance function)
 */
export async function cleanupOldAudio(maxAgeHours: number = 24): Promise<number> {
  const audioDir = path.join(process.cwd(), 'public', 'audio');

  if (!fs.existsSync(audioDir)) {
    return 0;
  }

  const now = Date.now();
  const maxAge = maxAgeHours * 60 * 60 * 1000;
  let deletedCount = 0;

  const files = fs.readdirSync(audioDir);

  for (const file of files) {
    const filePath = path.join(audioDir, file);
    const stats = fs.statSync(filePath);
    const age = now - stats.mtimeMs;

    if (age > maxAge) {
      fs.unlinkSync(filePath);
      deletedCount++;
    }
  }

  return deletedCount;
}

/**
 * Get available voices
 */
export function getAvailableVoices(): { name: string; voice: string }[] {
  return [
    { name: 'Ava (Female, Natural)', voice: VOICES.AVA_NEURAL },
    { name: 'Andrew (Male, Natural)', voice: VOICES.ANDREW_NEURAL },
    { name: 'Emma (Female, Professional)', voice: VOICES.EMMA_NEURAL },
    { name: 'Brian (Male, Professional)', voice: VOICES.BRIAN_NEURAL },
    { name: 'Aria (Female, Conversational)', voice: VOICES.ARIA_NEURAL },
    { name: 'Guy (Male, Conversational)', voice: VOICES.GUY_NEURAL },
  ];
}
