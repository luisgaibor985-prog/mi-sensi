import { GAME_MODES, HONOR_X7D_PLUS_MODELS } from '../config/constants.js';
import { sharedCache } from './cache.js';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const STOP_WORDS = new Set([
  'celular', 'telefono', 'teléfono', 'phone', 'smartphone', 'movil', 'móvil',
  'de', 'el', 'la', 'los', 'las', 'un', 'una', 'para', 'con', 'version', 'versión',
  'edition', 'edicion', 'edición', 'dual', 'sim', 'global', '5g', '4g', 'lte'
]);

const PHONE_CONTEXT_REGEX =
  /\b(display|pantalla|ppi|ppp|hz|amoled|oled|poled|lcd|ltpo|inch|inches|pulgada|pulgadas|gsmarena|kimovil|versus|phonearena|smartprix|nanoreview|specs|specifications|especificaciones|snapdragon|dimensity|exynos|helio|bionic|apple|iphone|samsung|galaxy|xiaomi|redmi|poco|motorola|moto|realme|honor|oppo|vivo|oneplus|tecno|infinix|pixel|huawei|nokia|asus|rog|nothing|mah|ram|android|ios)\b/i;

const BLOCKED_CHEAT_DOMAINS = /(regedit|hack|cheat|modapk|aimbot|macro|headshot-apk)/i;

