export const RADIO_LAYOUTS = ['vertical', 'horizontal', 'horizontal-stacked'] as const;
export const RADIO_OPTIONS = [
  { value: 'apple', label: 'Apple', disabled: false },
  { value: 'banana', label: 'Banana', disabled: false },
  { value: 'cherry', label: 'Cherry', disabled: true },
  { value: 'orange', label: 'Orange', disabled: false },
] as const;
export const RADIO_STATES = [
  { name: 'default', disabled: false },
  { name: 'disabled', disabled: true },
] as const;
