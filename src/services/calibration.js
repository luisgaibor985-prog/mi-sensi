import {
  GAME_MODES,
  WEAPON_STYLES,
  AIM_ISSUES,
  VALID_MODES,
  SENSITIVITY_MIN,
  SENSITIVITY_MAX,
  ANDROID_DPI_MIN,
  ANDROID_DPI_MAX
} from '../config/constants.js';
import { clamp } from '../utils/validation.js';

const MODE_BASE_VECTORS = {
  pvp: {
    general: 182,
    miraRoja: 171,
    mira2x: 152,
    mira4x: 134,
    francotirador: 96,
    vistaLibre: 132,
    fireButton: 45,
    dpiOffset: 85
  },
  competitivo: {
    general: 160,
    miraRoja: 150,
    mira2x: 140,
    mira4x: 124,
    francotirador: 100,
    vistaLibre: 152,
    fireButton: 50,
    dpiOffset: 45
  },
  br: {
    general: 168,
    miraRoja: 158,
    mira2x: 148,
    mira4x: 132,
    francotirador: 108,
    vistaLibre: 180,
    fireButton: 51,
    dpiOffset: 55
  },
  decla: {
    general: 176,
    miraRoja: 166,
    mira2x: 150,
    mira4x: 130,
    francotirador: 94,
    vistaLibre: 144,
    fireButton: 47,
    dpiOffset: 70
  }
};

const WEAPON_DELTAS = {
  balanceado: { general: 0, miraRoja: 0, mira2x: 0, mira4x: 0, francotirador: 0, vistaLibre: 0, fireButton: 0 },
  escopeta: { general: 6, miraRoja: 5, mira2x: -4, mira4x: -6, francotirador: -4, vistaLibre: 2, fireButton: -2 },
  smg: { general: 4, miraRoja: 6, mira2x: 4, mira4x: -2, francotirador: -6, vistaLibre: 3, fireButton: -1 },
  ar_awm: { general: -5, miraRoja: -3, mira2x: 5, mira4x: 7, francotirador: 14, vistaLibre: 4, fireButton: 2 }
};

const ISSUE_DELTAS = {
  pecho: { general: 7, miraRoja: 8, mira2x: 5, mira4x: 4, francotirador: 2, vistaLibre: 0, fireButton: -1, dpiDelta: 15 },
  pasa: { general: -8, miraRoja: -9, mira2x: -6, mira4x: -5, francotirador: -4, vistaLibre: -2, fireButton: 2, dpiDelta: -20 },
  tiembla: { general: -10, miraRoja: -10, mira2x: -9, mira4x: -8, francotirador: -6, vistaLibre: -4, fireButton: 2, dpiDelta: -25 },
  ninguno: { general: 0, miraRoja: 0, mira2x: 0, mira4x: 0, francotirador: 0, vistaLibre: 0, fireButton: 0, dpiDelta: 0 }
};

