// Builds styles.min.css, the stylesheet the pages load, from styles.css, the
// one that is edited. Only comments, indentation and blank lines come out -
// nothing is renamed, merged or reordered - so the two hold the same rules
// (reg.js checks that the built file is current). The comments are about
// half of what a reader's browser would otherwise download.
//   node docs/tools/build-css.js           writes styles.min.css
//   node docs/tools/build-css.js --check   exits 1 if styles.min.css is stale
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const SRC = path.join(root, 'css', 'styles.css');
const OUT = path.join(root, 'css', 'styles.min.css');
const OPEN = '/' + '*';
const CLOSE = '*' + '/';
const HEADER = OPEN + ' Built from styles.css by docs/tools/build-css.js: edit styles.css, then run the tool. ' + CLOSE;

// Drop comments, stepping over strings and unquoted url(...) so a slash and
// star inside either stays. A comment wedged between two characters that
// would then run together (a/**/b) is refused rather than guessed at.
function stripComments(css) {
  let out = '';
  let i = 0;
  const n = css.length;
  while (i < n) {
    const c = css[i];
    if (c === '/' && css[i + 1] === '*') {
      const j = css.indexOf(CLOSE, i + 2);
      if (j < 0) throw new Error('unclosed comment at ' + i);
      const before = out[out.length - 1] || ' ';
      const after = css[j + 2] || ' ';
      if (/[\w.#-]/.test(before) && /[\w.#-]/.test(after)) {
        throw new Error('comment joins two tokens at ' + i + ': ' + JSON.stringify(css.slice(i - 20, j + 22)));
      }
      i = j + 2;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && css[j] !== c) {
        if (css[j] === '\\') j++;
        else if (css[j] === '\n') throw new Error('newline in a string at ' + j);
        j++;
      }
      out += css.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if ((c === 'u' || c === 'U') && /^url\(/i.test(css.slice(i, i + 4)) && !/[\w-]/.test(css[i - 1] || '')) {
      let j = i + 4;
      while (j < n && /\s/.test(css[j])) j++;
      if (css[j] !== '"' && css[j] !== "'") {
        const k = css.indexOf(')', j);
        if (k < 0) throw new Error('unclosed url( at ' + i);
        out += css.slice(i, k + 1);
        i = k + 1;
        continue;
      }
    }
    out += c;
    i++;
  }
  return out;
}

function build() {
  let css = fs.readFileSync(SRC, 'utf8');
  const bom = css.charCodeAt(0) === 0xfeff ? '﻿' : '';
  if (bom) css = css.slice(1);
  const body = stripComments(css)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
  return bom + HEADER + '\n' + body + '\n';
}

module.exports = { build, SRC, OUT };

if (require.main === module) {
  const css = build();
  if (process.argv.includes('--check')) {
    const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    if (current !== css) {
      console.log('styles.min.css is stale: run node docs/tools/build-css.js');
      process.exit(1);
    }
    console.log('styles.min.css is current');
  } else {
    fs.writeFileSync(OUT, css);
    console.log('wrote styles.min.css', css.length, 'bytes');
  }
}
