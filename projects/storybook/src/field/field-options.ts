export const FIELD_SIZES = ['small', 'medium', 'large'] as const;
export const FIELD_ORIENTATIONS = ['vertical', 'horizontal'] as const;
export const FIELD_VALIDATION_STATES = ['none', 'error', 'warning', 'success'] as const;
export const FIELD_STATES = [
  { name: 'default', required: false, validationState: 'none', validationMessage: '', hint: '' },
  {
    name: 'required + hint',
    required: true,
    validationState: 'none',
    validationMessage: '',
    hint: 'Hint text for this field.',
  },
  {
    name: 'error',
    required: false,
    validationState: 'error',
    validationMessage: 'This is an error message.',
    hint: '',
  },
  {
    name: 'warning',
    required: false,
    validationState: 'warning',
    validationMessage: 'This is a warning message.',
    hint: '',
  },
  {
    name: 'success',
    required: false,
    validationState: 'success',
    validationMessage: 'This is a success message.',
    hint: '',
  },
] as const;