const TECHNIQUE_LIBRARY = {
  arrastre_j: {
    id: 'arrastre_j',
    name: 'Arrastre en J',
    tagline: 'Curva corta abajo-afuera y subida seca para despegar la mira del pecho',
    bestFor: 'PvP / Salas, Escopetas, Desert Eagle y jugadores cuya mira se queda pegada en el pecho.',
    steps: [
      'Coloca el punto blanco ligeramente por debajo o a un costado del pecho enemigo antes de disparar.',
      'Pulsa el botón de disparo con un micro-descenso curvo hacia afuera (la base de la "J") y sube con decisión hacia la cabeza.',
      'Suelta el botón de disparo apenas termina el trazo para no sobrecargar la dispersión en one-tap.'
    ],
    speedNote: 'Velocidad media-rápida al inicio y freno firme al llegar a la altura de la cabeza.'
  },
  recto_controlado: {
    id: 'recto_controlado',
    name: 'Recto controlado',
    tagline: 'Subida vertical lineal, suave y sin sacudidas para ráfagas estables',
    bestFor: 'Competitivo, Battle Royale, rifles AR / AWM y control del temblor en peleas largas.',
    steps: [
      'Alinea la mira a la altura superior del pecho mientras mantienes cobertura o movimiento lateral limpio.',
      'Realiza un trazo vertical completamente recto y constante sin girar la muñeca ni acelerar de golpe.',
      'Si el enemigo se mueve en diagonal, acompaña ligeramente el ángulo sin romper la línea de subida.'
    ],
    speedNote: 'Ritmo uniforme y progresivo; prioriza consistencia sobre fuerza brusca.'
  },
  tiron_corto: {
    id: 'tiron_corto',
    name: 'Tirón corto y suave',
    tagline: 'Impulso breve y preciso para corta-media distancia sin pasarse de la cabeza',
    bestFor: 'DECLA, SMG (MP40 / UMP), pantallas de alta sensibilidad o cuando la mira se pasa de la cabeza.',
    steps: [
      'Ubica el botón de disparo con buen margen superior y apoya la yema del pulgar sin tensar la mano.',
      'Haz un tirón ascendente corto (1 a 1.5 cm en pantalla) y detén el pulgar en cuanto la mira cruce el cuello.',
      'Para ráfagas de SMG, suelta y vuelve a presionar tras 5–6 balas para reiniciar la dispersión.'
    ],
    speedNote: 'Trazo corto y controlado; menos recorrido evita que los disparos pasen por encima.'
  }
};

function selectTechnique(mode, weaponStyle, aimIssue) {
  if (aimIssue === 'tiembla') {
    return TECHNIQUE_LIBRARY.recto_controlado;
  }
  if (aimIssue === 'pasa') {
    return mode === 'competitivo' || mode === 'br'
      ? TECHNIQUE_LIBRARY.recto_controlado
      : TECHNIQUE_LIBRARY.tiron_corto;
  }
  if (mode === 'pvp') {
    if (weaponStyle === 'smg') return TECHNIQUE_LIBRARY.tiron_corto;
    if (weaponStyle === 'ar_awm') return TECHNIQUE_LIBRARY.recto_controlado;
    return TECHNIQUE_LIBRARY.arrastre_j;
  }
  if (mode === 'competitivo') {
    return TECHNIQUE_LIBRARY.recto_controlado;
  }
  if (mode === 'br') {
    return weaponStyle === 'escopeta'
      ? TECHNIQUE_LIBRARY.arrastre_j
      : TECHNIQUE_LIBRARY.recto_controlado;
  }
  // decla
  if (weaponStyle === 'escopeta' || aimIssue === 'pecho') {
    return TECHNIQUE_LIBRARY.arrastre_j;
  }
  return TECHNIQUE_LIBRARY.tiron_corto;
}

function buildInGameSettings(mode, weaponStyle, ram, tier) {
  const isLowSpec = ram <= 4 || tier === 'entrada';
  const isSniperFocus = weaponStyle === 'ar_awm' && (mode === 'br' || mode === 'competitivo');
  const graphics = isLowSpec ? 'Suave' : (tier === 'alta' ? 'Estándar o Suave' : 'Suave');

  return [
    {
      label: 'Precisión de apuntar',
      value: isSniperFocus ? 'Por defecto (o Precisión en mira solo si juegas rol franco puro)' : 'Por defecto',
      reason: 'Aprovecha la asistencia inicial limpia al enganchar al rival antes de ejecutar el arrastre manual.'
    },
    {
      label: 'Cambio rápido de arma',
      value: 'Encendido',
      reason: mode === 'pvp' || mode === 'decla'
        ? 'Esencial para cancelar animaciones tras disparar escopeta/Desert o rotar rápido a pared gloo.'
        : 'Agiliza el cambio entre AR, SMG/escopeta o AWM sin soltar el control de la cámara.'
    },
    {
      label: 'Gráficos y FPS',
      value: `${graphics} + FPS Altos`,
      reason: 'Prioriza fotogramas estables y baja latencia táctil sobre sombras o reflejos decorativos.'
    },
    {
      label: 'Botón izquierdo de tirar',
      value: mode === 'br' || mode === 'competitivo' ? 'Siempre (ideal para paredes rápidas y precisión)' : 'Solo mira o Siempre según tu HUD',
      reason: 'Permite poner paredes agachado o disparar con la mano izquierda si juegas a 3 o 4 dedos.'
    }
  ];
}

