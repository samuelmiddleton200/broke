// node build.mjs  ->  ../index.html (the computer game, one file). The phone game is ../phone.html.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const here = p => new URL(p, import.meta.url);
const js = (await build({ entryPoints: ['ui.js'], bundle: true, minify: true, format: 'iife', write: false, absWorkingDir: new URL('.', import.meta.url).pathname.replace(/^\/(\w:)/, '$1') })).outputFiles[0].text;
const font = readFileSync(here('../phone.html'), 'utf8').match(/@font-face\{font-family:Sign;[^}]*\}/)[0];
const page = readFileSync(here('page.html'), 'utf8').replace('/*FONT*/', () => font).replace('/*JS*/', () => js.replace(/<\/script/gi, '<\\/script'));
writeFileSync(here('../index.html'), page);
console.log('index.html', Math.round(page.length / 1024), 'KB');
