import { GoogleGenAI } from '@google/genai';
import { GAME_MODES, WEAPON_STYLES, AIM_ISSUES } from '../config/constants.js';
import { sharedCache } from './cache.js';
import { detectDeviceBrand, getDeviceSettingsGuide } from './deviceSettings.js';
import { calibrateAllModes, sanitizeAiPatch } from './calibration.js';
import { searchDeviceSpecs, searchFreeFireReferences, extractDomain, verifyAndExtractDeviceSpecs } from './webSearch.js';

const FAST_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash-lite',
  'gemini-2.5-flash'
];

function getGeminiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export function hasGeminiApiKey() {
  return Boolean((process.env.GEMINI_API_KEY || '').trim());
}

async function withStrictTimeout(promise, timeoutMs, label = 'timeout') {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} (${timeoutMs}ms)`)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

function safeParseJsonObject(text = '') {
  const cleaned = String(text)
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function extractGroundingSources(response) {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources = [];
  const seen = new Set();
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (uri && /^https?:\/\//i.test(uri) && !seen.has(uri)) {
      seen.add(uri);
      sources.push({
        title: title || extractDomain(uri) || 'Fuente web verificada',
        url: uri,
        snippet: 'Fuente consultada por Google Search Grounding.',
        domain: extractDomain(uri),
        category: 'especificaciones'
      });
    }
  }
  return sources;
}

async function tryGeminiNativeGroundingDeviceCheck(client, modelName, input, timeoutMs = 4200) {
  const prompt = [
    `Verifica con búsqueda web si existe el teléfono "${input.model}" y devuelve SOLO JSON válido sin texto extra.`,
    'Regla estricta de honestidad: si NO encuentras resultados reales que confirmen este modelo exacto, devuelve {"deviceFound": false} y NO inventes especificaciones.',
    'Formato JSON si existe:',
    '{"deviceFound": true, "screenInches": 6.67, "ppi": 446, "refreshRate": 120, "resolution": "1220 x 2712", "panelType": "AMOLED", "tier": "media-alta"}'
  ].join('\n');

  const response = await withStrictTimeout(
    client.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1
      }
    }),
    timeoutMs,
    'gemini-grounding-timeout'
  );

  const parsed = safeParseJsonObject(response?.text || '');
  const groundingSources = extractGroundingSources(response);

  if (!parsed || parsed.deviceFound !== true || groundingSources.length === 0) {
    return { found: false, sources: [] };
  }

  // Cross-verify that grounding sources actually reference the phone model
  const verifiedCheck = verifyAndExtractDeviceSpecs(
    input.model,
    groundingSources.map((s) => ({
      ...s,
      snippet: `${s.title} ${parsed.panelType || ''} ${parsed.screenInches || ''} inch ${parsed.ppi || ''} ppi ${parsed.refreshRate || ''} Hz display`
    }))
  );

  if (!verifiedCheck.found) {
    return { found: false, sources: [] };
  }

  return {
    found: true,
    specs: {
      screenInches: Number.isFinite(Number(parsed.screenInches)) ? Number(parsed.screenInches) : verifiedCheck.specs?.screenInches || null,
      ppi: Number.isFinite(Number(parsed.ppi)) ? Math.round(Number(parsed.ppi)) : verifiedCheck.specs?.ppi || null,
      refreshRate: [60, 90, 120, 144].includes(Number(parsed.refreshRate)) ? Number(parsed.refreshRate) : verifiedCheck.specs?.refreshRate || null,
      resolution: typeof parsed.resolution === 'string' ? parsed.resolution.slice(0, 30) : verifiedCheck.specs?.resolution || null,
      panelType: typeof parsed.panelType === 'string' ? parsed.panelType.slice(0, 40) : verifiedCheck.specs?.panelType || null,
      tier: ['entrada', 'media', 'media-alta', 'alta'].includes(parsed.tier) ? parsed.tier : verifiedCheck.specs?.tier || 'media'
    },
    sources: groundingSources.slice(0, 4)
  };
}

async function tryGeminiFastRefinement(client, { input, resolvedSpecs, baseModeResult, webSources, timeoutMs = 3600 }) {
  const modeMeta = GAME_MODES[input.mode];
  const weaponMeta = WEAPON_STYLES[input.weaponStyle];
  const issueMeta = AIM_ISSUES[input.aimIssue];

  const sourceDigest = webSources
    .slice(0, 6)
    .map((s) => `- [${s.category}] ${s.title} (${s.domain}): ${s.snippet}`)
    .join('\n');

  const prompt = `Eres un calibrador experto y honesto de sensibilidad manual para Free Fire en escala 0 a 200.
