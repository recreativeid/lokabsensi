import esbuild from 'esbuild';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const outFile = path.resolve('public/assets/app.js');
await mkdir(path.dirname(outFile), { recursive: true });

const ctx = await esbuild.context({
  entryPoints: [path.resolve('src/client/main.ts')],
  bundle: true,
  format: 'esm',
  target: 'es2020',
  sourcemap: true,
  outfile: outFile,
});

await ctx.watch();
console.log('Watching client TypeScript -> public/assets/app.js');

const isWin = process.platform === 'win32';
const npxBin = isWin ? 'npx.cmd' : 'npx';

const server = spawn(npxBin, ['tsx', 'watch', 'src/server/index.ts'], {
  stdio: 'inherit',
  shell: isWin,
});

const shutdown = async () => {
  await ctx.dispose();
  server.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
server.on('exit', (code) => {
  ctx.dispose().finally(() => process.exit(code ?? 0));
});
