import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const htmlPath = path.join(distDir, 'index.html');
const ssrEntry = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;

const template = fs.readFileSync(htmlPath, 'utf-8');
const { renderApp, renderNotFound } = await import(ssrEntry);

const appHtml = renderApp();
const finalHtml = template.replace('<!--app-html-->', appHtml);
fs.writeFileSync(htmlPath, finalHtml, 'utf-8');

const notFoundBody = renderNotFound();
const notFoundHtml = template
  .replace(/<title>.*?<\/title>/, '<title>Page Not Found · A Garden of Little Memories</title>')
  .replace('<!--app-html-->', notFoundBody);
fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf-8');

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log('Prerendered dist/index.html and dist/404.html cleanly.');
