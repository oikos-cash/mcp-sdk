import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: true,
    target: 'es2022',
    outDir: 'dist',
  },
  {
    entry: { 'connectors/rest': 'src/connectors/rest.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: false,
    target: 'es2022',
    outDir: 'dist',
  },
  {
    entry: ['bin/oikos-mcp-server.ts'],
    format: ['esm'],
    splitting: false,
    sourcemap: false,
    clean: false,
    target: 'es2022',
    outDir: 'dist/bin',
    banner: { js: '#!/usr/bin/env node' },
  },
  {
    entry: ['bin/oikos-rest-server.ts'],
    format: ['esm'],
    splitting: false,
    sourcemap: false,
    clean: false,
    target: 'es2022',
    outDir: 'dist/bin',
    banner: { js: '#!/usr/bin/env node' },
  },
]);
