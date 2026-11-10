#!/usr/bin/env node
/**
 * M0 / POD-04: photo inventory for the current site.
 *
 * Reads the crawl output, collects every image URL, measures file weight and
 * pixel dimensions (range request, first 128 KB), and groups photos by area.
 *
 * Usage: node tools/photo-audit.mjs
 * Output: docs/discovery/data/images.json
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const CRAWL = path.resolve('docs/discovery/data/crawl.json');
const OUT = path.resolve('docs/discovery/data/images.json');
const CONCURRENCY = 5;
const RANGE_BYTES = 131072;
const TIMEOUT_MS = 25000;

const AREA_RULES = [
  [/apartman1|apartman-1|ap1\b|ap-1[-_]|dnevna-soba-ap1|ap1/gi, 'apartment-1'],
  [/apartman2|apartman-2|ap2\b|ap-2[-_]|ap2|hol-ap-2/gi, 'apartment-2'],
  [/apartman4|apartman-4|ap4\b|ap-4[-_]|ap4/gi, 'apartment-4'],
  [/dvoriste|dvor|yard|kuca\b|kuca\./gi, 'exterior-yard'],
  [/trambolina|igraliste/gi, 'exterior-playground'],
  [/hodnik|hol\b|hol-/gi, 'interior-hall'],
  [/terasa/gi, 'terrace'],
  [/spavaca|soba/gi, 'bedroom'],
  [/kuhinja|cajna/gi, 'kitchen'],
  [/wc|kupatilo/gi, 'bathroom'],
  [/akva|park/gi, 'attraction-aqua-park'],
  [/rtanj/gi, 'attraction-rtanj'],
  [/6kace|plaza/gi, 'attraction-beach'],
  [/logo/gi, 'brand'],
];

function classify(url) {
  const file = decodeURIComponent(url.split('/').pop() || '').toLowerCase();
  for (const [pattern, area] of AREA_RULES) {
    if (pattern.test(file)) return area;
  }
  return 'unclassified';
}

function dimensions(buffer, contentType = '', url = '') {
  try {
    if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }
    if (buffer.subarray(0, 3).toString('ascii') === 'GIF') {
      return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
    }
    if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
      const chunk = buffer.subarray(12, 16).toString('ascii');
      if (chunk === 'VP8X') {
        return {
          width: 1 + buffer.readUIntLE(24, 3),
          height: 1 + buffer.readUIntLE(27, 3),
        };
      }
      if (chunk === 'VP8 ') {
        return {
          width: buffer.readUInt16LE(26) & 0x3fff,
          height: buffer.readUInt16LE(28) & 0x3fff,
        };
      }
      if (chunk === 'VP8L') {
        const b = buffer.readUInt32LE(21);
        return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      }
    }
    if (buffer[0] === 0xff && buffer[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buffer[offset + 1];
        if (
          marker >= 0xc0 &&
          marker <= 0xcf &&
          ![0xc4, 0xc8, 0xcc].includes(marker)
        ) {
          return {
            height: buffer.readUInt16BE(offset + 5),
            width: buffer.readUInt16BE(offset + 7),
          };
        }
        const length = buffer.readUInt16BE(offset + 2);
        if (length < 2) break;
        offset += 2 + length;
      }
    }
    if (/svg/i.test(contentType) || url.toLowerCase().endsWith('.svg')) {
      const text = buffer.toString('utf8');
      const width = text.match(/\bwidth=["']?([\d.]+)/i);
      const height = text.match(/\bheight=["']?([\d.]+)/i);
      if (width && height) {
        return { width: Number(width[1]), height: Number(height[1]) };
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function readHead(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { range: `bytes=0-${RANGE_BYTES - 1}`, 'user-agent': 'PodinarioBaselineBot/1.0' },
      signal: controller.signal,
      redirect: 'follow',
    });
    const contentType = response.headers.get('content-type') || '';
    const contentRange = response.headers.get('content-range') || '';
    const contentLength = Number(response.headers.get('content-length') || 0);
    const totalBytes = contentRange.includes('/')
      ? Number(contentRange.split('/').pop())
      : contentLength;

    let buffer = Buffer.alloc(0);
    if (response.body) {
      const reader = response.body.getReader();
      const chunks = [];
      let size = 0;
      while (size < RANGE_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(Buffer.from(value));
        size += value.length;
      }
      await reader.cancel();
      buffer = Buffer.concat(chunks).subarray(0, RANGE_BYTES);
    }

    return {
      status: response.status,
      contentType,
      bytes: totalBytes || null,
      dimensions: dimensions(buffer, contentType, url),
    };
  } catch (error) {
    return { error: String(error) };
  } finally {
    clearTimeout(timer);
  }
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: limit }, run));
  return results;
}

async function main() {
  const crawl = JSON.parse(await fs.readFile(CRAWL, 'utf8'));
  const map = new Map();
  for (const page of crawl.pages) {
    for (const url of page.seo?.images.urls || []) {
      if (!url.startsWith('https://podinario.rs')) continue;
      if (!map.has(url)) map.set(url, new Set());
      map.get(url).add(page.url.replace('https://podinario.rs', '') || '/');
    }
  }

  const urls = [...map.keys()];
  console.log(`Found ${urls.length} unique local images`);

  const images = await mapLimit(urls, CONCURRENCY, async (url) => {
    const head = await readHead(url);
    return {
      url,
      file: decodeURIComponent(url.split('/').pop() || ''),
      area: classify(url),
      usedOn: [...map.get(url)],
      ...head,
    };
  });

  const totalBytes = images.reduce((sum, image) => sum + (image.bytes || 0), 0);
  const withDimensions = images.filter((image) => image.dimensions);
  const lowResolution = withDimensions.filter(
    (image) => image.dimensions.width < 1000 && !image.area.startsWith('brand'),
  );
  const heavy = images
    .filter((image) => image.bytes)
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 15);
  const areas = images.reduce((acc, image) => {
    acc[image.area] = acc[image.area] || { count: 0, bytes: 0 };
    acc[image.area].count += 1;
    acc[image.area].bytes += image.bytes || 0;
    return acc;
  }, {});

  const output = {
    generatedAt: new Date().toISOString(),
    summary: {
      count: images.length,
      totalBytes,
      totalMegabytes: Math.round((totalBytes / 1024 / 1024) * 10) / 10,
      measuredDimensions: withDimensions.length,
      lowResolution: lowResolution.length,
      areas,
    },
    heavy,
    lowResolution,
    images,
  };

  await fs.mkdir(path.dirname(OUT), { recursive: true });
  await fs.writeFile(OUT, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify(output.summary, null, 2));
  console.log('Largest:');
  for (const image of heavy.slice(0, 8)) {
    console.log(
      `${(image.bytes / 1024).toFixed(0).padStart(6)} KB  ${image.dimensions ? `${image.dimensions.width}x${image.dimensions.height}` : '?'}  ${image.file}`,
    );
  }
  console.log(`Wrote ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
