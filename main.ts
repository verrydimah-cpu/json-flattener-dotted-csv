// Fastest Nested JSON Flattener to Dotted CSV
//
// Strategy: one JSON.parse, one recursive flatten pass per row. Column
// names are interned in a null-prototype object (so "__proto__" and
// "constructor" are ordinary keys) mapping name -> first-seen index;
// each row is kept as a flat [columnIndex, quotedCell, ...] array.
// Cells are CSV-quoted exactly once, at flatten time (quote only when
// the text holds a comma, quote, LF or CR; inner quotes doubled), and
// numbers/booleans skip the quote test entirely. After the pass the
// column names are sorted with JavaScript's default sort() (UTF-16
// code-unit order), first-seen indices are remapped to header
// positions, and each row is scattered into a pre-sized array of empty
// strings and joined. Output is flushed in ~64 KiB buffered chunks so
// no single multi-megabyte string is ever materialised.

import { readdirSync, readFileSync, openSync, writeSync, closeSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const files = readdirSync(inDir);
let id = '';
for (let i = 0; i < files.length; i++) {
  if (files[i].endsWith('.in')) { id = files[i].slice(0, -3); break; }
}
if (!id && files.length) id = files[0].replace(/\.[^.]*$/, '');

const rows = JSON.parse(readFileSync(inDir + '/' + id + '.in', 'utf8'));

const NEEDS_QUOTE = /[",\n\r]/;
const colIndex = Object.create(null); // column name -> first-seen index
const names = [];                     // first-seen index -> column name
const flatRows = new Array(rows.length);

function quote(s) {
  return NEEDS_QUOTE.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function walk(obj, prefix, out) {
  for (const key in obj) {
    const name = prefix === '' ? key : prefix + '.' + key;
    const v = obj[key];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, name, out); // nested plain object: flatten; {} adds nothing
      continue;
    }
    let cell;
    if (v === null) cell = '';
    else if (typeof v === 'string') cell = quote(v);
    else if (typeof v === 'object') {
      // Array: kept as compact JSON.stringify text. With 2+ items the
      // text always holds a comma and a lone string item always brings
      // quotes, so those quote without scanning; [], [number],
      // [boolean] and [null] never need it. A lone object/array item
      // may or may not ([{}] and [[1]] do not), so scan those.
      const text = JSON.stringify(v);
      if (v.length > 1) cell = '"' + text.replace(/"/g, '""') + '"';
      else if (v.length === 1) {
        const e = v[0];
        if (typeof e === 'string') cell = '"' + text.replace(/"/g, '""') + '"';
        else if (e !== null && typeof e === 'object') cell = quote(text);
        else cell = text;
      } else cell = text; // []
    }
    else cell = '' + v; // number (String == JSON.stringify form) or boolean
    let idx = colIndex[name];
    if (idx === undefined) {
      idx = names.length;
      colIndex[name] = idx;
      names.push(name);
    }
    out.push(idx, cell);
  }
}

for (let r = 0; r < rows.length; r++) {
  const out = [];
  walk(rows[r], '', out);
  flatRows[r] = out;
}

const sorted = names.slice().sort(); // default sort: UTF-16 code units
const ncols = sorted.length;
const pos = new Int32Array(ncols);   // first-seen index -> header position
const headerCells = new Array(ncols);
for (let i = 0; i < ncols; i++) {
  pos[colIndex[sorted[i]]] = i;
  headerCells[i] = quote(sorted[i]);
}

const fd = openSync(outDir + '/' + id + '.out', 'w');
let parts = [headerCells.join(',') + '\n'];
let bufLen = parts[0].length;
for (let r = 0; r < rows.length; r++) {
  const cells = new Array(ncols).fill('');
  const flat = flatRows[r];
  for (let i = 0; i < flat.length; i += 2) cells[pos[flat[i]]] = flat[i + 1];
  const line = cells.join(',') + '\n';
  parts.push(line);
  bufLen += line.length;
  if (bufLen >= 65536) { writeSync(fd, parts.join('')); parts = []; bufLen = 0; }
}
if (parts.length) writeSync(fd, parts.join(''));
closeSync(fd);
