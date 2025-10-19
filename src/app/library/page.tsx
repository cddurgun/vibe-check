'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface Generation {
  id: string;
  projectId: string;
  inputType: string;
  emotionalDna: any;
  marketingCopy: any;
  brandIdentity: any;
  createdAt: string;
  project: {
    name: string;
  };
}

export default function LibraryPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [vibes, setVibes] = useState<Generation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
      return;
    }

    if (status === 'authenticated') {
      fetchVibes();
    }
  }, [status, router]);

  const fetchVibes = async () => {
    try {
      const response = await fetch('/api/vibes');
      if (!response.ok) throw new Error('Failed to fetch vibes');

      const data = await response.json();
      setVibes(data.generations || []);
    } catch (error) {
      console.error('Error fetching vibes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this vibe?')) return;

    setDeleteId(id);
    try {
      const response = await fetch(`/api/vibes?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete vibe');

      setVibes((prev) => prev.filter((v) => v.id !== id));
    } catch (error) {
      console.error('Error deleting vibe:', error);
      alert('Failed to delete vibe');
    } finally {
      setDeleteId(null);
    }
  };

  const handleView = (vibe: Generation) => {
    // Store the vibe data in session storage and navigate to results
    const vibeResult = {
      emotionalDna: vibe.emotionalDna,
      brandIdentity: vibe.brandIdentity,
      marketingCopy: vibe.marketingCopy,
      productMockups: (vibe as any).productMockups || [],
      websiteTheme: (vibe as any).websiteTheme || '',
      inputType: vibe.inputType,
      inputData: (vibe as any).inputData || {},
    };

    sessionStorage.setItem('vibeResult', JSON.stringify(vibeResult));
    router.push('/results');
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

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
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Create New
              </Link>
              <div className="px-4 py-2 bg-secondary/50 rounded-lg text-sm">
                {session?.user?.name || session?.user?.email}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2">My Vibes</h1>
              <p className="text-muted-foreground">
                {vibes.length} {vibes.length === 1 ? 'vibe' : 'vibes'} created
              </p>
            </div>
          </div>

          {vibes.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🎨</div>
              <h2 className="text-2xl font-semibold mb-2">No vibes yet</h2>
              <p className="text-muted-foreground mb-8">
                Create your first vibe to get started
              </p>
              <Link
                href="/create"
                className="inline-block px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Create Your First Vibe
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vibes.map((vibe, index) => (
                <motion.div
                  key={vibe.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="bg-card rounded-lg border border-border overflow-hidden hover:border-primary/50 transition-all group"
                >
                  {/* Color Preview */}
                  <div className="h-32 flex">
                    {vibe.emotionalDna.colors.slice(0, 5).map((color: string, i: number) => (
                      <div
                        key={i}
                        className="flex-1 transition-all group-hover:scale-105"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2">
                      {vibe.marketingCopy?.brandName || vibe.project.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {vibe.marketingCopy?.tagline || 'No tagline'}
                    </p>

                    <div className="flex gap-2 flex-wrap mb-4">
                      {vibe.emotionalDna.keywords.slice(0, 3).map((keyword: string, i: number) => (
                        <span
                          key={i}
                          className="px-3 py-1 bg-secondary/50 rounded-full text-xs"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                      <span className="capitalize">{vibe.inputType}</span>
                      <span>•</span>
                      <span>{new Date(vibe.createdAt).toLocaleDateString()}</span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleView(vibe)}
                        className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDelete(vibe.id)}
                        disabled={deleteId === vibe.id}
                        className="px-4 py-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-colors disabled:opacity-50"
                      >
                        {deleteId === vibe.id ? '...' : '🗑️'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
