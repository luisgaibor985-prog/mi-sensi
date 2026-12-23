import {
  VALID_MODES,
  VALID_WEAPONS,
  VALID_ISSUES,
  VALID_OS,
  VALID_REFRESH_RATES,
  VALID_HUD_FINGERS,
  VALID_TIERS
} from '../config/constants.js';

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeText(value, maxLen = 90) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function validateGenerateInput(body) {
  const errors = [];
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['El cuerpo de la solicitud es inválido.'] };
  }

  const mode = typeof body.mode === 'string' ? body.mode.trim().toLowerCase() : 'pvp';
  if (!VALID_MODES.includes(mode)) {
    errors.push(`Modo de juego inválido. Usa uno de: ${VALID_MODES.join(', ')}.`);
  }

  const weaponStyle = typeof body.weaponStyle === 'string' ? body.weaponStyle.trim().toLowerCase() : 'balanceado';
  if (!VALID_WEAPONS.includes(weaponStyle)) {
    errors.push(`Estilo de armas inválido. Usa uno de: ${VALID_WEAPONS.join(', ')}.`);
  }

  const model = sanitizeText(body.model, 80);
  if (!model || model.length < 2) {
    errors.push('Escribe el modelo de tu celular (mínimo 2 caracteres).');
  }

  const os = typeof body.os === 'string' ? body.os.trim().toLowerCase() : 'android';
  if (!VALID_OS.includes(os)) {
    errors.push('Sistema operativo inválido. Elige "android" o "iphone".');
  }

  const ramNum = Number(body.ram);
  if (!Number.isFinite(ramNum) || ramNum < 2 || ramNum > 16) {
    errors.push('La RAM debe estar entre 2 y 16 GB.');
  }

  const hzNum = Number(body.refreshRate);
  if (!VALID_REFRESH_RATES.includes(hzNum)) {
    errors.push(`Tasa de refresco inválida. Usa: ${VALID_REFRESH_RATES.join(', ')} Hz.`);
  }

  let ppi = null;
  if (body.ppi !== undefined && body.ppi !== null && body.ppi !== '') {
    const ppiNum = Number(body.ppi);
    if (!Number.isFinite(ppiNum) || ppiNum < 180 || ppiNum > 700) {
      errors.push('El PPI opcional debe estar entre 180 y 700.');
    } else {
      ppi = Math.round(ppiNum);
    }
  }

  const hudFingers = Number(body.hudFingers);
  if (!VALID_HUD_FINGERS.includes(hudFingers)) {
    errors.push('Dedos en el HUD debe ser 2, 3 o 4.');
  }

  const aimIssue = typeof body.aimIssue === 'string' ? body.aimIssue.trim().toLowerCase() : 'pecho';
  if (!VALID_ISSUES.includes(aimIssue)) {
    errors.push(`Problema al disparar inválido. Usa: ${VALID_ISSUES.join(', ')}.`);
  }

  let manualSpecs = null;
  if (body.manualSpecs && typeof body.manualSpecs === 'object') {
    const screenInches = Number(body.manualSpecs.screenInches);
    const manualPpi = body.manualSpecs.ppi !== undefined && body.manualSpecs.ppi !== '' && body.manualSpecs.ppi !== null
      ? Number(body.manualSpecs.ppi)
      : null;
    const tier = typeof body.manualSpecs.tier === 'string' ? body.manualSpecs.tier.trim().toLowerCase() : 'media';
    const manualHz = body.manualSpecs.refreshRate ? Number(body.manualSpecs.refreshRate) : hzNum;

    if (!Number.isFinite(screenInches) || screenInches < 4.5 || screenInches > 7.6) {
      errors.push('El tamaño de pantalla manual debe estar entre 4.5 y 7.6 pulgadas.');
    }
    if (manualPpi !== null && (!Number.isFinite(manualPpi) || manualPpi < 180 || manualPpi > 700)) {
      errors.push('El PPI manual debe estar entre 180 y 700.');
    }
    if (!VALID_TIERS.includes(tier)) {
      errors.push(`Gama del equipo inválida. Usa: ${VALID_TIERS.join(', ')}.`);
    }
    if (!VALID_REFRESH_RATES.includes(manualHz)) {
      errors.push('Tasa de refresco manual inválida.');
    }

    if (errors.length === 0) {
      manualSpecs = {
        screenInches: Number(screenInches.toFixed(2)),
        ppi: manualPpi ? Math.round(manualPpi) : null,
        tier,
        refreshRate: manualHz
      };
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      mode,
      weaponStyle,
      model,
      os,
      ram: Math.round(ramNum),
      refreshRate: hzNum,
      ppi,
      hudFingers,
      aimIssue,
      manualSpecs
    }
  };
}
