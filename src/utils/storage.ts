import { UserStats } from '../types';

const STORAGE_KEY = 'gm_chess_user_profile_v1';

const DEFAULT_GUEST_PREFIXES = [
  'Grandmaster', 'Nimzo', 'Sicilian', 'Fischer', 'Tal', 'Capablanca',
  'Alekhine', 'Morphy', 'Karpov', 'Kasparov', 'KnightRider', 'BishopBlade'
];

export function getOrCreateUserProfile(): UserStats {
  if (typeof window === 'undefined') {
    return createDefaultGuestProfile();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.id) {
        return parsed;
      }
    }
  } catch {
    // Ignore error and generate new
  }

  const newProfile = createDefaultGuestProfile();
  saveUserProfile(newProfile);
  // Also sync to server in background
  syncProfileWithServer(newProfile);
  return newProfile;
}

function createDefaultGuestProfile(): UserStats {
  const randomNum = Math.floor(100 + Math.random() * 900);
  const randomPrefix = DEFAULT_GUEST_PREFIXES[Math.floor(Math.random() * DEFAULT_GUEST_PREFIXES.length)];
  const userId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const username = `${randomPrefix}_${randomNum}`;

  return {
    id: userId,
    username,
    isGuest: true,
    avatar: '♟️',
    rating: 1200,
    peakRating: 1200,
    seasonTier: 'Silver',
    seasonPoints: 50,
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    winStreak: 0,
    bestWinStreak: 0,
    avgAccuracy: 82.5,
    ratingHistory: [
      {
        date: new Date().toISOString().split('T')[0],
        rating: 1200,
        opponent: 'Placement Placement',
        result: 'draw',
      },
    ],
    createdAt: new Date().toISOString(),
  };
}

export function saveUserProfile(profile: UserStats): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Storage full or unavailable
    }
  }
}

export async function syncProfileWithServer(profile: UserStats): Promise<UserStats> {
  try {
    const res = await fetch('/api/user/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    if (res.ok) {
      const serverData = await res.json();
      if (serverData && serverData.profile) {
        saveUserProfile(serverData.profile);
        return serverData.profile;
      }
    }
  } catch (err) {
    console.warn('Could not sync profile to cloud storage, working offline:', err);
  }
  return profile;
}

export function calculateNewRating(
  currentRating: number,
  opponentRating: number,
  result: 'win' | 'loss' | 'draw'
): { newRating: number; change: number } {
  const K = 32; // Standard Elo K-factor
  const expected = 1 / (1 + Math.pow(10, (opponentRating - currentRating) / 400));
  const actual = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
  const change = Math.round(K * (actual - expected));
  const newRating = Math.max(100, currentRating + change);
  return { newRating, change };
}

export function getTierFromRating(rating: number): UserStats['seasonTier'] {
  if (rating >= 2500) return 'Grandmaster';
  if (rating >= 2300) return 'Master';
  if (rating >= 2000) return 'Diamond';
  if (rating >= 1700) return 'Platinum';
  if (rating >= 1400) return 'Gold';
  if (rating >= 1200) return 'Silver';
  return 'Bronze';
}
