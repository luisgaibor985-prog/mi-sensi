import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calibrateMode,
  calibrateAllModes,
  sanitizeAiPatch,
  applyLiveOffset
} from '../src/services/calibration.js';
import { detectDeviceBrand, getDeviceSettingsGuide } from '../src/services/deviceSettings.js';
import { GAME_MODES, ANDROID_DPI_MAX } from '../src/config/constants.js';

const baseInput = {
  mode: 'pvp',
  weaponStyle: 'balanceado',
  model: 'Redmi Note 13 Pro',
  os: 'android',
  ram: 8,
  refreshRate: 120,
  ppi: 446,
  hudFingers: 2,
  aimIssue: 'pecho'
};

test('calibrateAllModes produces valid 0-200 values and never all 200', () => {
  const all = calibrateAllModes(baseInput, { screenInches: 6.67, ppi: 446, refreshRate: 120, tier: 'media-alta' });

  for (const modeKey of ['pvp', 'competitivo', 'br', 'decla']) {
    const res = all[modeKey];
    assert.ok(res, `Debe existir el modo ${modeKey}`);
    const values = Object.values(res.sensitivities);
    assert.equal(values.length, 6);
    for (const v of values) {
      assert.ok(Number.isInteger(v), 'Sensibilidad debe ser entero');
      assert.ok(v >= 0 && v <= 200, `Sensibilidad fuera de 0-200: ${v}`);
    }
    assert.ok(!values.every((v) => v === 200), 'Nunca debe poner todas las sensibilidades en 200');
    assert.ok(
      res.sensitivities.general >= res.sensitivities.miraRoja &&
      res.sensitivities.miraRoja > res.sensitivities.mira2x &&
      res.sensitivities.mira2x > res.sensitivities.mira4x &&
      res.sensitivities.mira4x > res.sensitivities.francotirador,
      `Progresión realista rota en ${modeKey}: ${JSON.stringify(res.sensitivities)}`
    );
  }
});

test('Real differentiation across PvP, Competitivo, BR, and DECLA including fire button ranges', () => {
  const all = calibrateAllModes(baseInput, { screenInches: 6.67, ppi: 446, refreshRate: 120, tier: 'media-alta' });

  // PvP more agile than Competitivo
  assert.ok(all.pvp.sensitivities.general > all.competitivo.sensitivities.general);
  assert.ok(all.pvp.sensitivities.miraRoja > all.competitivo.sensitivities.miraRoja);

  // BR prioritizes 360° Vista libre
  assert.ok(all.br.sensitivities.vistaLibre >= 165);
  assert.ok(all.br.sensitivities.vistaLibre > all.pvp.sensitivities.vistaLibre);

  // Fire button ranges strictly enforced
  for (const modeKey of ['pvp', 'competitivo', 'br', 'decla']) {
    const [minBtn, maxBtn] = GAME_MODES[modeKey].fireButtonRange;
    const size = all[modeKey].fireButton.sizePct;
    assert.ok(
      size >= minBtn && size <= maxBtn,
      `Botón en ${modeKey} (${size}%) fuera del rango ${minBtn}-${maxBtn}%`
    );
  }
});

test('Android DPI is optional, conservative, and strictly <= 560 dp even in extreme cases', () => {
  for (const mode of ['pvp', 'competitivo', 'br', 'decla']) {
    for (const aimIssue of ['pecho', 'pasa', 'tiembla', 'ninguno']) {
      const res = calibrateMode({ ...baseInput, mode, aimIssue, ppi: 270 }, { ppi: 270, refreshRate: 60 });
      assert.equal(res.dpi.supported, true);
      assert.equal(res.dpi.optional, true);
      assert.ok(res.dpi.suggestedDpi <= ANDROID_DPI_MAX, `DPI ${res.dpi.suggestedDpi} superó ${ANDROID_DPI_MAX}`);
      assert.ok(res.dpi.suggestedDpi >= 410);
      assert.ok(res.dpi.howToRevert.includes('Ancho más pequeño'));
    }
  }
});

