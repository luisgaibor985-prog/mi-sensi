import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/server.js';
import { TTLCache } from '../src/services/cache.js';

function createMockDeps() {
  const cache = new TTLCache();
  return {
    cache,
    geminiClient: null,
    searchDeviceSpecs: async (model) => {
      const low = model.toLowerCase();
      if (low.includes('redmi note 13 pro')) {
        return {
          found: true,
          verified: true,
          specs: {
            screenInches: 6.67,
            ppi: 446,
            refreshRate: 120,
            resolution: '1220 x 2712',
            panelType: 'AMOLED',
            tier: 'media-alta'
          },
          sources: [
            {
              title: 'Xiaomi Redmi Note 13 Pro - Full phone specifications',
              url: 'https://www.gsmarena.com/xiaomi_redmi_note_13_pro-12581.php',
              snippet: '6.67" AMOLED 120Hz, 446 ppi',
              domain: 'gsmarena.com',
              category: 'especificaciones'
            }
          ]
        };
      }
      if (low.includes('iphone 13')) {
        return {
          found: true,
          verified: true,
          specs: {
            screenInches: 6.1,
            ppi: 460,
            refreshRate: 60,
            resolution: '1170 x 2532',
            panelType: 'Super Retina XDR',
            tier: 'alta'
          },
          sources: [
            {
              title: 'Apple iPhone 13 - Especificaciones técnicas',
              url: 'https://support.apple.com/es-lamr/111872',
              snippet: 'Pantalla Super Retina XDR de 6.1 pulgadas, 460 ppi.',
              domain: 'support.apple.com',
              category: 'especificaciones'
            }
          ]
        };
      }
      if (low.includes('honor x7d')) {
        return {
          found: true,
          verified: true,
          specs: {
            screenInches: 6.77,
            ppi: 261,
            refreshRate: 120,
            resolution: '720 x 1610',
            panelType: 'TFT LCD',
            tier: 'entrada'
          },
          sources: [
            {
              title: 'Honor X7d — Ficha técnica de referencia (GSMArena)',
              url: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X7d',
              snippet: '6.77" TFT LCD 120Hz, 720 x 1610 (~261 ppi)',
              domain: 'gsmarena.com',
              category: 'especificaciones'
            }
          ]
        };
      }
      return { found: false, verified: false, specs: null, sources: [] };
    },
    searchFreeFireReferences: async (mode) => ({
      sources: [
        {
          title: `Guía Free Fire escala 0 a 200 (${mode})`,
          url: `https://example.org/free-fire-sensi-200-${mode}`,
          snippet: 'Referencias manuales de sensibilidad 0 a 200 sin programas externos.',
          domain: 'example.org',
          category: 'free_fire_200'
        }
      ]
    })
  };
}