function buildTrainingRoutine(mode, weaponStyle, techniqueName) {
  const primaryWeapons = {
    balanceado: 'M1887/MP40 + M4A1/Scar',
    escopeta: 'M1887 / M1014 + Desert Eagle',
    smg: 'MP40 / UMP + pistola secundaria',
    ar_awm: 'SCAR / Woodpecker + AWM'
  }[weaponStyle] || 'tu combinación principal';

  const modeDrill = {
    pvp: '1v1 imaginario con salto corto, tiro único y cambio rápido de arma.',
    competitivo: 'ráfagas controladas de 4–6 balas tras cobertura sin perder la línea vertical.',
    br: 'cambios rápidos entre Mira 2x/4x a media-larga distancia y giros de 360° con Vista libre.',
    decla: 'entradas rápidas de corta a media distancia combinando deslizamiento lateral y ráfaga limpia.'
  }[mode];

  return {
    totalMinutes: 5,
    title: `Rutina de 5 minutos en Modo Entrenamiento (${GAME_MODES[mode].shortName})`,
    steps: [
      {
        time: 'Min 0:00 – 1:00',
        focus: 'Calentamiento de pulgar y recorrido',
        detail: `Equipa ${primaryWeapons}. Practica 15 arrastres lentos con "${techniqueName}" en el muñeco estático a corta distancia para memorizar el tamaño del botón.`
      },
      {
        time: 'Min 1:00 – 2:30',
        focus: 'Control de altura (pecho vs. cabeza)',
        detail: 'Dispara tandas de 5 intentos a media distancia. Si se queda en el pecho usa "+5"; si se pasa de la cabeza usa "-5" aquí en Mi Sensi.'
      },
      {
        time: 'Min 2:30 – 4:00',
        focus: 'Movimiento lateral y blancos móviles',
        detail: `Activa los bots en movimiento y entrena ${modeDrill}`
      },
      {
        time: 'Min 4:00 – 5:00',
        focus: 'Prueba real en Zona de Combate',
        detail: 'Entra 1 minuto a la Zona de Combate del Entrenamiento para validar la sensibilidad bajo presión real antes de pasar a clasificatoria o sala.'
      }
    ]
  };
}

function buildFireButtonPosition(mode, hudFingers, aimIssue) {
  const lowerMargin = aimIssue === 'pecho' ? '15–18%' : (aimIssue === 'pasa' ? '20–23%' : '17–20%');
  if (hudFingers === 4) {
    return {
      text: `Zona inferior derecha despejada (a ${lowerMargin} del borde inferior), dejando libre toda la mitad superior derecha para el índice y el arrastre limpio.`,
      rightPct: 16,
      bottomPct: aimIssue === 'pecho' ? 17 : 20
    };
  }
  if (hudFingers === 3) {
    return {
      text: `Cuadrante inferior derecho (a ${lowerMargin} del borde inferior) para que tu pulgar derecho tenga recorrido vertical amplio mientras tu índice izquierdo controla salto o pared.`,
      rightPct: 15,
      bottomPct: aimIssue === 'pecho' ? 16 : 19
    };
  }
  return {
    text: `Parte inferior derecha a ${lowerMargin} del borde inferior y separado de saltar/agacharse para evitar toques accidentales al levantar mira con 2 dedos.`,
    rightPct: 14,
    bottomPct: aimIssue === 'pecho' ? 16 : 19
  };
}

