'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import RefinementPanel from '@/components/RefinementPanel';
import TTSPlayer from '@/components/TTSPlayer';
import ProductCheckout from '@/components/ProductCheckout';

interface VibeResult {
  emotionalDna: any;
  brandIdentity: any;
  marketingCopy: any;
  productMockups: any[];
  websiteTheme: string;
  inputType?: string;
  inputData?: any;
}

export default function ResultsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [result, setResult] = useState<VibeResult | null>(null);
  const [activeSection, setActiveSection] = useState<'overview' | 'brand' | 'products' | 'website' | 'refine' | 'shop'>('overview');
  const [savedVibeId, setSavedVibeId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [lastChanges, setLastChanges] = useState<string[]>([]);

  useEffect(() => {
    const storedResult = sessionStorage.getItem('vibeResult');
    if (storedResult) {
      setResult(JSON.parse(storedResult));
    } else {
      router.push('/create');
    }
  }, [router]);

  const handleSaveVibe = async () => {
    if (!session) {
      setSaveMessage({ type: 'error', text: 'Please sign in to save your vibe' });
      setTimeout(() => router.push('/signin'), 2000);
      return;
    }

    if (!result) return;

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const response = await fetch('/api/vibes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: result.marketingCopy.brandName,
          inputType: result.inputType || 'unknown',
          inputData: result.inputData || {},
          emotionalDna: result.emotionalDna,
          brandIdentity: result.brandIdentity,
          marketingCopy: result.marketingCopy,
          productMockups: result.productMockups,
          websiteTheme: result.websiteTheme,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save vibe');
      }

      const data = await response.json();
      setSavedVibeId(data.generation?.id || null);
      setSaveMessage({ type: 'success', text: 'Vibe saved successfully! You can now shop for products.' });
      // Don't auto-redirect - let user shop
    } catch (error) {
      console.error('Save error:', error);
      setSaveMessage({ type: 'error', text: 'Failed to save vibe. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!result) return;

    setIsRefining(true);
    setLastChanges([]);

    try {
      const response = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction,
          currentVibe: result,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to refine vibe');
      }

      const data = await response.json();

      // Update the result with the refined vibe
      const updatedResult = {
        ...result,
        ...data.updatedVibe,
      };

      setResult(updatedResult);
      setLastChanges(data.changes || []);

      // Update session storage
      sessionStorage.setItem('vibeResult', JSON.stringify(updatedResult));

      // Optionally switch to overview tab to show changes
      if (activeSection === 'refine') {
        setActiveSection('overview');
      }
    } catch (error) {
      console.error('Refinement error:', error);
      alert('Failed to refine vibe. Please try again.');
    } finally {
      setIsRefining(false);
    }
  };

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  const { emotionalDna, brandIdentity, marketingCopy, productMockups, websiteTheme } = result;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <div className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-lg z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold gradient-text">
              Vibe Check
            </Link>
            <div className="flex gap-4 items-center">
              <Link
                href="/create"
                className="px-4 py-2 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
              >
                Create New
              </Link>
              <button
                onClick={handleSaveVibe}
                disabled={isSaving}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Saving...' : 'Save Vibe'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Save Message */}
      {saveMessage && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`container mx-auto px-4 pt-4`}
        >
          <div
            className={`max-w-md mx-auto px-6 py-3 rounded-lg ${
              saveMessage.type === 'success'
                ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                : 'bg-destructive/10 text-destructive border border-destructive/20'
            }`}
          >
            {saveMessage.text}
          </div>
        </motion.div>
      )}

      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 gradient-text">
              {marketingCopy.brandName}
            </h1>
            <p className="text-2xl text-muted-foreground mb-6">
              {marketingCopy.tagline}
            </p>

            {/* Voice Narration */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="bg-card rounded-lg border border-border p-4">
                <TTSPlayer
                  text={`${marketingCopy.brandName}. ${marketingCopy.tagline}. ${marketingCopy.productDescription.short}`}
                  voice="en-US-AvaNeural"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              {emotionalDna.keywords.map((keyword: string, i: number) => (
                <span
                  key={i}
                  className="px-4 py-2 bg-secondary/50 rounded-full text-sm"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          {/* Emotional DNA Overview */}
          <div className="max-w-4xl mx-auto mb-12">
            <div className="bg-card rounded-lg border border-border p-8">
              <h2 className="text-2xl font-bold mb-6">Your Vibe DNA</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm text-muted-foreground mb-2">Mood</h3>
                  <p className="text-lg font-semibold capitalize">{emotionalDna.mood}</p>
                </div>
                <div>
                  <h3 className="text-sm text-muted-foreground mb-2">Era</h3>
                  <p className="text-lg font-semibold capitalize">{emotionalDna.era}</p>
                </div>
                <div>
                  <h3 className="text-sm text-muted-foreground mb-2">Energy</h3>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-secondary/30 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${emotionalDna.energy}%` }}
                      />
                    </div>
                    <span className="text-sm">{emotionalDna.energy}/100</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm text-muted-foreground mb-2">Tempo</h3>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-secondary/30 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${emotionalDna.tempo}%` }}
                      />
                    </div>
                    <span className="text-sm">{emotionalDna.tempo}/100</span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-sm text-muted-foreground mb-3">Color Palette</h3>
                <div className="flex gap-3">
                  {emotionalDna.colors.map((color: string, i: number) => (
                    <div key={i} className="flex-1">
                      <div
                        className="h-16 rounded-lg border border-border"
                        style={{ backgroundColor: color }}
                      />
                      <p className="text-xs text-center mt-2 text-muted-foreground">
                        {color}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-4 mb-8 justify-center flex-wrap">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'brand', label: 'Brand Identity' },
              { id: 'products', label: 'Products' },
              { id: 'website', label: 'Website' },
              { id: 'shop', label: '🛍️ Shop' },
              { id: 'refine', label: '✨ Refine' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as any)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  activeSection === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary hover:bg-secondary/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Sections */}
          {activeSection === 'overview' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="bg-card rounded-lg border border-border p-8">
                <h2 className="text-2xl font-bold mb-4">About</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {marketingCopy.productDescription.long}
                </p>
              </div>

              <div className="bg-card rounded-lg border border-border p-8">
                <h2 className="text-2xl font-bold mb-4">Social Media</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Instagram</h3>
                    <p className="text-muted-foreground">{marketingCopy.socialMedia.instagram}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Twitter</h3>
                    <p className="text-muted-foreground">{marketingCopy.socialMedia.twitter}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Facebook</h3>
                    <p className="text-muted-foreground">{marketingCopy.socialMedia.facebook}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'brand' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="bg-card rounded-lg border border-border p-8">
                <h2 className="text-2xl font-bold mb-6">Logo</h2>
                {brandIdentity.logo.url && (
                  <div className="relative aspect-square max-w-md mx-auto rounded-lg overflow-hidden border border-border">
                    <Image
                      src={brandIdentity.logo.url}
                      alt="Generated logo"
                      fill
                      className="object-contain"
                    />
                  </div>
                )}
              </div>

              <div className="bg-card rounded-lg border border-border p-8">
                <h2 className="text-2xl font-bold mb-6">Typography</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm text-muted-foreground mb-2">Heading Font</h3>
                    <p className="text-2xl font-bold">{brandIdentity.typography.headingFont}</p>
                  </div>
                  <div>
                    <h3 className="text-sm text-muted-foreground mb-2">Body Font</h3>
                    <p className="text-lg">{brandIdentity.typography.bodyFont}</p>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-lg border border-border p-8">
                <h2 className="text-2xl font-bold mb-6">Color System</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries(brandIdentity.colors).map(([name, color]) => (
                    <div key={name} className="flex items-center gap-4">
                      <div
                        className="w-16 h-16 rounded-lg border border-border"
                        style={{ backgroundColor: color as string }}
                      />
                      <div>
                        <p className="font-semibold capitalize">{name}</p>
                        <p className="text-sm text-muted-foreground">{color as string}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'products' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-6xl mx-auto"
            >
              <div className="grid md:grid-cols-2 gap-8">
                {productMockups.map((product, i) => (
                  <div key={i} className="bg-card rounded-lg border border-border p-6">
                    <div className="relative aspect-square rounded-lg overflow-hidden border border-border mb-4">
                      {product.imageUrl && (
                        <Image
                          src={product.imageUrl}
                          alt={product.description}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>
                    <h3 className="text-lg font-semibold capitalize">{product.type}</h3>
                    <p className="text-muted-foreground">{product.description}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeSection === 'website' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-6xl mx-auto"
            >
              <div className="bg-card rounded-lg border border-border p-8">
                <h2 className="text-2xl font-bold mb-6">Website Preview</h2>
                <div className="bg-background border border-border rounded-lg overflow-hidden">
                  <iframe
                    srcDoc={websiteTheme}
                    className="w-full h-[600px]"
                    title="Website Preview"
                  />
                </div>
                <div className="mt-4 flex gap-4">
                  <button className="px-6 py-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors">
                    View Code
                  </button>
                  <button className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity">
                    Download HTML
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'shop' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-6xl mx-auto"
            >
              <ProductCheckout
                vibeId={savedVibeId || undefined}
                productMockups={productMockups}
              />
            </motion.div>
          )}

          {activeSection === 'refine' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-4xl mx-auto"
            >
              <RefinementPanel
                onRefine={handleRefine}
                isRefining={isRefining}
                lastChanges={lastChanges}
              />

              {/* Help Section */}
              <div className="mt-8 p-6 bg-secondary/20 rounded-lg border border-border">
                <h3 className="text-lg font-semibold mb-3">💡 How Refinement Works</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Use <strong>voice</strong> or <strong>text</strong> to describe your desired changes</li>
                  <li>• Say things like "make it darker", "add purple", "more energetic", etc.</li>
                  <li>• The AI will update your vibe while keeping the core essence</li>
                  <li>• Major changes (colors, mood) regenerate everything; minor tweaks update copy only</li>
                  <li>• You can refine multiple times until you're happy with the result</li>
                </ul>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
