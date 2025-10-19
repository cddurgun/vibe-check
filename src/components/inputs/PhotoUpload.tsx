'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface PhotoUploadProps {
  onImageSelect: (imageData: string, file: File) => void;
  isAnalyzing?: boolean;
}

export default function PhotoUpload({ onImageSelect, isAnalyzing }: PhotoUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setPreview(result);
        onImageSelect(result, file);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
    },
    maxFiles: 1,
    disabled: isAnalyzing,
  });

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <div className="text-6xl mb-4">📸</div>
      <h3 className="text-2xl font-semibold mb-4">Photo Upload</h3>
      <p className="text-muted-foreground mb-8 text-center max-w-md">
        Upload a photo that inspires you. We'll extract colors, lighting, and mood
        to create your vibe.
      </p>

      {!preview ? (
        <div
          {...getRootProps()}
          className={`w-full max-w-md border-2 border-dashed rounded-lg p-12 text-center transition-all cursor-pointer ${
            isDragActive
              ? 'border-primary bg-primary/10'
              : 'border-border hover:border-primary/50 hover:bg-secondary/30'
          } ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <input {...getInputProps()} />
          <div className="text-4xl mb-4">
            {isDragActive ? '📥' : '🖼️'}
          </div>
          <p className="text-muted-foreground">
            {isDragActive
              ? 'Drop the image here...'
              : 'Drop an image here or click to browse'}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            PNG, JPG, GIF, or WebP
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="relative aspect-square rounded-lg overflow-hidden border border-border mb-4">
            <Image
              src={preview}
              alt="Uploaded preview"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => {
                setPreview(null);
              }}
              disabled={isAnalyzing}
              className="flex-1 px-6 py-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors disabled:opacity-50"
            >
              Change Image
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
                'Analyze Photo'
              )}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
