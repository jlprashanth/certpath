#!/usr/bin/env node
// Regenerates the app icons from one SVG design.
// Usage: node scripts/make-icons.mjs   (needs Playwright + Chromium; dev only)
//
// Design (original): a winding path from a start dot to a checkmark —
// "a path to certification". No third-party logos.
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'icons');

const BG_TOP = '#14857a';
const BG_BOTTOM = '#0b5a53';

/** @param {{ rounded: boolean, scale: number }} o  scale < 1 shrinks the artwork (maskable safe zone) */
function svg({ rounded, scale }) {
  const t = (1 - scale) * 256;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${BG_TOP}"/>
      <stop offset="1" stop-color="${BG_BOTTOM}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${rounded ? 112 : 0}" fill="url(#bg)"/>
  <g transform="translate(${t} ${t}) scale(${scale})">
    <path d="M132 392 C 132 300, 270 330, 262 250 S 360 168, 368 150" fill="none" stroke="#ffffff" stroke-opacity="0.92" stroke-width="34" stroke-linecap="round"/>
    <circle cx="132" cy="392" r="34" fill="#ffffff"/>
    <circle cx="132" cy="392" r="14" fill="${BG_BOTTOM}"/>
    <circle cx="372" cy="140" r="74" fill="#ffffff"/>
    <path d="M338 142 l24 24 l44 -50" fill="none" stroke="${BG_TOP}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
`;
}

const variants = [
  { file: 'icon.svg', svg: svg({ rounded: true, scale: 1 }) },
  { file: 'icon-180.png', size: 180, svg: svg({ rounded: false, scale: 0.92 }) }, // iOS rounds corners itself
  { file: 'icon-192.png', size: 192, svg: svg({ rounded: true, scale: 1 }) },
  { file: 'icon-512.png', size: 512, svg: svg({ rounded: true, scale: 1 }) },
  { file: 'icon-maskable-512.png', size: 512, svg: svg({ rounded: false, scale: 0.72 }) },
];

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const v of variants) {
  if (!v.size) {
    writeFileSync(join(OUT, v.file), v.svg);
    continue;
  }
  await page.setViewportSize({ width: v.size, height: v.size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${v.svg.replace('width="512" height="512"', `width="${v.size}" height="${v.size}"`)}</body></html>`);
  await page.locator('svg').screenshot({ path: join(OUT, v.file), omitBackground: true });
  console.log(`wrote icons/${v.file}`);
}
await browser.close();
