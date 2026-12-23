import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseBingRssXml,
  parseDuckDuckGoHtml,
  verifyAndExtractDeviceSpecs,
  extractSpecsFromSnippets,
  findVerifiedHonorModel,
  searchDeviceSpecs
} from '../src/services/webSearch.js';
import { TTLCache } from '../src/services/cache.js';

test('parseBingRssXml parses titles, links, snippets, and domains cleanly', () => {
  const xml = `<?xml version="1.0" encoding="utf-8"?>
    <rss><channel>
      <item>
        <title><![CDATA[Xiaomi Redmi Note 13 Pro - Full phone specifications]]></title>
        <link>https://www.gsmarena.com/xiaomi_redmi_note_13_pro-12581.php</link>
        <description><![CDATA[6.67 inches AMOLED, 120Hz, 1220 x 2712 pixels (~446 ppi density).]]></description>
      </item>
    </channel></rss>`;

  const items = parseBingRssXml(xml);
  assert.equal(items.length, 1);
  assert.equal(items[0].domain, 'gsmarena.com');
  assert.match(items[0].snippet, /446 ppi/);
});

test('parseDuckDuckGoHtml unwraps uddg redirect links cleanly', () => {
  const html = `
    <a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.gsmarena.com%2Fapple_iphone_13-11103.php">Apple iPhone 13 - Full phone specifications</a>
    <a class="result__snippet">6.1 inches Super Retina XDR OLED, 1170 x 2532 pixels (~460 ppi density), 60Hz.</a>
  `;
  const items = parseDuckDuckGoHtml(html);
  assert.equal(items.length, 1);
  assert.equal(items[0].url, 'https://www.gsmarena.com/apple_iphone_13-11103.php');
  assert.equal(items[0].domain, 'gsmarena.com');
});

test('verifyAndExtractDeviceSpecs extracts verified specs for real phone models', () => {
  const results = [
    {
      title: 'Xiaomi Redmi Note 13 Pro - Full phone specifications',
      url: 'https://www.gsmarena.com/xiaomi_redmi_note_13_pro-12581.php',
      snippet: 'Display 6.67 inches AMOLED, 120Hz, 1220 x 2712 pixels (~446 ppi density), Snapdragon 7s Gen 2.',
      domain: 'gsmarena.com'
    }
  ];

  const verified = verifyAndExtractDeviceSpecs('Redmi Note 13 Pro', results);
  assert.equal(verified.found, true);
  assert.equal(verified.specs.screenInches, 6.67);
  assert.equal(verified.specs.ppi, 446);
  assert.equal(verified.specs.refreshRate, 120);
  assert.equal(verified.specs.panelType, 'AMOLED');
  assert.equal(verified.sources.length, 1);
});

test('extractSpecsFromSnippets computes exact PPI when only resolution and screen size exist', () => {
  const specs = extractSpecsFromSnippets([
    {
      title: 'Samsung Galaxy A54 5G specs',
      snippet: '6.4 inches Super AMOLED 120Hz display, 1080 x 2340 pixels.'
    }
  ]);
  assert.equal(specs.screenInches, 6.4);
  assert.equal(specs.ppi, 403);
  assert.equal(specs.refreshRate, 120);
});

test('verifyAndExtractDeviceSpecs refuses to invent specs for unknown or fictional models', () => {
  const noisyResults = [
    {
      title: 'Best smartphones 2026 - Tech Guide',
      url: 'https://example.com/best-phones',
      snippet: 'Compare AMOLED 120Hz displays with 420 ppi and 6.7 inch screens.',
      domain: 'example.com'
    },
    {
      title: 'Zyxel WiFi Router Manual',
      url: 'https://example.com/zyxel-router',
      snippet: 'Networking router setup guide.',
      domain: 'example.com'
    }
  ];

  const verified = verifyAndExtractDeviceSpecs('Zyxel Phantom X9999 Ultra', noisyResults);
  assert.equal(verified.found, false);
  assert.equal(verified.specs, null);
  assert.equal(verified.sources.length, 0);
});

test('verifyAndExtractDeviceSpecs extracts iPhone 13 specs cleanly from Wikipedia extract', () => {
  const results = [
    {
      title: 'iPhone 13 — Wikipedia',
      url: 'https://en.wikipedia.org/wiki/IPhone_13',
      snippet: 'The iPhone 13 features a 6.1-inch Super Retina XDR OLED display with a resolution of 2532 x 1170 pixels at 460 ppi and 60 Hz refresh rate, powered by Apple A15 Bionic.',
      domain: 'en.wikipedia.org'
    }
  ];

  const verified = verifyAndExtractDeviceSpecs('iPhone 13', results);
  assert.equal(verified.found, true);
  assert.equal(verified.specs.screenInches, 6.1);
  assert.equal(verified.specs.ppi, 460);
  assert.equal(verified.specs.refreshRate, 60);
  assert.equal(verified.specs.tier, 'alta');
  assert.equal(verified.sources.length, 1);
});

test('Honor X7d+ verified catalog matches Honor X7d onward and rejects fake Honor models', async () => {
  const x7d = findVerifiedHonorModel('Honor X7d');
  assert.ok(x7d);
  assert.equal(x7d.ppi, 261);
  assert.equal(x7d.refreshRate, 120);

  const x9d = findVerifiedHonorModel('Honor X9d');
  assert.ok(x9d);
  assert.equal(x9d.ppi, 427);

  const x9ePro = findVerifiedHonorModel('Honor X9e Pro');
  assert.ok(x9ePro);
  assert.equal(x9ePro.ppi, 451);

  const h500 = findVerifiedHonorModel('Honor 500 Pro');
  assert.ok(h500);
  assert.equal(h500.ppi, 460);

  const magic8 = findVerifiedHonorModel('Honor Magic 8 Pro');
  assert.ok(magic8);
  assert.equal(magic8.ppi, 458);

  // Older pre-X7d or fictional Honor models must NOT falsely match the X7d+ catalog
  assert.equal(findVerifiedHonorModel('Honor X999 UltraFake'), null);

  // searchDeviceSpecs resolves Honor X8d even if open web returns empty, while fake Honor stays not found
  const emptyFetcher = async () => ({ ok: true, text: async () => '' });
  const cache = new TTLCache();
  const x8dRes = await searchDeviceSpecs('Honor X8d', { cache, fetcher: emptyFetcher, timeoutMs: 500 });
  assert.equal(x8dRes.found, true);
  assert.equal(x8dRes.specs.ppi, 388);
  assert.equal(x8dRes.specs.screenInches, 6.77);

  const fakeHonorRes = await searchDeviceSpecs('Honor X999 UltraFake', { cache, fetcher: emptyFetcher, timeoutMs: 500 });
  assert.equal(fakeHonorRes.found, false);
});

test('TTLCache stores, retrieves, expires, and evicts oldest keys', async () => {
  const cache = new TTLCache({ maxEntries: 2, defaultTtlMs: 40 });
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1); // 'a' becomes most recently used
  cache.set('c', 3); // evicts 'b'
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('c'), 3);

  await new Promise((r) => setTimeout(r, 60));
  assert.equal(cache.get('c'), undefined);
});
