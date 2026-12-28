export const AVATAR_SIZES = [16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96, 120, 128] as const;
export const AVATAR_SHAPES = ['circular', 'square'] as const;
export const AVATAR_COLORS = [
  'neutral',
  'brand',
  'colorful',
  'dark-red',
  'cranberry',
  'red',
  'pumpkin',
  'peach',
  'marigold',
  'gold',
  'brass',
  'brown',
  'forest',
  'seafoam',
  'dark-green',
  'light-teal',
  'teal',
  'steel',
  'blue',
  'royal-blue',
  'cornflower',
  'navy',
  'lavender',
  'purple',
  'grape',
  'lilac',
  'pink',
  'magenta',
  'plum',
  'beige',
  'mink',
  'platinum',
  'anchor',
] as const;
export const AVATAR_ACTIVES = ['unset', 'active', 'inactive'] as const;
export const AVATAR_ACTIVE_APPEARANCES = ['ring', 'shadow', 'ring-shadow'] as const;
export const AVATAR_PRESENCES = [
  'none',
  'available',
  'away',
  'blocked',
  'busy',
  'do-not-disturb',
  'offline',
  'out-of-office',
  'unknown',
] as const;

export type AvatarPresenceOption = (typeof AVATAR_PRESENCES)[number];
