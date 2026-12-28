export const LINK_APPEARANCES = ['default', 'subtle'] as const;
export const LINK_STATES = [
  { name: 'default', inline: false, disabled: false, disabledFocusable: false },
  { name: 'inline', inline: true, disabled: false, disabledFocusable: false },
  { name: 'disabled', inline: false, disabled: true, disabledFocusable: false },
  { name: 'disabledFocusable', inline: false, disabled: true, disabledFocusable: true },
] as const;
