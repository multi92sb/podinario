#!/usr/bin/env node
/**
 * M0 / POD-01: baseline crawl of the current WordPress site.
 *
 * Reads the public sitemap, fetches every page, and records the SEO-relevant
 * state (status, redirects, titles, meta, headings, schema, images, weight,
 * timing) plus redirect and infrastructure checks.
 *
 * Usage: node tools/baseline-crawl.mjs
 * Output: docs/discovery/data/crawl.json
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const BASE = 'https://podinario.rs';
const UA =
  'Mozilla/5.0 (compatible; PodinarioBaselineBot/1.0; +https://podinario.rs)';
const OUT = path.resolve('docs/discovery/data/crawl.json');
const CONCURRENCY = 4;
const TIMEOUT_MS = 30000;

function decodeEntities(value = '') {
  return value
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'");
}

function stripTags(html = '') {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function getAttrs(tag) {
  const attrs = {};
  const body = tag
    .replace(/^<\s*[^\s/>]+/, '')
    .replace(/\/?\s*>$/, '');
  const re =
    /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = re.exec(body))) {
    attrs[match[1].toLowerCase()] =
      match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}

function matchAll(html, re) {
  return [...html.matchAll(re)];
}

function absolutize(value, base) {
  try {
    return new URL(value, base).toString();
  } catch {
    return null;
  }
}

function collectJsonLdTypes(node, types = []) {
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdTypes(item, types);
    return types;
  }
  if (node && typeof node === 'object') {
    const type = node['@type'];
    if (Array.isArray(type)) types.push(...type);
    else if (typeof type === 'string') types.push(type);
    for (const value of Object.values(node)) collectJsonLdTypes(value, types);
  }
  return types;
}

function summaryText(html) {
  const text = stripTags(html);
  return text.split(/\s+/).filter(Boolean).length;
}

async function timedFetch(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = performance.now();
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': UA,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'sr-Latn-RS,sr;q=0.9,en;q=0.8',
      },
      ...options,
    });
    const headersAt = performance.now();
    const buffer = Buffer.from(await response.arrayBuffer());
    const finished = performance.now();
    return {
      response,
      buffer,
      timings: {
        ttfbMs: Math.round(headersAt - started),
        totalMs: Math.round(finished - started),
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchText(url) {
  const { response, buffer } = await timedFetch(url);
  return {
    status: response.status,
    finalUrl: response.url,
    text: buffer.toString('utf8'),
  };
}

async function getSitemapUrls() {
  const index = await fetchText(`${BASE}/wp-sitemap.xml`);
  const sitemapLocs = matchAll(index.text, /<loc>([^<]+)<\/loc>/gi).map((m) =>
    m[1].trim(),
  );

  const entries = [];
  for (const sitemapUrl of sitemapLocs) {
    const kind = sitemapUrl.includes('post-sitemap')
      ? 'post'
      : sitemapUrl.includes('page-sitemap')
        ? 'page'
        : sitemapUrl.includes('category-sitemap')
          ? 'category'
          : sitemapUrl.includes('author-sitemap')
            ? 'author'
            : 'other';
    const sitemap = await fetchText(sitemapUrl);
    for (const loc of matchAll(sitemap.text, /<loc>([^<]+)<\/loc>/gi)) {
      const url = loc[1].trim();
      if (url.endsWith('.xml')) continue;
      entries.push({ url, sitemap: sitemapUrl, type: kind });
    }
  }
  return { sitemapLocs, entries };
}

function parsePage(html, url, pageType) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1]).trim() : '';

  const metas = matchAll(html, /<meta\b[^>]*>/gi).map((m) => getAttrs(m[0]));
  const metaByName = {};
  for (const meta of metas) {
    const key = (meta.name || meta.property || '').toLowerCase();
    if (key) metaByName[key] = meta.content || '';
  }

  const links = matchAll(html, /<link\b[^>]*>/gi).map((m) => getAttrs(m[0]));
  const canonical = links.find((l) => (l.rel || '').includes('canonical'));
  const alternates = links
    .filter((l) => (l.rel || '').includes('alternate') && l.hreflang)
    .map((l) => ({ hreflang: l.hreflang, href: l.href }));

  const htmlTag = html.match(/<html\b[^>]*>/i);
  const htmlAttrs = htmlTag ? getAttrs(htmlTag[0]) : {};

  const h1s = matchAll(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi).map((m) =>
    stripTags(m[1]),
  );
  const h2Count = matchAll(html, /<h2\b[^>]*>/gi).length;

  const images = matchAll(html, /<img\b[^>]*>/gi).map((m) => getAttrs(m[0]));
  const imageUrls = images
    .map((img) => absolutize(img.src || img['data-src'] || '', url))
    .filter(Boolean);
  const imagesWithoutAlt = images.filter(
    (img) => !('alt' in img) || !img.alt.trim(),
  ).length;

  const anchors = matchAll(html, /<a\b[^>]*>/gi).map((m) => getAttrs(m[0]));
  let internalLinks = 0;
  let externalLinks = 0;
  for (const anchor of anchors) {
    if (!anchor.href) continue;
    const target = absolutize(anchor.href, url);
    if (!target) continue;
    if (target.startsWith(BASE)) internalLinks += 1;
    else if (target.startsWith('http')) externalLinks += 1;
  }

  const jsonLdTypes = [];
  for (const script of matchAll(
    html,
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    try {
      const parsed = JSON.parse(script[1].trim());
      collectJsonLdTypes(parsed, jsonLdTypes);
    } catch {
      jsonLdTypes.push('INVALID_JSON');
    }
  }

  const generator = metas.find((meta) => (meta.name || '') === 'generator');
  const isWordPress =
    /wp-content|wp-includes|wp-json/i.test(html) || Boolean(generator);

  return {
    title,
    titleLength: title.length,
    description: metaByName.description || '',
    descriptionLength: (metaByName.description || '').length,
    robots: metaByName.robots || '',
    canonical: canonical?.href ? absolutize(canonical.href, url) : null,
    lang: htmlAttrs.lang || '',
    viewport: metaByName.viewport || '',
    generator: generator?.content || '',
    isWordPress,
    h1: h1s,
    h1Count: h1s.length,
    h2Count,
    wordCount: summaryText(html),
    images: {
      count: images.length,
      withoutAlt: imagesWithoutAlt,
      urls: [...new Set(imageUrls)],
    },
    links: { internal: internalLinks, external: externalLinks },
    hreflang: alternates,
    openGraph: {
      title: metaByName['og:title'] || '',
      description: metaByName['og:description'] || '',
      image: metaByName['og:image'] || '',
      type: metaByName['og:type'] || '',
    },
    twitterCard: metaByName['twitter:card'] || '',
    jsonLdTypes: [...new Set(jsonLdTypes)],
    pageType,
  };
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

async function checkRedirects() {
  const targets = [
    'http://podinario.rs/',
    'http://www.podinario.rs/',
    'https://www.podinario.rs/',
    `${BASE}/index.php/privatan-smestaj/`,
    `${BASE}/wp-json/`,
    `${BASE}/this-page-should-not-exist-podinario-12345`,
  ];
  return mapLimit(targets, 2, async (url) => {
    try {
      const response = await fetch(url, {
        redirect: 'manual',
        headers: { 'user-agent': UA },
      });
      return {
        url,
        status: response.status,
        location: response.headers.get('location') || null,
      };
    } catch (error) {
      return { url, error: String(error) };
    }
  });
}

async function main() {
  const robots = await fetchText(`${BASE}/robots.txt`);
  const { sitemapLocs, entries } = await getSitemapUrls();
  const uniqueEntries = [...new Map(entries.map((e) => [e.url, e])).values()];

  console.log(`Sitemap: ${uniqueEntries.length} URLs`);

  const pages = await mapLimit(uniqueEntries, CONCURRENCY, async (entry) => {
    const started = performance.now();
    try {
      const { response, buffer, timings } = await timedFetch(entry.url);
      const html = buffer.toString('utf8');
      return {
        url: entry.url,
        sitemapType: entry.type,
        status: response.status,
        finalUrl: response.url,
        redirected: response.url !== entry.url,
        bytes: buffer.length,
        timings,
        headers: {
          server: response.headers.get('server') || '',
          poweredBy: response.headers.get('x-powered-by') || '',
          cacheControl: response.headers.get('cache-control') || '',
          contentType: response.headers.get('content-type') || '',
        },
        seo: parsePage(html, response.url, entry.type),
      };
    } catch (error) {
      return {
        url: entry.url,
        sitemapType: entry.type,
        error: String(error),
        elapsedMs: Math.round(performance.now() - started),
      };
    }
  });

  const redirects = await checkRedirects();

  const summary = {
    pages: pages.length,
    errors: pages.filter((p) => p.error).length,
    non200: pages.filter((p) => p.status && p.status !== 200).length,
    missingTitles: pages.filter((p) => p.seo && !p.seo.title).length,
    shortTitles: pages.filter((p) => p.seo && p.seo.titleLength < 20).length,
    longTitles: pages.filter((p) => p.seo && p.seo.titleLength > 60).length,
    missingDescriptions: pages.filter((p) => p.seo && !p.seo.description)
      .length,
    shortDescriptions: pages.filter(
      (p) => p.seo && p.seo.description && p.seo.descriptionLength < 70,
    ).length,
    longDescriptions: pages.filter(
      (p) => p.seo && p.seo.descriptionLength > 160,
    ).length,
    wrongH1Count: pages.filter((p) => p.seo && p.seo.h1Count !== 1).length,
    withJsonLd: pages.filter((p) => p.seo && p.seo.jsonLdTypes.length).length,
    withoutJsonLd: pages.filter(
      (p) => p.seo && !p.seo.jsonLdTypes.length,
    ).length,
    withoutAltImages: pages.reduce(
      (total, page) => total + (page.seo?.images.withoutAlt || 0),
      0,
    ),
    averageWords: Math.round(
      pages
        .filter((p) => p.seo)
        .reduce((total, page) => total + page.seo.wordCount, 0) /
        Math.max(pages.filter((p) => p.seo).length, 1),
    ),
    averageTtfbMs: Math.round(
      pages
        .filter((p) => p.timings)
        .reduce((total, page) => total + page.timings.ttfbMs, 0) /
        Math.max(pages.filter((p) => p.timings).length, 1),
    ),
    averageBytes: Math.round(
      pages
        .filter((p) => typeof p.bytes === 'number')
        .reduce((total, page) => total + page.bytes, 0) /
        Math.max(pages.filter((p) => typeof p.bytes === 'number').length, 1),
    ),
    uniqueImageUrls: new Set(
      pages.flatMap((page) => page.seo?.images.urls || []),
    ).size,
  };

  const output = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    userAgent: UA,
    robots: {
      status: robots.status,
      content: robots.text,
    },
    sitemaps: sitemapLocs,
    summary,
    redirects,
    pages,
  };

  await fs.mkdir(path.dirname(OUT), { recursive: true });
  await fs.writeFile(OUT, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify(summary, null, 2));
  console.log(`Wrote ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