function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractDomain(url = '') {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export async function fetchWithTimeout(url, { timeoutMs = 2600, headers = {}, fetcher = fetch } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher(url, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        'Accept-Language': 'es-419,es;q=0.9,en;q=0.8',
        ...headers
      },
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

export function parseBingRssXml(xml = '') {
  const items = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const rawItem of itemMatches) {
    const titleMatch = rawItem.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = rawItem.match(/<link>([\s\S]*?)<\/link>/i);
    const descMatch = rawItem.match(/<description>([\s\S]*?)<\/description>/i);
    const title = decodeHtmlEntities(titleMatch ? titleMatch[1] : '');
    const url = decodeHtmlEntities(linkMatch ? linkMatch[1] : '');
    const snippet = decodeHtmlEntities(descMatch ? descMatch[1] : '');
    if (title && /^https?:\/\//i.test(url)) {
      items.push({
        title,
        url,
        snippet,
        domain: extractDomain(url),
        provider: 'bing-rss'
      });
    }
  }
  return items;
}

export function parseDuckDuckGoHtml(html = '') {
  const items = [];
  const blockRegex = /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<a[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>|<div[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/div>)?/gi;
  let match;
  while ((match = blockRegex.exec(html)) !== null && items.length < 10) {
    let rawHref = decodeHtmlEntities(match[1]);
    if (rawHref.startsWith('//')) rawHref = `https:${rawHref}`;
    try {
      const parsed = new URL(rawHref);
      const uddg = parsed.searchParams.get('uddg');
      if (uddg && /^https?:\/\//i.test(uddg)) {
        rawHref = uddg;
      }
    } catch {
      // keep rawHref
    }
    const title = decodeHtmlEntities(match[2]);
    const snippet = decodeHtmlEntities(match[3] || match[4] || '');
    if (title && /^https?:\/\//i.test(rawHref)) {
      items.push({
        title,
        url: rawHref,
        snippet,
        domain: extractDomain(rawHref),
        provider: 'duckduckgo'
      });
    }
  }
  return items;
}

async function searchBingRss(query, { timeoutMs = 2400, fetcher = fetch } = {}) {
  const url = `https://www.bing.com/search?format=rss&cc=es&setlang=es&q=${encodeURIComponent(query)}`;
  const xml = await fetchWithTimeout(url, { timeoutMs, fetcher });
  return parseBingRssXml(xml);
}

async function searchDuckDuckGo(query, { timeoutMs = 2400, fetcher = fetch } = {}) {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  const html = await fetchWithTimeout(url, { timeoutMs, fetcher });
  return parseDuckDuckGoHtml(html);
}

async function searchWikipedia(query, { timeoutMs = 2400, fetcher = fetch, lang = 'en' } = {}) {
  const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=3&srsearch=${encodeURIComponent(query)}`;
  const raw = await fetchWithTimeout(searchUrl, { timeoutMs: Math.min(timeoutMs, 1500), fetcher });
  const json = JSON.parse(raw);
  const hits = json?.query?.search || [];
  if (hits.length === 0) return [];

  const pageIds = hits.map((h) => h.pageid).filter(Boolean).slice(0, 2);
  let extractsById = {};
  if (pageIds.length > 0) {
    try {
      const extUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exchars=2400&format=json&pageids=${pageIds.join('|')}`;
      const extRaw = await fetchWithTimeout(extUrl, { timeoutMs: Math.min(timeoutMs, 1400), fetcher });
      const extJson = JSON.parse(extRaw);
      const pages = extJson?.query?.pages || {};
      for (const [id, page] of Object.entries(pages)) {
        if (page && page.extract) {
          extractsById[id] = page.extract;
        }
      }
    } catch {
      // Fallback to search snippet if extract fetch times out
    }
  }

  return hits.map((hit) => {
    const pageUrl = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`;
    const fullExtract = extractsById[String(hit.pageid)] || decodeHtmlEntities(hit.snippet || '');
    return {
      title: `${hit.title} — Wikipedia`,
      url: pageUrl,
      snippet: fullExtract.replace(/\s+/g, ' ').trim(),
      domain: `${lang}.wikipedia.org`,
      provider: 'wikipedia'
    };
  });
}

export async function runOpenWebSearch(query, { timeoutMs = 2600, fetcher = fetch, wikipediaQuery = null } = {}) {
  const providers = [
    searchBingRss(query, { timeoutMs, fetcher }).catch(() => []),
    searchDuckDuckGo(query, { timeoutMs, fetcher }).catch(() => [])
  ];
  if (wikipediaQuery) {
    providers.push(searchWikipedia(wikipediaQuery, { timeoutMs, fetcher, lang: 'en' }).catch(() => []));
    providers.push(searchWikipedia(wikipediaQuery, { timeoutMs, fetcher, lang: 'es' }).catch(() => []));
  }

  const settled = await Promise.all(providers);
  const merged = [];
  const seenUrls = new Set();

  for (const list of settled) {
    for (const item of list) {
      if (!item || !item.url || seenUrls.has(item.url)) continue;
      if (BLOCKED_CHEAT_DOMAINS.test(item.url) || BLOCKED_CHEAT_DOMAINS.test(item.title)) continue;
      seenUrls.add(item.url);
      merged.push(item);
    }
  }
  return merged;
}

export function tokenizeModelName(model = '') {
  const normalized = String(model)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();

  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const tokens = rawTokens.filter((tok) => !STOP_WORDS.has(tok));
  const idTokens = tokens.filter((tok) => /\d/.test(tok));
  return { normalized, tokens, idTokens };
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textHasToken(text, token) {
  if (!token) return false;
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegex(token)}([^a-z0-9]|$)`, 'i');
  if (re.test(text)) return true;
  // Allow compact concatenation like "a54" in "galaxya54" or "note13" in "redminote13"
  if (token.length >= 3 && text.includes(token)) return true;
  return false;
}

export function extractSpecsFromSnippets(results = []) {
  const combined = results.map((r) => `${r.title} ${r.snippet}`).join(' | ');

  // Screen size in inches
  let screenInches = null;
  const inchMatch = combined.match(/\b([4-7][.,]\d{1,2})\s*(?:"|''|”|inch(?:es)?|-inch|pulgadas?)\b/i);
  if (inchMatch) {
    const val = Number(inchMatch[1].replace(',', '.'));
    if (val >= 4.5 && val <= 7.6) {
      screenInches = Number(val.toFixed(2));
    }
  }

  // Resolution (width x height)
  let resolution = null;
  let widthPx = null;
  let heightPx = null;
  const resMatch = combined.match(/\b(7\d{2}|8\d{2}|9\d{2}|1[0-4]\d{2}|1[5-9]\d{2}|2\d{3}|3\d{3})\s*[x×]\s*(1\d{3}|2\d{3}|3\d{3})\b/i);
  if (resMatch) {
    const a = Number(resMatch[1]);
    const b = Number(resMatch[2]);
    if (a >= 720 && b >= 1200) {
      widthPx = Math.min(a, b);
      heightPx = Math.max(a, b);
      resolution = `${widthPx} x ${heightPx}`;
    }
  }

  // Direct PPI / PPP
  let ppi = null;
  const ppiMatch = combined.match(/~?\s*\b([2-6]\d{2})\s*(?:ppi|ppp)\b/i);
  if (ppiMatch) {
    const val = Number(ppiMatch[1]);
    if (val >= 200 && val <= 650) {
      ppi = val;
    }
  } else if (screenInches && widthPx && heightPx) {
    const computed = Math.round(Math.hypot(widthPx, heightPx) / screenInches);
    if (computed >= 200 && computed <= 650) {
      ppi = computed;
    }
  }

  // Refresh rate (Hz)
  let refreshRate = null;
  const hzMatches = [...combined.matchAll(/\b(60|90|120|144|165)\s*hz\b/gi)];
  if (hzMatches.length > 0) {
    const foundRates = hzMatches.map((m) => Number(m[1])).filter((v) => [60, 90, 120, 144].includes(v));
    if (foundRates.length > 0) {
      refreshRate = Math.max(...foundRates);
    }
  }

  // Panel type
  let panelType = null;
  const panelMatch = combined.match(/\b(Super Retina XDR|LTPO\s*AMOLED|Super\s*AMOLED|Dynamic\s*AMOLED|AMOLED|pOLED|OLED|IPS\s*LCD|PLS\s*LCD|LCD)\b/i);
  if (panelMatch) {
    panelType = panelMatch[1].replace(/\s+/g, ' ');
  }

  // Tier estimation from verified hardware keywords
  let tier = null;
  if (/\b(snapdragon\s*8|dimensity\s*9\d{3}|dimensity\s*83\d{2}|a1[5-8]\s*bionic|a1[7-8]\s*pro|exynos\s*2[2-5]\d{2}|flagship|pro\s*max|ultra)\b/i.test(combined)) {
    tier = 'alta';
  } else if (/\b(dimensity\s*[78]\d{3}|snapdragon\s*7|exynos\s*1[34]\d{2}|1\.5k|1220\s*x|120\s*hz.*amoled)\b/i.test(combined)) {
    tier = 'media-alta';
  } else if (/\b(helio\s*g[3-8]\d|unisoc|720\s*x|hd\+)\b/i.test(combined)) {
    tier = 'entrada';
  } else if (screenInches || ppi || refreshRate || panelType) {
    tier = 'media';
  }

  return {
    screenInches,
    ppi,
    refreshRate,
    resolution,
    panelType,
    tier
  };
}

export function verifyAndExtractDeviceSpecs(model, rawResults = []) {
  const { tokens, idTokens } = tokenizeModelName(model);
  if (tokens.length === 0 || rawResults.length === 0) {
    return { found: false, verified: false, specs: null, sources: [] };
  }

  const matchedResults = [];
  for (const item of rawResults) {
    const haystack = `${item.title || ''} ${item.snippet || ''} ${item.url || ''}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (!PHONE_CONTEXT_REGEX.test(haystack)) continue;

    let tokenHits = 0;
    for (const tok of tokens) {
      if (textHasToken(haystack, tok)) tokenHits += 1;
    }

    const allIdTokensPresent = idTokens.length === 0
      ? true
      : idTokens.every((idTok) => textHasToken(haystack, idTok));

    const ratio = tokenHits / tokens.length;
    const minHits = tokens.length === 1 ? 1 : Math.max(2, Math.ceil(tokens.length * 0.7));

    if (allIdTokensPresent && tokenHits >= minHits && ratio >= 0.65) {
      const domainBoost = /(gsmarena|kimovil|versus|phonearena|apple\.com|samsung\.com|mi\.com|motorola\.com|wikipedia\.org|nanoreview|smartprix)/i.test(item.domain || '')
        ? 2
        : 0;
      matchedResults.push({
        ...item,
        _score: tokenHits * 2 + domainBoost
      });
    }
  }

  if (matchedResults.length === 0) {
    return { found: false, verified: false, specs: null, sources: [] };
  }

  matchedResults.sort((a, b) => b._score - a._score);
  const topMatched = matchedResults.slice(0, 5);
  const specs = extractSpecsFromSnippets(topMatched);

  const hasAnyConcreteSpec = Boolean(
    specs.screenInches || specs.ppi || specs.refreshRate || specs.resolution || specs.panelType
  );

  // Even if snippet didn't contain every numeric spec, require either concrete spec OR strong spec-site match
  const hasTrustedSpecSource = topMatched.some((r) =>
    /(gsmarena|kimovil|versus|phonearena|apple\.com|samsung\.com|mi\.com|motorola\.com|wikipedia\.org|nanoreview|smartprix|xataka|movilzona)/i.test(
      r.domain || ''
    )
  );

  if (!hasAnyConcreteSpec && !hasTrustedSpecSource) {
    return { found: false, verified: false, specs: null, sources: [] };
  }

  return {
    found: true,
    verified: true,
    specs,
    sources: topMatched.slice(0, 4).map(({ title, url, snippet, domain }) => ({
      title,
      url,
      snippet: snippet.slice(0, 180),
      domain,
      category: 'especificaciones'
    }))
  };
}

export function findVerifiedHonorModel(model = '') {
  const { normalized } = tokenizeModelName(model);
  if (!normalized) return null;

  for (const entry of HONOR_X7D_PLUS_MODELS) {
    const primary = tokenizeModelName(entry.model).normalized;
    const aliases = (entry.aliases || []).map((a) => tokenizeModelName(a).normalized);
    if (normalized === primary || aliases.includes(normalized)) {
      return entry;
    }
  }
  return null;
}

export async function searchDeviceSpecs(model, { cache = sharedCache, fetcher = fetch, timeoutMs = 2800 } = {}) {
  const { normalized } = tokenizeModelName(model);
  const cacheKey = `specs:${normalized}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const verifiedHonor = findVerifiedHonorModel(model);

  const query = `${model} display screen ppi Hz specifications`;
  const results = await runOpenWebSearch(query, {
    timeoutMs,
    fetcher,
    wikipediaQuery: model
  });

  let verified = verifyAndExtractDeviceSpecs(model, results);

  // One fast secondary Spanish specs query if English query did not verify yet
  if (!verified.found) {
    const esQuery = `${model} especificaciones pantalla pulgadas ppi hz`;
    const esResults = await runOpenWebSearch(esQuery, {
      timeoutMs: Math.min(timeoutMs, 2200),
      fetcher,
      wikipediaQuery: null
    });
    verified = verifyAndExtractDeviceSpecs(model, [...results, ...esResults]);
  }

  // Enrich or resolve exact verified Honor X7d+ models (for newer 2025/2026 models not yet on Wikipedia)
  if (verifiedHonor) {
    const mergedSpecs = {
      screenInches: verified.specs?.screenInches || verifiedHonor.screenInches,
      ppi: verified.specs?.ppi || verifiedHonor.ppi,
      refreshRate: verified.specs?.refreshRate || verifiedHonor.refreshRate,
      resolution: verified.specs?.resolution || verifiedHonor.resolution,
      panelType: verified.specs?.panelType || verifiedHonor.panelType,
      tier: verified.specs?.tier || verifiedHonor.tier
    };
    const sources = verified.sources && verified.sources.length > 0
      ? verified.sources
      : [
          {
            title: `${verifiedHonor.model} — Ficha técnica de referencia (GSMArena)`,
            url: verifiedHonor.referenceUrl,
            snippet: `${verifiedHonor.screenInches}" ${verifiedHonor.panelType}, ${verifiedHonor.resolution} (~${verifiedHonor.ppi} PPI), ${verifiedHonor.refreshRate} Hz.`,
            domain: 'gsmarena.com',
            category: 'especificaciones'
          },
          {
            title: 'HONOR Global — Catálogo oficial de smartphones',
            url: 'https://www.honor.com/global/phones/',
            snippet: 'Especificaciones oficiales y funciones MagicOS / Game Manager para la línea HONOR.',
            domain: 'honor.com',
            category: 'especificaciones'
          }
        ];

    const payload = {
      found: true,
      verified: true,
      specs: mergedSpecs,
      sources,
      catalogVerified: !verified.found,
      fromCache: false
    };
    cache.set(cacheKey, payload, 30 * 60 * 1000);
    return payload;
  }

  const payload = {
    found: verified.found,
    verified: verified.verified,
    specs: verified.specs,
    sources: verified.sources,
    fromCache: false
  };

  // Cache hits for 30 min, misses for 3 min so user can retry quickly
  cache.set(cacheKey, payload, verified.found ? 30 * 60 * 1000 : 3 * 60 * 1000);
  return payload;
}

export async function searchFreeFireReferences(mode, { cache = sharedCache, fetcher = fetch, timeoutMs = 2400 } = {}) {
  const modeMeta = GAME_MODES[mode] || GAME_MODES.pvp;
  const cacheKey = `ffref:${modeMeta.id}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const query = `Free Fire sensibilidad 0 200 ${modeMeta.searchQuery} guia configuracion`;
  const results = await runOpenWebSearch(query, {
    timeoutMs,
    fetcher,
    wikipediaQuery: null
  });

  const filtered = results
    .filter((item) => /free\s*fire|sensibilidad|garena|mira|dpi|headshot/i.test(`${item.title} ${item.snippet}`))
    .slice(0, 4)
    .map(({ title, url, snippet, domain }) => ({
      title,
      url,
      snippet: snippet.slice(0, 180),
      domain,
      category: 'free_fire_200'
    }));

  const payload = {
    sources: filtered,
    snippetsSummary: filtered.map((s) => `${s.title}: ${s.snippet}`).join('\n'),
    fromCache: false
  };

  cache.set(cacheKey, payload, 30 * 60 * 1000);
  return payload;
}
