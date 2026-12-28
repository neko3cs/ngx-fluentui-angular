export const PERSONA_SIZES = [
  'extra-small',
  'small',
  'medium',
  'large',
  'extra-large',
  'huge',
] as const;
export const PERSONA_TEXT_POSITIONS = ['after', 'before', 'below'] as const;
export const PERSONA_TEXT_ALIGNMENTS = ['start', 'center'] as const;
export const PERSONA_PRESENCES = [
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

export type PersonaPresenceOption = (typeof PERSONA_PRESENCES)[number];