REGLAS ESTRICTAS:
- 100% ajustes manuales dentro del juego y opciones nativas. Prohibido mencionar APK, regedit, macros, inyección o prometer tiros a la cabeza garantizados.
- NUNCA pongas todas las sensibilidades en 200; respeta progresión realista.
- Botón de disparo para ${modeMeta.name}: estrictamente entre ${modeMeta.fireButtonRange[0]} y ${modeMeta.fireButtonRange[1]}%.
- ${input.os === 'iphone' ? 'El equipo es iPhone (iOS): NO sugieras DPI (devuelve androidDpi: null).' : 'El equipo es Android: si sugieres androidDpi debe ser conservador y MÁXIMO 560.'}

DATOS VERIFICADOS DEL JUGADOR:
- Celular: ${input.model} (${input.os}, RAM ${input.ram} GB, Hz elegidos ${input.refreshRate}, HUD ${input.hudFingers} dedos)
- Specs resueltas: pantalla ${resolvedSpecs.screenInches || 'no especificada'}", PPI ${resolvedSpecs.ppi || input.ppi || 400}, Hz ${resolvedSpecs.refreshRate || input.refreshRate}, gama ${resolvedSpecs.tier || 'media'}
- Modo: ${modeMeta.name} (${modeMeta.subtitle})
- Armas: ${weaponMeta.name}
- Problema al disparar: ${issueMeta.name}

BASE FÍSICA SUGERIDA (puedes ajustar ±8 si las fuentes lo justifican):
${JSON.stringify({
  sensitivities: baseModeResult.sensitivities,
  fireButtonPct: baseModeResult.fireButton.sizePct,
  androidDpi: baseModeResult.dpi.suggestedDpi
})}

FUENTES WEB CONSULTADAS:
${sourceDigest || 'Sin fragmentos adicionales; usa los datos confirmados del equipo.'}