test('iPhone (iOS) hides Android DPI and explains iOS does not use developer DPI', () => {
  const iphoneRes = calibrateMode({
    ...baseInput,
    model: 'iPhone 13',
    os: 'iphone',
    ram: 4,
    refreshRate: 60,
    ppi: 460
  });
  assert.equal(iphoneRes.dpi.supported, false);
  assert.equal(iphoneRes.dpi.suggestedDpi, null);
  assert.match(iphoneRes.dpi.note, /iPhone|iOS/i);
  assert.match(iphoneRes.dpi.note, /DPI/i);
});

test('sanitizeAiPatch enforces guardrails against unsafe or flat-200 AI output', () => {
  const basePvp = calibrateMode(baseInput);
  const patchedAndroid = sanitizeAiPatch(
    basePvp,
    {
      sensitivities: { general: 200, miraRoja: 200, mira2x: 200, mira4x: 200, francotirador: 200, vistaLibre: 200 },
      fireButtonPct: 95,
      androidDpi: 960,
      explanation: 'Explicación de prueba lo suficientemente larga para pasar la validación básica del sanitizador.'
    },
    'pvp',
    'android'
  );

  assert.ok(!Object.values(patchedAndroid.sensitivities).every((v) => v === 200));
  assert.ok(patchedAndroid.fireButton.sizePct >= 42 && patchedAndroid.fireButton.sizePct <= 48);
  assert.ok(patchedAndroid.dpi.suggestedDpi <= 560);

  const baseIos = calibrateMode({ ...baseInput, model: 'iPhone 13', os: 'iphone' });
  const patchedIos = sanitizeAiPatch(baseIos, { androidDpi: 500 }, 'pvp', 'iphone');
  assert.equal(patchedIos.dpi.supported, false);
  assert.equal(patchedIos.dpi.suggestedDpi, null);
});

test('applyLiveOffset adjusts in steps of 5 and clamps strictly to 0-200', () => {
  const sample = { general: 196, miraRoja: 185, mira2x: 150, mira4x: 120, francotirador: 5, vistaLibre: 140 };
  const up = applyLiveOffset(sample, 10);
  assert.equal(up.general, 200);
  assert.equal(up.miraRoja, 195);
  assert.equal(up.mira2x, 160);

  const down = applyLiveOffset(sample, -10);
  assert.equal(down.francotirador, 0);
  assert.equal(down.mira2x, 140);

  const base = applyLiveOffset(sample, 0);
  assert.deepEqual(base, sample);
});

test('Device settings are personalized by OS and brand with real impact, viral myths, exact paths, and revert steps', () => {
  assert.equal(detectDeviceBrand('Redmi Note 13 Pro', 'android').key, 'xiaomi');
  assert.equal(detectDeviceBrand('POCO X6 Pro', 'android').key, 'xiaomi');
  assert.equal(detectDeviceBrand('Samsung Galaxy A54', 'android').key, 'samsung');
  assert.equal(detectDeviceBrand('Moto G84', 'android').key, 'motorola');
  assert.equal(detectDeviceBrand('Honor X7d', 'android').key, 'honor');
  assert.equal(detectDeviceBrand('Honor X9d 5G', 'android').key, 'honor');
  assert.equal(detectDeviceBrand('Honor 500 Pro', 'android').key, 'honor');
  assert.equal(detectDeviceBrand('Honor Magic 8 Pro', 'android').key, 'honor');
  assert.equal(detectDeviceBrand('iPhone 13', 'iphone').key, 'iphone');
  assert.equal(detectDeviceBrand('Infinix Note 30', 'android').key, 'android_general');

  const cases = [
    ['Redmi Note 13 Pro', 'android', /Game Turbo/i],
    ['Samsung Galaxy A54', 'android', /Game Booster/i],
    ['Honor X7d', 'android', /Game Manager|GPU Turbo X/i],
    ['Moto G84', 'android', /Gametime/i],
    ['iPhone 13', 'iphone', /Haptic Touch/i]
  ];

  for (const [model, os, expectedRegex] of cases) {
    const guide = getDeviceSettingsGuide(model, os);
    assert.ok(guide.items.some((i) => expectedRegex.test(i.title)));
    assert.ok(guide.items.some((i) => i.filterGroup === 'real'));
    assert.ok(guide.items.some((i) => i.filterGroup === 'mito'));
    for (const item of guide.items) {
      assert.ok(item.settingsPath && item.settingsPath.length > 8);
      assert.ok(item.howToRevert && item.howToRevert.length > 8);
    }
  }
});
