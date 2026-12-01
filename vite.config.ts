/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  // Relative asset paths, so the build also works when served from a sub-folder.
  base: './',
  plugins: [preact()],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
