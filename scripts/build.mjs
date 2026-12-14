// Compila el servidor (JSX de las vistas) y la hoja de estilos de Tailwind.
// node scripts/build.mjs          build de producción
// node scripts/build.mjs --watch  recompila al guardar y reinicia el servidor
import { spawn } from 'node:child_process';
import * as esbuild from 'esbuild';

const watch = process.argv.includes('--watch');

const options = {
  entryPoints: ['src/server.js'],
  outfile: 'dist/server.js',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  jsx: 'automatic',
  sourcemap: true,
  logLevel: 'info',
};

const tailwind = ['@tailwindcss/cli', '-i', 'src/styles.css', '-o', 'public/app.css', watch ? '--watch' : '--minify'];

if (!watch) {
  await esbuild.build(options);
  const tw = spawn('npx', tailwind, { stdio: 'inherit' });
  tw.on('exit', (code) => process.exit(code));
} else {
  const ctx = await esbuild.context(options);
  await ctx.rebuild();
  await ctx.watch();
  spawn('npx', tailwind, { stdio: 'inherit' });
  spawn(process.execPath, ['--disable-warning=ExperimentalWarning', '--enable-source-maps', '--watch', 'dist/server.js'], { stdio: 'inherit' });
}
