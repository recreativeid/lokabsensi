import esbuild from 'esbuild';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const outFile = path.resolve('assets/app.js');
await mkdir(path.dirname(outFile), { recursive: true });

await esbuild.build({
  entryPoints: [path.resolve('src/client/main.ts')],
  bundle: true,
  format: 'esm',
  target: 'es2020',
  sourcemap: false,
  minify: true,
  outfile: outFile,
});

console.log('Built client bundle -> assets/app.js');