function buildDpiRecommendation({ mode, os, ppi, aimIssue }) {
  if (os === 'iphone') {
    return {
      supported: false,
      optional: false,
      suggestedDpi: null,
      maxAllowed: null,
      note: 'iPhone (iOS) no usa DPI de desarrollador ("Ancho más pequeño" es exclusivo de Android). En iOS la calibración correcta se hace 100% desde las 6 sensibilidades de Free Fire (0–200), el botón de disparo y tu técnica de arrastre.'
    };
  }

  const baseDpi = 411;
  const modeOffset = MODE_BASE_VECTORS[mode].dpiOffset;
  const issueDelta = ISSUE_DELTAS[aimIssue]?.dpiDelta || 0;
  let ppiAdjust = 0;
  if (ppi && ppi < 330) ppiAdjust = 20;
  else if (ppi && ppi >= 440) ppiAdjust = -15;

  const suggestedDpi = clamp(baseDpi + modeOffset + issueDelta + ppiAdjust, 410, ANDROID_DPI_MAX);

  return {
    supported: true,
    optional: true,
    suggestedDpi,
    typicalOriginal: baseDpi,
    maxAllowed: ANDROID_DPI_MAX,
    note: `Opcional: con la escala actual 0–200 de Free Fire ya puedes jugar sin tocar el DPI. Si quieres un extra suave de agilidad en ${GAME_MODES[mode].shortName}, usa un ajuste conservador de ${suggestedDpi} dp (nunca superamos ${ANDROID_DPI_MAX} dp para proteger la interfaz de Android).`,
    steps: [
      'Abre Ajustes → Acerca del teléfono y pulsa 7 veces en "Número de compilación" (o Versión de MIUI/HyperOS) para habilitar Opciones de desarrollador.',
      'Entra a Opciones de desarrollador y busca "Ancho más pequeño" (Smallest width).',
      'ANOTA en una nota tu valor original exacto (normalmente entre 360 y 411 dp) antes de cambiar nada.',
      `Cambia el número a ${suggestedDpi} dp, acepta y pruébalo 5 minutos en Modo Entrenamiento.`
    ],
    howToRevert: 'Vuelve a Opciones de desarrollador → "Ancho más pequeño", escribe el valor original que anotaste (ej. 392 o 411) y pulsa Aceptar. Los iconos y textos vuelven al tamaño de fábrica de inmediato.'
  };
}

function enforceRealisticProgression(sens, mode) {
  const out = {
    general: clamp(sens.general, 120, 196),
    miraRoja: clamp(sens.miraRoja, 110, 192),
    mira2x: clamp(sens.mira2x, 100, 182),
    mira4x: clamp(sens.mira4x, 88, 168),
    francotirador: clamp(sens.francotirador, 60, 145),
    vistaLibre: clamp(sens.vistaLibre, 95, 194)
  };

  // Keep realistic descending curve across scopes (never flat 200 across the board)
  if (out.miraRoja > out.general) {
    out.miraRoja = clamp(out.general - 4, 110, 192);
  }
  if (out.mira2x >= out.miraRoja) {
    out.mira2x = clamp(out.miraRoja - 8, 100, 182);
  }
  if (out.mira4x >= out.mira2x) {
    out.mira4x = clamp(out.mira2x - 10, 88, 168);
  }
  if (out.francotirador >= out.mira4x) {
    out.francotirador = clamp(out.mira4x - 16, 60, 145);
  }

  // Ensure BR keeps agile 360° Free Look
  if (mode === 'br' && out.vistaLibre < 165) {
    out.vistaLibre = 168;
  }

  // Final safety check: never all 200
  const values = Object.values(out);
  if (values.every((v) => v >= 198)) {
    out.miraRoja = Math.min(out.miraRoja, 184);
    out.mira2x = Math.min(out.mira2x, 164);
    out.mira4x = Math.min(out.mira4x, 142);
    out.francotirador = Math.min(out.francotirador, 104);
  }

  return out;
}

