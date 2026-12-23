import path from 'path';

import { defineConfig } from 'vitest/config';

/**
 * The fake-buyer eval: real Claude calls, so it never runs with the unit tests. Run it with `npm run eval`
 * (dev split) after a cost estimate and Nika's OK; the test split only for the final measurement.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      'server-only': path.resolve(__dirname, 'node_modules/server-only/empty.js'),
    },
  },
  test: {
    include: ['evals/run.eval.ts'],
    setupFiles: ['./evals/setup.ts'],
    testTimeout: 60 * 60 * 1_000,
    pool: 'forks',
  },
});
