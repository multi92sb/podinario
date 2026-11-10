#!/usr/bin/env node
/**
 * M0 / POD-02: keyword discovery from public autocomplete endpoints.
 *
 * Uses Google and Bing suggest APIs for Serbian and English seeds. This is a
 * starting point only — volumes and difficulty need a keyword tool or Search
 * Console data once access is available.
 *
 * Usage: node tools/keyword-research.mjs
 * Output: docs/discovery/data/keywords.json
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('docs/discovery/data/keywords.json');

const SEEDS = {
  stay: [
    'apartmani sokobanja',
    'smestaj sokobanja',
    'privatni smestaj sokobanja',
    'apartmani sokobanja cene',
    'smestaj sokobanja akva park',
    'smestaj sokobanja za porodice',
    'vikendica sokobanja',
    'sobe sokobanja',
  ],
  guide: [
    'sta raditi u sokobanji',
    'sokobanja znamenitosti',
    'sokobanja izleti',
    'sokobanja sa decom',
    'sokobanja dogadjaji',
    'sokobanja manifestacije',
  ],
  nature: [
    'pesacke staze sokobanja',
    'biciklisticke staze sokobanja',
    'planinarenje sokobanja',
    'ozren sokobanja',
    'rtanj planina',
    'ripaljka vodopad',
    'sokograd',
    'vrmdza',
  ],
  food: [
    'kafici sokobanja',
    'restorani sokobanja',
    'nocni zivot sokobanja',
  ],
  practical: [
    'sokobanja vremenska prognoza',
    'sokobanja banja',
    'sokobanja wellness',
    'sokobanja parking',
    'sokobanja terme',
  ],
  english: [
    'sokobanja accommodation',
    'sokobanja apartments',
    'things to do in sokobanja',
    'sokobanja spa',
    'sokobanja hiking',
    'rtanj mountain',
    'sokobanja weather',
  ],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function googleSuggest(query, lang) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=${lang}&gl=rs&q=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; PodinarioKeywordBot/1.0)' },
  });
  if (!response.ok) throw new Error(`Google ${response.status}`);
  const data = await response.json();
  return Array.isArray(data?.[1]) ? data[1] : [];
}

async function bingSuggest(query, market) {
  const url = `https://api.bing.com/osjson.aspx?query=${encodeURIComponent(query)}&market=${market}`;
  const response = await fetch(url, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; PodinarioKeywordBot/1.0)' },
  });
  if (!response.ok) throw new Error(`Bing ${response.status}`);
  const data = await response.json();
  return Array.isArray(data?.[1]) ? data[1] : [];
}

function normalize(value) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

async function main() {
  const results = [];
  const all = new Map();

  for (const [cluster, seeds] of Object.entries(SEEDS)) {
    for (const seed of seeds) {
      const lang = cluster === 'english' ? 'en' : 'sr';
      const market = cluster === 'english' ? 'en-RS' : 'sr-RS';
      let google = [];
      let bing = [];
      try {
        google = await googleSuggest(seed, lang);
      } catch (error) {
        console.warn(`Google failed for "${seed}": ${error.message}`);
      }
      await sleep(200);
      try {
        bing = await bingSuggest(seed, market);
      } catch (error) {
        console.warn(`Bing failed for "${seed}": ${error.message}`);
      }
      await sleep(200);

      const suggestions = [...new Set([...google, ...bing].map(normalize))].filter(
        (value) => value && value !== normalize(seed),
      );

      results.push({ cluster, seed, google: google.map(normalize), bing: bing.map(normalize) });

      for (const value of [normalize(seed), ...suggestions]) {
        if (!all.has(value)) all.set(value, new Set());
        all.get(value).add(cluster);
      }
      console.log(`${cluster.padEnd(10)} ${seed} -> ${suggestions.length} suggestions`);
    }
  }

  const keywords = [...all.entries()]
    .map(([keyword, clusters]) => ({ keyword, clusters: [...clusters] }))
    .sort((a, b) => a.keyword.localeCompare(b.keyword, 'sr'));

  const output = {
    generatedAt: new Date().toISOString(),
    note: 'Autocomplete suggestions only; volumes/difficulty must be validated with GSC or a keyword tool.',
    seeds: SEEDS,
    results,
    keywords,
  };

  await fs.mkdir(path.dirname(OUT), { recursive: true });
  await fs.writeFile(OUT, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`\n${keywords.length} unique keywords -> ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