export function calibrateMode(input, resolvedSpecs = {}, modeOverride = null) {
  const mode = modeOverride || input.mode;
  const modeMeta = GAME_MODES[mode];
  const base = MODE_BASE_VECTORS[mode];
  const weaponDelta = WEAPON_DELTAS[input.weaponStyle] || WEAPON_DELTAS.balanceado;
  const issueDelta = ISSUE_DELTAS[input.aimIssue] || ISSUE_DELTAS.ninguno;

  const effectivePpi = input.ppi || resolvedSpecs.ppi || 400;
  const effectiveHz = resolvedSpecs.refreshRate || input.refreshRate || 60;
  const effectiveRam = input.ram || 6;
  const effectiveTier = resolvedSpecs.tier || (effectiveRam >= 8 ? 'media-alta' : (effectiveRam <= 4 ? 'entrada' : 'media'));

  // Hardware physics deltas
  let hwGeneral = 0;
  let hwScopes = 0;
  let hwBtn = 0;

  if (input.os === 'iphone') {
    hwGeneral -= 5;
    hwScopes -= 3;
  } else {
    hwGeneral += 2;
  }

  if (effectivePpi <= 320) {
    hwGeneral += 6;
    hwScopes += 4;
  } else if (effectivePpi >= 440) {
    hwGeneral -= 4;
    hwScopes -= 2;
  }

  if (effectiveHz >= 120) {
    hwGeneral -= 3;
    hwScopes -= 2;
  } else if (effectiveHz === 90) {
    hwGeneral -= 1;
  } else {
    hwGeneral += 3;
    hwScopes += 1;
  }

  if (effectiveRam <= 4) {
    hwScopes -= 3;
    hwBtn += 1;
  }

  if (input.hudFingers === 4) {
    hwGeneral += 3;
    hwBtn -= 1;
  } else if (input.hudFingers === 3) {
    hwGeneral += 2;
  } else {
    hwBtn += 1;
  }

  const rawSens = {
    general: base.general + weaponDelta.general + issueDelta.general + hwGeneral,
    miraRoja: base.miraRoja + weaponDelta.miraRoja + issueDelta.miraRoja + hwGeneral,
    mira2x: base.mira2x + weaponDelta.mira2x + issueDelta.mira2x + hwScopes,
    mira4x: base.mira4x + weaponDelta.mira4x + issueDelta.mira4x + hwScopes,
    francotirador: base.francotirador + weaponDelta.francotirador + issueDelta.francotirador + Math.round(hwScopes / 2),
    vistaLibre: base.vistaLibre + weaponDelta.vistaLibre + issueDelta.vistaLibre + (input.hudFingers === 4 ? 3 : 0)
  };

  const sensitivities = enforceRealisticProgression(rawSens, mode);

  const [minBtn, maxBtn] = modeMeta.fireButtonRange;
  const fireButtonSize = clamp(base.fireButton + weaponDelta.fireButton + issueDelta.fireButton + hwBtn, minBtn, maxBtn);
  const fireButtonPos = buildFireButtonPosition(mode, input.hudFingers, input.aimIssue);

  const technique = selectTechnique(mode, input.weaponStyle, input.aimIssue);
  const inGameSettings = buildInGameSettings(mode, input.weaponStyle, effectiveRam, effectiveTier);
  const trainingRoutine = buildTrainingRoutine(mode, input.weaponStyle, technique.name);
  const dpi = buildDpiRecommendation({
    mode,
    os: input.os,
    ppi: effectivePpi,
    aimIssue: input.aimIssue
  });

  const explanation = buildDeterministicExplanation({
    input,
    modeMeta,
    effectivePpi,
    effectiveHz,
    screenInches: resolvedSpecs.screenInches,
    fireButtonSize,
    techniqueName: technique.name
  });

  return {
    mode,
    modeName: modeMeta.name,
    modeSubtitle: modeMeta.subtitle,
    modeFocus: modeMeta.focus,
    sensitivities,
    fireButton: {
      sizePct: fireButtonSize,
      recommendedRange: modeMeta.fireButtonRange,
      position: fireButtonPos.text,
      hudPreview: {
        sizePct: fireButtonSize,
        rightPct: fireButtonPos.rightPct,
        bottomPct: fireButtonPos.bottomPct,
        fingers: input.hudFingers
      }
    },
    technique,
    inGameSettings,
    trainingRoutine,
    dpi,
    explanation,
    proTips: buildModeProTips(mode, input.weaponStyle, input.aimIssue)
  };
}

