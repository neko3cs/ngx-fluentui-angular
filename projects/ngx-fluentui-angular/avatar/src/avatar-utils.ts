/** Named colors that `color="colorful"` picks from. The order matches React v9. */
export const AVATAR_COLORS = [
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

/** Picks a stable color for `text` with the same hash as React v9. */
export function getColorFor(text: string): (typeof AVATAR_COLORS)[number] {
  let hash = 0;
  for (let i = text.length - 1; i >= 0; i--) {
    const code = text.charCodeAt(i);
    const shift = i % 8;
    hash ^= (code << shift) + (code >> (8 - shift));
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

// Initials are not meaningful in these scripts, so React v9 shows the icon instead.
const UNSUPPORTED_SCRIPTS =
  /[\p{Script=Arabic}\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/** Returns up to two initials of `name`, or `''` when it has none. */
export function getInitials(name: string, isRtl: boolean, firstOnly: boolean): string {
  if (UNSUPPORTED_SCRIPTS.test(name)) {
    return '';
  }
  const words = name
    .replace(/[([{][^)\]}]*[)\]}]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  // Phone numbers (and empty names) have no initials.
  if (words.every((word) => /^\d+$/.test(word))) {
    return '';
  }
  const first = Array.from(words[0])[0].toUpperCase();
  if (firstOnly || words.length === 1) {
    return first;
  }
  const last = Array.from(words.at(-1)!)[0].toUpperCase();
  return isRtl ? last + first : first + last;
}

/** Returns the entry of the first `[limit, value]` whose limit is at least `size`. */
export const step = <V>(size: number, steps: readonly (readonly [number, V])[]): V =>
  steps.find(([limit]) => size <= limit)![1];

/** Step of `fontSizeBase*` and `lineHeightBase*` for the text in an avatar of `size` pixels. */
export const getFontStep = (size: number): number =>
  step(size, [
    [24, 100],
    [28, 200],
    [40, 300],
    [56, 400],
    [96, 500],
    [128, 600],
  ]);

/** Size in pixels of the icon in an avatar of `size` pixels. */
export const getIconSize = (size: number): number =>
  step(size, [
    [16, 12],
    [24, 16],
    [40, 20],
    [48, 24],
    [56, 28],
    [72, 32],
    [128, 48],
  ]);
