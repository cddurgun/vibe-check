'use client';

import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

interface UserStats {
  totalVibes: number;
  totalOrders: number;
  memberSince: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<UserStats>({
    totalVibes: 0,
    totalOrders: 0,
    memberSince: '',
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
      return;
    }

    if (status === 'authenticated') {
      fetchUserStats();
    }
  }, [status, router]);

  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/profile/stats');
      if (!response.ok) throw new Error('Failed to fetch stats');

      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' });
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  const user = session?.user;
  const userInitial = user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U';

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
                href="/library"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                My Vibes
              </Link>
              <Link
                href="/create"
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Create New
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Profile Header */}
          <div className="bg-card rounded-lg border border-border p-8 mb-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              {/* Avatar */}
              <div className="relative">
                {user?.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || 'User'}
                    width={120}
                    height={120}
                    className="rounded-full border-4 border-primary/20"
                  />
                ) : (
                  <div className="w-[120px] h-[120px] rounded-full border-4 border-primary/20 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                    <span className="text-5xl font-bold text-primary">{userInitial}</span>
                  </div>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                  {user?.name || 'Anonymous User'}
                </h1>
                <p className="text-muted-foreground mb-4">{user?.email}</p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <div className="px-4 py-2 bg-secondary/50 rounded-lg text-sm">
                    📅 Member since {new Date(stats.memberSince).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-card rounded-lg border border-border p-6"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">🎨</div>
                <div>
                  <div className="text-3xl font-bold text-primary">{stats.totalVibes}</div>
                  <div className="text-muted-foreground">Vibes Created</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-card rounded-lg border border-border p-6"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">📦</div>
                <div>
                  <div className="text-3xl font-bold text-primary">{stats.totalOrders}</div>
                  <div className="text-muted-foreground">Orders Placed</div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-card rounded-lg border border-border p-6 mb-6"
          >
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <Link
                href="/create"
                className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20 hover:border-primary/50 transition-all group"
              >
                <div className="text-4xl group-hover:scale-110 transition-transform">✨</div>
                <div className="text-center">
                  <div className="font-semibold">Create Vibe</div>
                  <div className="text-xs text-muted-foreground">Start new project</div>
                </div>
              </Link>

              <Link
                href="/library"
                className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg border border-border hover:border-primary/50 transition-all group"
              >
                <div className="text-4xl group-hover:scale-110 transition-transform">📚</div>
                <div className="text-center">
                  <div className="font-semibold">My Library</div>
                  <div className="text-xs text-muted-foreground">View all vibes</div>
                </div>
              </Link>

              <button
                onClick={handleSignOut}
                className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-lg border border-destructive/20 hover:border-destructive/50 transition-all group"
              >
                <div className="text-4xl group-hover:scale-110 transition-transform">🚪</div>
                <div className="text-center">
                  <div className="font-semibold">Sign Out</div>
                  <div className="text-xs text-muted-foreground">End session</div>
                </div>
              </button>
            </div>
          </motion.div>

          {/* Account Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-card rounded-lg border border-border p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Account Information</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-border">
                <div>
                  <div className="font-medium">Email Address</div>
                  <div className="text-sm text-muted-foreground">{user?.email}</div>
                </div>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-border">
                <div>
                  <div className="font-medium">Display Name</div>
                  <div className="text-sm text-muted-foreground">{user?.name || 'Not set'}</div>
                </div>
              </div>
              <div className="flex justify-between items-center py-3">
                <div>
                  <div className="font-medium">Account Status</div>
                  <div className="text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