function buildDeterministicExplanation({ input, modeMeta, effectivePpi, effectiveHz, screenInches, fireButtonSize, techniqueName }) {
  const weaponLabel = WEAPON_STYLES[input.weaponStyle]?.name || input.weaponStyle;
  const issueLabel = AIM_ISSUES[input.aimIssue]?.name || input.aimIssue;
  const screenText = screenInches ? `pantalla de ${screenInches}"` : 'tu pantalla';
  const osLabel = input.os === 'iphone' ? 'iPhone (iOS)' : 'Android';

  const issueAction = {
    pecho: 'elevamos ligeramente General y Mira roja para despegar los disparos del pecho sin perder estabilidad',
    pasa: 'redujimos el exceso vertical en miras principales para evitar que las balas pasen por encima de la cabeza',
    tiembla: 'priorizamos estabilidad y freno controlado en todas las miras para eliminar la vibración al seguir objetivos',
    ninguno: 'equilibramos una curva progresiva realista en escala 0–200 para facilitar tu memoria muscular'
  }[input.aimIssue];

  return `Calibrado para ${input.model} (${osLabel}, ${screenText}, ${effectivePpi} PPI y ${effectiveHz} Hz) en ${modeMeta.name} con enfoque ${weaponLabel}. Como reportaste "${issueLabel.toLowerCase()}", ${issueAction}. El botón al ${fireButtonSize}% y la técnica "${techniqueName}" encajan con tu HUD de ${input.hudFingers} dedos.`;
}

function buildModeProTips(mode, weaponStyle, aimIssue) {
  const tips = [];
  if (mode === 'pvp') {
    tips.push('En salas 1v1/4v4 evita dejar presionado el disparo con escopeta: ejecuta un arrastre limpio y cambia de arma al instante.');
  } else if (mode === 'competitivo') {
    tips.push('En torneos y scrims la consistencia vale más que un pico aislado: mantén FPS Altos y prueba al menos 3 partidas antes de cambiar la base.');
  } else if (mode === 'br') {
    tips.push('Aprovecha la Vista libre alta al rotar en campo abierto para revisar espalda y flancos sin desalinear tu cámara de disparo.');
  } else {
    tips.push('En DECLA mantén la mira pre-apuntada a la altura del cuello al doblar esquinas para reducir la distancia de arrastre.');
  }

  if (aimIssue === 'pecho') {
    tips.push('Si aún sientes el tiro bajo en Modo Entrenamiento, usa el botón "+5" una vez y prueba 10 disparos antes de subir otra vez.');
  } else if (aimIssue === 'pasa') {
    tips.push('Si en tus primeras ráfagas las balas suben de más, pulsa "-5" y acorta el recorrido del pulgar.');
  } else if (aimIssue === 'tiembla') {
    tips.push('Mantén el teléfono fresco y sin brillo automático extremo; el calor hace que la respuesta táctil se vuelva irregular.');
  } else if (weaponStyle === 'escopeta') {
    tips.push('Con M1887 o Desert Eagle, coloca el punto blanco ligeramente abajo del objetivo antes de iniciar el Arrastre en J.');
  } else {
    tips.push('Recuerda que toda mejora real nace de repetir el mismo trazo 5 minutos diarios: no cambies la sensibilidad cada partida.');
  }
  return tips;
}

