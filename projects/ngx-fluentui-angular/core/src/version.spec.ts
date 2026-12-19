import { describe, expect, it } from 'vitest';
import { FUI_VERSION } from './version';

describe('FUI_VERSION', () => {
  it('exposes a non-empty semantic version string', () => {
    expect(FUI_VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });
});
