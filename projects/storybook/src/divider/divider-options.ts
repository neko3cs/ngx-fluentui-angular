export const DIVIDER_APPEARANCES = ['default', 'subtle', 'brand', 'strong'] as const;
export const DIVIDER_ALIGN_CONTENTS = ['start', 'center', 'end'] as const;
export const DIVIDER_STATES = [
  { name: 'plain', label: '', inset: false, vertical: false },
  { name: 'with text', label: 'Section', inset: false, vertical: false },
  { name: 'inset', label: 'Inset', inset: true, vertical: false },
  { name: 'vertical', label: 'Or', inset: false, vertical: true },
] as const;
