import { FUI_VERSION } from './version';

describe('FUI_VERSION', () => {
  it('空でないセマンティックバージョン文字列を公開すること', () => {
    expect(FUI_VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });
});