Devuelve EXCLUSIVAMENTE un JSON con esta forma:
{
  "sensitivities": { "general": 175, "miraRoja": 165, "mira2x": 148, "mira4x": 130, "francotirador": 98, "vistaLibre": 150 },
  "fireButtonPct": 46,
  "androidDpi": ${input.os === 'iphone' ? 'null' : '480'},
  "explanation": "Explicación breve en español (2-3 frases) relacionando specs reales del celular, el modo y el problema al disparar.",
  "proTips": ["Consejo práctico 1 (1 frase)", "Consejo práctico 2 (1 frase)"]
}`;

  let lastError = null;
  for (const modelName of FAST_MODELS) {
    try {
      const response = await withStrictTimeout(
        client.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.25,
            maxOutputTokens: 450
          }
        }),
        timeoutMs,
        `gemini-${modelName}-timeout`
      );

      const parsed = safeParseJsonObject(response?.text || '');
      if (parsed && parsed.sensitivities) {
        return {
          ok: true,
          modelUsed: modelName,
          patch: parsed
        };
      }
    } catch (err) {
      lastError = err;
    }
  }

  return {
    ok: false,
    error: lastError ? lastError.message : 'gemini-unavailable'
  };
}

function buildCacheKey(input) {
  const manualKey = input.manualSpecs
    ? `${input.manualSpecs.screenInches}|${input.manualSpecs.ppi || ''}|${input.manualSpecs.tier}|${input.manualSpecs.refreshRate}`
    : 'auto';
  return `gen:${input.model.toLowerCase()}|${input.os}|${input.mode}|${input.weaponStyle}|${input.ram}|${input.refreshRate}|${input.ppi || ''}|${input.hudFingers}|${input.aimIssue}|${manualKey}`;
}

export async function generateSensibilityProfile(input, deps = {}) {
  const startedAt = Date.now();
  const cache = deps.cache || sharedCache;
  const fetcher = deps.fetcher || fetch;
  const searchDeviceFn = deps.searchDeviceSpecs || ((m) => searchDeviceSpecs(m, { cache, fetcher, timeoutMs: 2600 }));
  const searchFfFn = deps.searchFreeFireReferences || ((mode) => searchFreeFireReferences(mode, { cache, fetcher, timeoutMs: 2400 }));
  const geminiClient = deps.geminiClient !== undefined ? deps.geminiClient : getGeminiClient();

  const responseCacheKey = buildCacheKey(input);
  const cachedResult = cache.get(responseCacheKey);
  if (cachedResult) {
    return {
      ...cachedResult,
      meta: {
        ...cachedResult.meta,
        cached: true,
        elapsedMs: Date.now() - startedAt
      }
    };
  }

  const brand = detectDeviceBrand(input.model, input.os);
  const deviceSettings = getDeviceSettingsGuide(input.model, input.os);

  // Step 1: Parallel open web search for device specs (unless manualSpecs provided) & Free Fire 0-200 mode references
  const [deviceLookup, ffRefs] = await Promise.all([
    input.manualSpecs
      ? Promise.resolve({
          found: true,
          verified: true,
          specs: {
            screenInches: input.manualSpecs.screenInches,
            ppi: input.manualSpecs.ppi || input.ppi || null,
            refreshRate: input.manualSpecs.refreshRate || input.refreshRate,
            resolution: null,
            panelType: null,
            tier: input.manualSpecs.tier
          },
          sources: [],
          fromCache: false,
          manualConfirmed: true
        })
      : searchDeviceFn(input.model),
    searchFfFn(input.mode)
  ]);

  let finalDeviceLookup = deviceLookup;
  let usedNativeGrounding = false;
  let modelUsed = null;

  // Step 2: If open web search did not find the phone and we have a Gemini API key, try native Google Search Grounding once
  if (!finalDeviceLookup.found && !input.manualSpecs && geminiClient) {
    try {
      const grounded = await tryGeminiNativeGroundingDeviceCheck(geminiClient, FAST_MODELS[0], input, 3800);
      if (grounded.found) {
        finalDeviceLookup = {
          found: true,
          verified: true,
          specs: grounded.specs,
          sources: grounded.sources,
          fromCache: false
        };
        usedNativeGrounding = true;
        modelUsed = FAST_MODELS[0];
      }
    } catch {
      // Fall through cleanly to honest unknown-device response
    }
  }

  // Step 3: Strict honesty when model is NOT found in real web search
  if (!finalDeviceLookup.found) {
    return {
      deviceFound: false,
      needsManualSpecs: true,
      modelQueried: input.model,
      os: input.os,
      brand,
      message: `No encontramos especificaciones verificadas en la web para "${input.model}". Para no inventar valores ni darte una sensibilidad falsa, completa los datos reales de tu celular abajo y recalculamos al instante.`,
      suggestedDefaults: {
        screenInches: '',
        ppi: input.ppi || '',
        tier: 'media',
        refreshRate: input.refreshRate
      },
      sources: ffRefs.sources || [],
      meta: {
        engine: 'Verificación web estricta (sin datos inventados)',
        modelUsed: null,
        usedGemini: false,
        usedNativeGrounding: false,
        cached: false,
        elapsedMs: Date.now() - startedAt
      }
    };
  }

  // Resolve specs combining verified web data + user overrides (user explicit PPI takes priority if given)
  const rawSpecs = finalDeviceLookup.specs || {};
  const resolvedSpecs = {
    model: input.model,
    brand: brand.label,
    brandKey: brand.key,
    os: input.os,
    screenInches: rawSpecs.screenInches || null,
    ppi: input.ppi || rawSpecs.ppi || null,
    refreshRate: rawSpecs.refreshRate || input.refreshRate,
    resolution: rawSpecs.resolution || null,
    panelType: rawSpecs.panelType || null,
    tier: rawSpecs.tier || (input.ram >= 8 ? 'media-alta' : (input.ram <= 4 ? 'entrada' : 'media')),
    ram: input.ram,
    specsOrigin: input.manualSpecs
      ? 'Confirmado manualmente por el jugador'
      : (usedNativeGrounding
          ? 'Verificado con Google Search Grounding'
          : (finalDeviceLookup.catalogVerified
              ? 'Ficha técnica Honor verificada + búsqueda web'
              : 'Verificado en búsqueda web abierta'))
  };

  // Deduplicate web sources
  const sources = [];
  const seenUrls = new Set();
  for (const s of [...(finalDeviceLookup.sources || []), ...(ffRefs.sources || [])]) {
    if (s && s.url && !seenUrls.has(s.url)) {
      seenUrls.add(s.url);
      sources.push(s);
    }
  }

  // Step 4: Calibrate all 4 modes cleanly (enables instant mode switching in UI!)
  const modes = calibrateAllModes(input, resolvedSpecs);
  let usedGemini = false;
  let engineLabel = 'Búsqueda web abierta + Motor calibrado 0–200';
  let fallbackReason = null;

  // Step 5: Fast Gemini Flash-Lite refinement (strict timeout so total response stays within 4-8s!)
  if (geminiClient) {
    const remainingBudget = Math.max(2200, 6800 - (Date.now() - startedAt));
    const aiResult = await tryGeminiFastRefinement(geminiClient, {
      input,
      resolvedSpecs,
      baseModeResult: modes[input.mode],
      webSources: sources,
      timeoutMs: Math.min(3800, remainingBudget)
    });

    if (aiResult.ok) {
      modes[input.mode] = sanitizeAiPatch(modes[input.mode], aiResult.patch, input.mode, input.os);
      usedGemini = true;
      modelUsed = aiResult.modelUsed;
      engineLabel = usedNativeGrounding
        ? `Gemini ${modelUsed} + Google Search Grounding`
        : `Gemini ${modelUsed} + Búsqueda web abierta`;
    } else {
      fallbackReason = aiResult.error || 'respaldo automático activado';
      engineLabel = 'Respaldo rápido: Búsqueda web abierta + Motor calibrado 0–200';
    }
  } else {
    fallbackReason = 'GEMINI_API_KEY no configurada en el backend (usando búsqueda web abierta + motor calibrado)';
  }

  const finalPayload = {
    deviceFound: true,
    needsManualSpecs: false,
    activeMode: input.mode,
    input: {
      mode: input.mode,
      weaponStyle: input.weaponStyle,
      model: input.model,
      os: input.os,
      ram: input.ram,
      refreshRate: input.refreshRate,
      ppi: input.ppi,
      hudFingers: input.hudFingers,
      aimIssue: input.aimIssue
    },
    deviceSpecs: resolvedSpecs,
    modes,
    deviceSettings,
    sources,
    fairPlay: {
      manualOnly: true,
      notice: '100% ajustes manuales dentro de Free Fire y opciones nativas del celular. Sin APK modificados, sin regedit, sin macros ni promesas de tiros a la cabeza garantizados.'
    },
    meta: {
      engine: engineLabel,
      modelUsed,
      usedGemini,
      usedNativeGrounding,
      geminiConfigured: hasGeminiApiKey(),
      fallbackReason,
      cached: false,
      elapsedMs: Date.now() - startedAt,
      sourcesCount: sources.length
    }
  };

  cache.set(responseCacheKey, finalPayload, 15 * 60 * 1000);
  return finalPayload;
}
