import fs from 'node:fs/promises';

const html = await (await fetch('https://podinario.rs/index.php/privatan-smestaj/')).text();
const tokens = [...html.matchAll(/<(h1|h2|h3|h4|img)\b[^>]*>/gi)];
let heading = '';
const rows = [];
for (const m of tokens) {
  const tag = m[1].toLowerCase();
  const raw = m[0];
  if (tag !== 'img') {
    const close = html.indexOf(`</${tag}>`, m.index);
    heading = html
      .slice(m.index, close)
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);
    continue;
  }
  const src = raw.match(/src=["']([^"']+)/i)?.[1] || '';
  const alt = raw.match(/alt=["']([^"']*)/i)?.[1] || '';
  rows.push({ heading, file: decodeURIComponent(src.split('/').pop() || ''), alt });
}
for (const row of rows) {
  console.log(`${row.heading.padEnd(40)} | ${row.file.padEnd(45)} | ${row.alt}`);
}