export function calibrateAllModes(input, resolvedSpecs = {}) {
  const byMode = {};
  for (const mode of VALID_MODES) {
    byMode[mode] = calibrateMode(input, resolvedSpecs, mode);
  }
  return byMode;
}

export function sanitizeAiPatch(baseModeResult, aiPatch, mode, os) {
  if (!aiPatch || typeof aiPatch !== 'object') {
    return baseModeResult;
  }

  const modeMeta = GAME_MODES[mode];
  const [minBtn, maxBtn] = modeMeta.fireButtonRange;
  const maxDrift = 10;

  const baseSens = baseModeResult.sensitivities;
  const aiSens = aiPatch.sensitivities && typeof aiPatch.sensitivities === 'object'
    ? aiPatch.sensitivities
    : {};

  const mergedSens = {};
  for (const key of ['general', 'miraRoja', 'mira2x', 'mira4x', 'francotirador', 'vistaLibre']) {
    const candidate = Number(aiSens[key]);
    if (Number.isFinite(candidate)) {
      mergedSens[key] = clamp(candidate, baseSens[key] - maxDrift, baseSens[key] + maxDrift);
    } else {
      mergedSens[key] = baseSens[key];
    }
  }

  const safeSens = enforceRealisticProgression(mergedSens, mode);

  let safeFireBtn = baseModeResult.fireButton.sizePct;
  const aiBtn = Number(aiPatch.fireButtonPct);
  if (Number.isFinite(aiBtn)) {
    safeFireBtn = clamp(aiBtn, minBtn, maxBtn);
  }

  const safeDpi = { ...baseModeResult.dpi };
  if (os === 'iphone') {
    safeDpi.supported = false;
    safeDpi.suggestedDpi = null;
  } else if (safeDpi.supported && Number.isFinite(Number(aiPatch.androidDpi))) {
    safeDpi.suggestedDpi = clamp(Number(aiPatch.androidDpi), ANDROID_DPI_MIN + 40, ANDROID_DPI_MAX);
  }

  const explanation = typeof aiPatch.explanation === 'string' && aiPatch.explanation.trim().length >= 30
    ? aiPatch.explanation.trim().slice(0, 520)
    : baseModeResult.explanation;

  const proTips = Array.isArray(aiPatch.proTips) && aiPatch.proTips.length > 0
    ? aiPatch.proTips
        .filter((t) => typeof t === 'string' && t.trim().length > 10)
        .slice(0, 3)
        .map((t) => t.trim().slice(0, 220))
    : baseModeResult.proTips;

  return {
    ...baseModeResult,
    sensitivities: safeSens,
    fireButton: {
      ...baseModeResult.fireButton,
      sizePct: safeFireBtn,
      hudPreview: {
        ...baseModeResult.fireButton.hudPreview,
        sizePct: safeFireBtn
      }
    },
    dpi: safeDpi,
    explanation,
    proTips: proTips.length > 0 ? proTips : baseModeResult.proTips
  };
}

export function applyLiveOffset(sensitivities, offset = 0) {
  const delta = Number.isFinite(Number(offset)) ? Math.round(Number(offset)) : 0;
  return {
    general: clamp(sensitivities.general + delta, SENSITIVITY_MIN, SENSITIVITY_MAX),
    miraRoja: clamp(sensitivities.miraRoja + delta, SENSITIVITY_MIN, SENSITIVITY_MAX),
    mira2x: clamp(sensitivities.mira2x + delta, SENSITIVITY_MIN, SENSITIVITY_MAX),
    mira4x: clamp(sensitivities.mira4x + delta, SENSITIVITY_MIN, SENSITIVITY_MAX),
    francotirador: clamp(sensitivities.francotirador + delta, SENSITIVITY_MIN, SENSITIVITY_MAX),
    vistaLibre: clamp(sensitivities.vistaLibre + Math.round(delta * 0.5), SENSITIVITY_MIN, SENSITIVITY_MAX)
  };
}
