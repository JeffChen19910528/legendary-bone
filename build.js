'use strict';
/*
 * Bundles src/main.js's ES-module graph into one classic (non-module)
 * script with esbuild, then injects it into src/index.template.html in
 * place of <!--GAME_SCRIPT-->, writing the result to the root index.html.
 *
 * The distributable game must stay a single index.html that works when
 * opened directly via file:// — that's why the output is a plain inline
 * <script>, not type="module" (module scripts are blocked by CORS under
 * file://).
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = __dirname;
const ENTRY = path.join(ROOT, 'src', 'main.js');
const TEMPLATE = path.join(ROOT, 'src', 'index.template.html');
const OUT_HTML = path.join(ROOT, 'index.html');
const PLACEHOLDER = '<!--GAME_SCRIPT-->';
const CSP_PLACEHOLDER = '<!--CSP-->';

// Only the exact bundled script may run; the page needs no network access at all.
function cspMeta(script) {
  const hash = crypto.createHash('sha256').update(script, 'utf8').digest('base64');
  const policy = `default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'`;
  return `<meta http-equiv="Content-Security-Policy" content="${policy}">\n<meta name="referrer" content="no-referrer">`;
}

async function build() {
  const result = await esbuild.build({
    entryPoints: [ENTRY],
    bundle: true,
    format: 'iife', // classic script, not type="module" — required for file://
    target: 'es2019',
    write: false,
    minify: false,
    logLevel: 'info',
  });

  // Browsers normalise newlines to LF before hashing, so hash and emit LF.
  const script = `\n${result.outputFiles[0].text}`.replace(/\r\n/g, '\n');
  const template = fs.readFileSync(TEMPLATE, 'utf8').replace(/\r\n/g, '\n');

  for (const marker of [PLACEHOLDER, CSP_PLACEHOLDER]) {
    if (!template.includes(marker)) throw new Error(`Template ${TEMPLATE} is missing the ${marker} placeholder`);
  }
  if (/<\/script/i.test(script)) throw new Error('Bundled script contains a closing script tag');

  // Function replacers: the bundle must not be interpreted for `$&`-style patterns.
  const html = template
    .replace(CSP_PLACEHOLDER, () => cspMeta(script))
    .replace(PLACEHOLDER, () => `<script>${script}</script>`);
  fs.writeFileSync(OUT_HTML, html, 'utf8');
  console.log(`Built ${OUT_HTML} (${(html.length / 1024).toFixed(1)} KB)`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