async function startTestServer() {
  const app = createApp(createMockDeps());
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('API end-to-end: health, catalog, validation, Android, iPhone, Honor X7d+, unknown model & manual recalc', async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => server.close());

  // 1. Health & no secret leak
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthBody = await healthRes.text();
  assert.ok(!healthBody.includes('AIza'), 'Nunca debe exponer claves API');
  const health = JSON.parse(healthBody);
  assert.equal(health.ok, true);
  assert.equal(health.app, 'Mi Sensi');

  // 2. Catalog includes Honor X7d+ models and Honor MagicOS settings
  const catRes = await fetch(`${baseUrl}/api/catalog`);
  assert.equal(catRes.status, 200);
  const catalog = await catRes.json();
  assert.ok(Array.isArray(catalog.honorModels) && catalog.honorModels.length >= 10);
  assert.ok(catalog.honorModels.some((m) => m.model === 'Honor X7d'));
  assert.ok(catalog.deviceSettingsCatalog.honor);

  // 3. Frontend HTML served cleanly without API key
  const htmlRes = await fetch(`${baseUrl}/`);
  assert.equal(htmlRes.status, 200);
  const html = await htmlRes.text();
  assert.match(html, /Mi Sensi/);
  assert.ok(!html.includes('GEMINI_API_KEY'));

  // 4. Validation error on invalid payload
  const badRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: '', mode: 'invalido', ram: 99 })
  });
  assert.equal(badRes.status, 400);

  // 5. Known Android phone (Redmi Note 13 Pro)
  const androidRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'pvp',
      weaponStyle: 'escopeta',
      model: 'Redmi Note 13 Pro',
      os: 'android',
      ram: 8,
      refreshRate: 120,
      ppi: null,
      hudFingers: 3,
      aimIssue: 'pecho'
    })
  });
  assert.equal(androidRes.status, 200);
  const androidData = await androidRes.json();
  assert.equal(androidData.deviceFound, true);
  assert.equal(androidData.deviceSpecs.ppi, 446);
  assert.equal(androidData.deviceSettings.brandKey, 'xiaomi');
  assert.ok(androidData.sources.length >= 2);
  assert.equal(androidData.modes.pvp.dpi.supported, true);
  assert.ok(androidData.modes.pvp.dpi.suggestedDpi <= 560);
  assert.ok(androidData.modes.pvp.fireButton.sizePct >= 42 && androidData.modes.pvp.fireButton.sizePct <= 48);
  assert.ok(androidData.modes.br.sensitivities.vistaLibre > androidData.modes.pvp.sensitivities.vistaLibre);

  // 6. Known iPhone (iPhone 13) -> hides Android DPI
  const iosRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'competitivo',
      weaponStyle: 'ar_awm',
      model: 'iPhone 13',
      os: 'iphone',
      ram: 4,
      refreshRate: 60,
      ppi: null,
      hudFingers: 2,
      aimIssue: 'tiembla'
    })
  });
  assert.equal(iosRes.status, 200);
  const iosData = await iosRes.json();
  assert.equal(iosData.deviceFound, true);
  assert.equal(iosData.deviceSettings.brandKey, 'iphone');
  assert.equal(iosData.modes.competitivo.dpi.supported, false);
  assert.equal(iosData.modes.competitivo.dpi.suggestedDpi, null);

  // 7. Unknown phone model -> honest response, NO invented sensitivities
  const unknownRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'decla',
      weaponStyle: 'smg',
      model: 'Zyxel Phantom X9999 Ultra',
      os: 'android',
      ram: 6,
      refreshRate: 90,
      ppi: null,
      hudFingers: 2,
      aimIssue: 'pasa'
    })
  });
  assert.equal(unknownRes.status, 200);
  const unknownData = await unknownRes.json();
  assert.equal(unknownData.deviceFound, false);
  assert.equal(unknownData.needsManualSpecs, true);
  assert.equal(unknownData.modes, undefined);

  // 8. Unknown phone recalculated with real player manualSpecs -> succeeds honestly
  const manualRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'decla',
      weaponStyle: 'smg',
      model: 'Zyxel Phantom X9999 Ultra',
      os: 'android',
      ram: 6,
      refreshRate: 90,
      ppi: 395,
      hudFingers: 2,
      aimIssue: 'pasa',
      manualSpecs: {
        screenInches: 6.5,
        ppi: 395,
        tier: 'media',
        refreshRate: 90
      }
    })
  });
  assert.equal(manualRes.status, 200);
  const manualData = await manualRes.json();
  assert.equal(manualData.deviceFound, true);
  assert.equal(manualData.deviceSpecs.screenInches, 6.5);
  assert.match(manualData.deviceSpecs.specsOrigin, /manual/i);
  assert.ok(manualData.modes.decla.fireButton.sizePct >= 44 && manualData.modes.decla.fireButton.sizePct <= 50);

  // 9. Honor X7d -> dedicated Honor MagicOS settings & Android DPI <= 560
  const honorRes = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: 'pvp',
      weaponStyle: 'smg',
      model: 'Honor X7d',
      os: 'android',
      ram: 8,
      refreshRate: 120,
      ppi: 261,
      hudFingers: 2,
      aimIssue: 'pecho'
    })
  });
  assert.equal(honorRes.status, 200);
  const honorData = await honorRes.json();
  assert.equal(honorData.deviceFound, true);
  assert.equal(honorData.deviceSpecs.ppi, 261);
  assert.equal(honorData.deviceSettings.brandKey, 'honor');
  assert.ok(honorData.deviceSettings.items.some((i) => /Game Manager|GPU Turbo X/i.test(i.title)));
  assert.equal(honorData.modes.pvp.dpi.supported, true);
  assert.ok(honorData.modes.pvp.dpi.suggestedDpi <= 560);
});
