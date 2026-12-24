import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['projects/ngx-fluentui-angular/schematics/**/*.spec.ts'],
  },
});
