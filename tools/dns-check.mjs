#!/usr/bin/env node
/**
 * M0 / POD-06: current DNS state for the domain decision.
 *
 * Queries Cloudflare DNS-over-HTTPS for the records that matter for moving the
 * site to CloudFront: nameservers, apex A/AAAA, www, mail, SPF/DMARC and CAA.
 *
 * Usage: node tools/dns-check.mjs
 * Output: docs/discovery/data/dns.json
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const DOMAIN = 'podinario.rs';
const OUT = path.resolve('docs/discovery/data/dns.json');
const TYPES = ['NS', 'A', 'AAAA', 'MX', 'TXT', 'CAA'];

async function query(name, type) {
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`;
  const response = await fetch(url, {
    headers: { accept: 'application/dns-json' },
  });
  if (!response.ok) throw new Error(`${name} ${type}: HTTP ${response.status}`);
  const data = await response.json();
  return (data.Answer || []).map((answer) => ({
    name: answer.name,
    type: answer.type,
    ttl: answer.TTL,
    data: answer.data,
  }));
}

async function main() {
  const records = {};
  for (const type of TYPES) {
    records[type] = await query(DOMAIN, type);
  }
  records.WWW = await query(`www.${DOMAIN}`, 'CNAME');
  records.DMARC = await query(`_dmarc.${DOMAIN}`, 'TXT');
  records.WWW_A = await query(`www.${DOMAIN}`, 'A');

  const nameservers = records.NS.map((record) => record.data);
  const provider = nameservers.some((ns) => ns.includes('hosting022'))
    ? 'cPanel shared hosting (hosting022)'
    : nameservers.some((ns) => ns.includes('cloudflare'))
      ? 'Cloudflare'
      : nameservers.some((ns) => ns.includes('awsdns'))
        ? 'AWS Route53'
        : 'unknown';

  const output = {
    generatedAt: new Date().toISOString(),
    domain: DOMAIN,
    provider,
    nameservers,
    records,
    notes: [
      'Apex A record points to shared hosting; CloudFront needs an apex ALIAS or CNAME flattening.',
      'Mail is hosted on the same server (MX -> apex A); moving DNS must preserve MX/TXT records.',
      'www is a CNAME to the apex, so it currently duplicates the site instead of redirecting.',
    ],
  };

  await fs.mkdir(path.dirname(OUT), { recursive: true });
  await fs.writeFile(OUT, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Provider: ${provider}`);
  console.log(`Nameservers: ${nameservers.join(', ')}`);
  for (const [type, list] of Object.entries(records)) {
    console.log(`${type}: ${list.map((record) => record.data).join(' | ') || '-'}`);
  }
  console.log(`Wrote ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
