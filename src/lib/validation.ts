import { z } from 'zod';

/**
 * Validation schema for emotional DNA
 */
export const emotionalDNASchema = z.object({
  colors: z
    .array(z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'))
    .min(3, 'At least 3 colors required')
    .max(10, 'Maximum 10 colors allowed'),
  mood: z.string().min(1).max(50),
  tempo: z.number().min(0).max(100),
  energy: z.number().min(0).max(100),
  era: z.string().min(1).max(50),
  keywords: z.array(z.string()).min(1).max(20),
  atmosphere: z.string().optional(),
  lighting: z.string().optional(),
});

/**
 * Validation schema for /api/analyze endpoint
 */
export const analyzeInputSchema = z.object({
  inputType: z.enum(['photo', 'audio', 'voice', 'drawing'], {
    errorMap: () => ({ message: 'Input type must be: photo, audio, voice, or drawing' }),
  }),
  inputData: z
    .string()
    .min(1, 'Input data is required')
    .max(10 * 1024 * 1024, 'Input data too large (max 10MB)'), // Max 10MB for base64
});

/**
 * Validation schema for /api/generate endpoint
 */
export const generateVibeSchema = z.object({
  emotionalDna: emotionalDNASchema,
});

/**
 * Validation schema for refinement requests
 */
export const refinementSchema = z.object({
  instruction: z
    .string()
    .min(3, 'Instruction must be at least 3 characters')
    .max(500, 'Instruction must be less than 500 characters'),
  currentVibe: z.any(), // Accept any structure for now
});

/**
 * Type exports for use in API routes
 */
export type EmotionalDNAInput = z.infer<typeof emotionalDNASchema>;
export type AnalyzeInput = z.infer<typeof analyzeInputSchema>;
export type GenerateVibeInput = z.infer<typeof generateVibeSchema>;
export type RefinementInput = z.infer<typeof refinementSchema>;
