'use client';

import { useState } from 'react';

export default function TestMiniPage() {
  const [prompt, setPrompt] = useState('A cute baby sea otter');
  const [size, setSize] = useState<'1024x1024' | '1024x1536' | '1536x1024'>('1024x1024');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTest = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/test-image-mini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, size }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate image');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">gpt-image-1-mini Test</h1>
          <p className="text-muted-foreground">
            Test the gpt-image-1-mini model implementation
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium mb-2">
              Prompt
            </label>
            <input
              id="prompt"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter image prompt..."
            />
          </div>

          <div>
            <label htmlFor="size" className="block text-sm font-medium mb-2">
              Size
            </label>
            <select
              id="size"
              value={size}
              onChange={(e) => setSize(e.target.value as any)}
              className="w-full px-4 py-2 bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="1024x1024">1024x1024 (Square)</option>
              <option value="1024x1536">1024x1536 (Portrait)</option>
              <option value="1536x1024">1536x1024 (Landscape)</option>
            </select>
          </div>

          <button
            onClick={handleTest}
            disabled={loading || !prompt}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Generating...' : 'Generate Image'}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500 rounded-lg">
            <h3 className="font-semibold text-red-500 mb-2">Error</h3>
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="p-4 bg-green-500/10 border border-green-500 rounded-lg">
              <h3 className="font-semibold text-green-500 mb-2">Success!</h3>
              <div className="text-sm space-y-1">
                <p>Duration: {result.duration}</p>
                <p>Size: {result.size}</p>
                <p>Base64 Length: {result.b64Length.toLocaleString()} chars</p>
              </div>
            </div>

            {result.imageDataUrl && (
              <div className="space-y-2">
                <h3 className="font-semibold">Generated Image:</h3>
                <div className="border border-border rounded-lg overflow-hidden">
                  <img
                    src={result.imageDataUrl}
                    alt={result.prompt}
                    className="w-full h-auto"
                  />
                </div>
                <p className="text-sm text-muted-foreground">Prompt: {result.prompt}</p>
              </div>
            )}

            <details className="p-4 bg-muted rounded-lg">
              <summary className="cursor-pointer font-semibold">
                Raw Response Data
              </summary>
              <pre className="mt-4 text-xs overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
