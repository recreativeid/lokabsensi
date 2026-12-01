import esbuild from 'esbuild';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const outFile = path.resolve('public/assets/app.js');
await mkdir(path.dirname(outFile), { recursive: true });

await esbuild.build({
  entryPoints: [path.resolve('src/client/main.ts')],
  bundle: true,
  format: 'esm',
  target: 'es2020',
  sourcemap: true,
  minify: process.env.NODE_ENV === 'production',
  outfile: outFile,
});

console.log('Built client bundle -> public/assets/app.js');
