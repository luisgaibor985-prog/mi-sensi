import {
  MODES_META,
  WEAPON_OPTIONS,
  AIM_ISSUE_OPTIONS,
  POPULAR_MODEL_CHIPS,
  HONOR_MODEL_CHIPS,
  SENSITIVITY_FIELDS,
  PRO_MYTHS,
  FAIR_PLAY_RULES
} from './data.js';
import { getModeIconSvg, getTechniqueSvg, getHudPreviewSvg } from './svg.js';
import { loadProfiles, saveProfile, deleteProfile, getProfileCounts } from './storage.js';

const state = {
  activeTab: 'generador',
  form: {
    mode: 'pvp',
    weaponStyle: 'balanceado',
    model: '',
    os: 'android',
    ram: 8,
    refreshRate: 120,
    ppi: '',
    hudFingers: 2,
    aimIssue: 'pecho'
  },
  isLoading: false,
  currentResponse: null,
  activeResultMode: 'pvp',
  liveOffset: 0,
  settingsFilter: 'all',
  profileFilter: 'all',
  honorSeriesFilter: 'serie_x',
  deviceSettingsCatalog: null,
  lab: {
    os: 'android',
    brandKey: 'xiaomi',
    filter: 'all'
  }
};

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, Math.round(v)));
}

function computeAdjustedSensitivities(baseSens, offset) {
  const delta = Number(offset) || 0;
  return {
    general: clamp(baseSens.general + delta, 0, 200),
    miraRoja: clamp(baseSens.miraRoja + delta, 0, 200),
    mira2x: clamp(baseSens.mira2x + delta, 0, 200),
    mira4x: clamp(baseSens.mira4x + delta, 0, 200),
    francotirador: clamp(baseSens.francotirador + delta, 0, 200),
    vistaLibre: clamp(baseSens.vistaLibre + Math.round(delta * 0.5), 0, 200)
  };
}

function showToast(message, variant = 'teal') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${variant === 'amber' ? 'is-amber' : ''}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2900);
}

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

/* ==========================================
   NAVIGATION & TABS
========================================== */
function setActiveTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    const active = panel.id === `tab-${tabId}`;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    const isMatch = btn.dataset.tab === tabId;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-current', isMatch ? 'page' : 'false');
  });

  if (tabId === 'perfiles') {
    renderProfilesTab();
  } else if (tabId === 'guia') {
    renderProGuide();
  }
}

function updateProfileBadges() {
  const count = loadProfiles().length;
  const d = document.getElementById('desktopProfileCount');
  const m = document.getElementById('mobileProfileCount');
  if (d) d.textContent = String(count);
  if (m) m.textContent = String(count);
}

/* ==========================================
   FORM RENDERING & SYNC
========================================== */
function renderFormControls() {
  // 2x2 Modes
  const modeGrid = document.getElementById('modeGrid');
  modeGrid.innerHTML = MODES_META.map(
    (m) => `
      <button type="button" class="mode-card ${state.form.mode === m.id ? 'is-active' : ''}" data-mode="${m.id}" role="radio" aria-checked="${state.form.mode === m.id}">
        <div class="mode-card-top">
          <span class="mode-icon-box">${getModeIconSvg(m.id)}</span>
          <span class="mode-btn-range">Botón ${m.fireButtonRange}</span>
        </div>
        <span class="mode-card-title">${escapeHtml(m.name)}</span>
        <span class="mode-card-sub">${escapeHtml(m.subtitle)}</span>
      </button>
    `
  ).join('');

  // Weapons
  const weaponGrid = document.getElementById('weaponGrid');
  weaponGrid.innerHTML = WEAPON_OPTIONS.map(
    (w) => `
      <button type="button" class="choice-pill ${state.form.weaponStyle === w.id ? 'is-active' : ''}" data-weapon="${w.id}" role="radio" aria-checked="${state.form.weaponStyle === w.id}">
        <strong>${escapeHtml(w.name)}</strong>
        <span>${escapeHtml(w.subtitle)}</span>
      </button>
    `
  ).join('');

  // Popular model chips
  const chipsEl = document.getElementById('popularModelChips');
  chipsEl.innerHTML = POPULAR_MODEL_CHIPS.map(
    (chip) => `
      <button type="button" class="model-chip ${state.form.model.toLowerCase() === chip.model.toLowerCase() ? 'is-selected' : ''}" data-chip-model="${escapeHtml(chip.model)}">
        ${escapeHtml(chip.model)}
      </button>
    `
  ).join('');

  // Honor X7d+ model chips
  const honorTabs = document.querySelectorAll('#honorSeriesTabs [data-honor-series]');
  honorTabs.forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.honorSeries === state.honorSeriesFilter);
  });
  const honorChipsEl = document.getElementById('honorModelChips');
  const visibleHonor = state.honorSeriesFilter === 'all'
    ? HONOR_MODEL_CHIPS
    : HONOR_MODEL_CHIPS.filter((c) => c.series === state.honorSeriesFilter);
  honorChipsEl.innerHTML = visibleHonor.map(
    (chip) => `
      <button type="button" class="model-chip ${state.form.model.toLowerCase() === chip.model.toLowerCase() ? 'is-selected' : ''}" data-honor-model="${escapeHtml(chip.model)}">
        ${escapeHtml(chip.model)}
      </button>
    `
  ).join('');

  // Aim issues
  const issueGrid = document.getElementById('issueGrid');
  issueGrid.innerHTML = AIM_ISSUE_OPTIONS.map(
    (iss) => `
      <button type="button" class="choice-pill ${state.form.aimIssue === iss.id ? 'is-active' : ''}" data-issue="${iss.id}" role="radio" aria-checked="${state.form.aimIssue === iss.id}">
        <strong>${escapeHtml(iss.name)}</strong>
        <span>${escapeHtml(iss.hint)}</span>
      </button>
    `
  ).join('');

  syncFormInputs();
}

function syncFormInputs() {
  const modelInput = document.getElementById('modelInput');
  const clearBtn = document.getElementById('clearModelBtn');
  const ramSlider = document.getElementById('ramSlider');
  const ramReadout = document.getElementById('ramReadout');
  const ppiInput = document.getElementById('ppiInput');

  if (modelInput.value !== state.form.model) {
    modelInput.value = state.form.model;
  }
  clearBtn.hidden = !state.form.model;

  ramSlider.value = String(state.form.ram);
  ramReadout.textContent = `${state.form.ram} GB`;
  ppiInput.value = state.form.ppi === '' || state.form.ppi === null ? '' : String(state.form.ppi);

  document.querySelectorAll('#osToggle .seg-btn').forEach((btn) => {
    const active = btn.dataset.os === state.form.os;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });

  document.querySelectorAll('#hzToggle .seg-btn').forEach((btn) => {
    const active = Number(btn.dataset.hz) === Number(state.form.refreshRate);
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });

  document.querySelectorAll('#fingersToggle .seg-btn').forEach((btn) => {
    const active = Number(btn.dataset.fingers) === Number(state.form.hudFingers);
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-checked', String(active));
  });
}

function setFormError(message) {
  const box = document.getElementById('formErrorBox');
  if (!message) {
    box.hidden = true;
    box.textContent = '';
    return;
  }
  box.textContent = message;
  box.hidden = false;
}

function setLoadingUi(loading, customTitle = null) {
  state.isLoading = loading;
  const btn = document.getElementById('generateBtn');
  const label = btn.querySelector('.btn-label');
  const spinner = btn.querySelector('.btn-spinner');

  btn.disabled = loading;
  spinner.hidden = !loading;
  label.textContent = loading ? 'Calibrando con búsqueda web...' : 'Generar sensibilidad 0–200';

  if (loading) {
    document.getElementById('emptyResultsState').hidden = true;
    document.getElementById('unknownPhoneState').hidden = true;
    document.getElementById('resultsDashboard').hidden = true;
    document.getElementById('loadingResultsState').hidden = false;
    if (customTitle) {
      document.getElementById('loadingTitle').textContent = customTitle;
    } else {
      document.getElementById('loadingTitle').textContent = `Verificando "${state.form.model}" en la web...`;
    }
  } else {
    document.getElementById('loadingResultsState').hidden = true;
  }
}

/* ==========================================
   API GENERATION & UNKNOWN MODEL HANDLING
========================================== */
async function submitCalibration(manualSpecs = null) {
  setFormError('');
  const trimmedModel = state.form.model.trim();
  if (trimmedModel.length < 2) {
    setFormError('Escribe el modelo de tu celular o toca uno de los chips populares para continuar.');
    document.getElementById('modelInput').focus();
    return;
  }

  const payload = {
    mode: state.form.mode,
    weaponStyle: state.form.weaponStyle,
    model: trimmedModel,
    os: state.form.os,
    ram: Number(state.form.ram),
    refreshRate: Number(state.form.refreshRate),
    ppi: state.form.ppi !== '' && state.form.ppi !== null ? Number(state.form.ppi) : null,
    hudFingers: Number(state.form.hudFingers),
    aimIssue: state.form.aimIssue
  };

  if (manualSpecs) {
    payload.manualSpecs = manualSpecs;
  }

  setLoadingUi(
    true,
    manualSpecs
      ? `Recalculando "${trimmedModel}" con tus datos reales...`
      : `Verificando "${trimmedModel}" y referencias 0–200...`
  );

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!res.ok) {
      setLoadingUi(false);
      document.getElementById('emptyResultsState').hidden = Boolean(state.currentResponse);
      setFormError((data.details && data.details[0]) || data.error || 'No se pudo completar la calibración.');
      return;
    }

    setLoadingUi(false);

    if (!data.deviceFound && data.needsManualSpecs) {
      state.currentResponse = null;
      renderUnknownPhoneForm(data);
      scrollToResultsOnMobile();
      return;
    }

    state.currentResponse = data;
    state.activeResultMode = data.activeMode || state.form.mode;
    state.liveOffset = 0;
    state.settingsFilter = 'all';

    renderResultsDashboard();
    scrollToResultsOnMobile();
  } catch (err) {
    setLoadingUi(false);
    document.getElementById('emptyResultsState').hidden = Boolean(state.currentResponse);
    setFormError('No se pudo conectar con el servidor local de Mi Sensi. Verifica que esté encendido.');
  }
}

function scrollToResultsOnMobile() {
  if (window.innerWidth < 980) {
    document.getElementById('resultsRegion')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderUnknownPhoneForm(data) {
  const container = document.getElementById('unknownPhoneState');
  document.getElementById('emptyResultsState').hidden = true;
  document.getElementById('resultsDashboard').hidden = true;
  container.hidden = false;

  const defaultHz = data.suggestedDefaults?.refreshRate || state.form.refreshRate;
  const defaultPpi = data.suggestedDefaults?.ppi || '';

  container.innerHTML = `
    <div class="unknown-banner">
      <div class="unknown-icon" aria-hidden="true">!</div>
      <div>
        <span class="eyebrow">Verificación honesta · Cero datos inventados</span>
        <h2>No encontramos "${escapeHtml(data.modelQueried)}" en la web</h2>
        <p style="margin-top:6px;color:var(--text-secondary);font-size:0.9rem;">
          ${escapeHtml(data.message)}
        </p>
      </div>
    </div>

    <form id="manualSpecsForm" class="manual-specs-form">
      <div class="manual-specs-grid">
        <div>
          <label for="manualScreenInput" class="field-label">Tamaño de pantalla (pulgadas)</label>
          <input type="number" id="manualScreenInput" class="text-input" step="0.01" min="4.5" max="7.6" placeholder="Ej. 6.67 o 6.5" value="6.6" required />
        </div>

        <div>
          <label for="manualPpiInput" class="field-label">Densidad PPI <span class="optional-tag">(o elige tipo de pantalla)</span></label>
          <input type="number" id="manualPpiInput" class="text-input" min="180" max="700" placeholder="Ej. 395" value="${escapeHtml(defaultPpi)}" />
          <div class="ppi-preset-row">
            <button type="button" class="mini-chip" data-preset-ppi="270">HD+ (~270)</button>
            <button type="button" class="mini-chip" data-preset-ppi="395">FHD+ (~395)</button>
            <button type="button" class="mini-chip" data-preset-ppi="446">1.5K / Retina (~446)</button>
          </div>
        </div>

        <div>
          <label for="manualTierSelect" class="field-label">Gama del celular</label>
          <select id="manualTierSelect" class="text-input">
            <option value="entrada">Entrada / Básica (ej. 2–4 GB RAM)</option>
            <option value="media" selected>Media (equilibrado)</option>
            <option value="media-alta">Media-Alta (pantalla AMOLED 120 Hz)</option>
            <option value="alta">Alta / Flagship</option>
          </select>
        </div>

        <div>
          <label for="manualHzSelect" class="field-label">Tasa de refresco real</label>
          <select id="manualHzSelect" class="text-input">
            <option value="60" ${defaultHz === 60 ? 'selected' : ''}>60 Hz</option>
            <option value="90" ${defaultHz === 90 ? 'selected' : ''}>90 Hz</option>
            <option value="120" ${defaultHz === 120 ? 'selected' : ''}>120 Hz</option>
            <option value="144" ${defaultHz === 144 ? 'selected' : ''}>144 Hz</option>
          </select>
        </div>
      </div>

      <div id="manualSpecsError" class="inline-alert is-error" hidden></div>

      <button type="submit" class="btn-primary">
        Recalcular con mis datos reales
      </button>
    </form>
  `;

  container.querySelectorAll('[data-preset-ppi]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('manualPpiInput').value = btn.dataset.presetPpi;
    });
  });

  document.getElementById('manualSpecsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const screenVal = Number(document.getElementById('manualScreenInput').value);
    const ppiRaw = document.getElementById('manualPpiInput').value.trim();
    const ppiVal = ppiRaw ? Number(ppiRaw) : null;
    const tierVal = document.getElementById('manualTierSelect').value;
    const hzVal = Number(document.getElementById('manualHzSelect').value);
    const errBox = document.getElementById('manualSpecsError');

    if (!Number.isFinite(screenVal) || screenVal < 4.5 || screenVal > 7.6) {
      errBox.textContent = 'Ingresa un tamaño de pantalla válido entre 4.5 y 7.6 pulgadas.';
      errBox.hidden = false;
      return;
    }
    if (ppiVal !== null && (!Number.isFinite(ppiVal) || ppiVal < 180 || ppiVal > 700)) {
      errBox.textContent = 'El PPI debe estar entre 180 y 700 (o déjalo vacío).';
      errBox.hidden = false;
      return;
    }

    errBox.hidden = true;
    state.form.refreshRate = hzVal;
    if (ppiVal) state.form.ppi = String(ppiVal);
    syncFormInputs();

    submitCalibration({
      screenInches: screenVal,
      ppi: ppiVal,
      tier: tierVal,
      refreshRate: hzVal
    });
  });
}

/* ==========================================
   RESULTS DASHBOARD RENDERING
========================================== */
function getActiveModeData() {
  if (!state.currentResponse) return null;
  return state.currentResponse.modes[state.activeResultMode] || state.currentResponse.modes.pvp;
}

function renderResultsDashboard() {
  const data = state.currentResponse;
  if (!data) return;

  const container = document.getElementById('resultsDashboard');
  document.getElementById('emptyResultsState').hidden = true;
  document.getElementById('unknownPhoneState').hidden = true;
  container.hidden = false;

  const modeData = getActiveModeData();
  const adjustedSens = computeAdjustedSensitivities(modeData.sensitivities, state.liveOffset);
  const specs = data.deviceSpecs;
  const elapsedSec = ((data.meta?.elapsedMs || 0) / 1000).toFixed(1);

  const defaultProfileName = `${specs.model} · ${modeData.modeName}`;

  const specChips = [
    `<span class="spec-chip is-verified">${escapeHtml(specs.specsOrigin)}</span>`,
    `<span class="spec-chip">${specs.os === 'iphone' ? 'iPhone (iOS)' : 'Android'}</span>`,
    specs.screenInches ? `<span class="spec-chip">${escapeHtml(specs.screenInches)}"</span>` : '',
    specs.ppi ? `<span class="spec-chip">${escapeHtml(specs.ppi)} PPI</span>` : '',
    `<span class="spec-chip">${escapeHtml(specs.refreshRate)} Hz</span>`,
    specs.panelType ? `<span class="spec-chip">${escapeHtml(specs.panelType)}</span>` : '',
    `<span class="spec-chip is-engine">${escapeHtml(data.meta?.engine || 'Calibrado')} · ${elapsedSec} s</span>`
  ]
    .filter(Boolean)
    .join('');

  const quickModeHtml = MODES_META.map(
    (m) => `
      <button type="button" class="quick-mode-btn ${state.activeResultMode === m.id ? 'is-active' : ''}" data-result-mode="${m.id}">
        <span>${escapeHtml(m.shortName)}</span>
      </button>
    `
  ).join('');

  const sensRowsHtml = SENSITIVITY_FIELDS.map((field) => {
    const baseVal = modeData.sensitivities[field.key];
    const currentVal = adjustedSens[field.key];
    const diff = currentVal - baseVal;
    const pct = Math.round((currentVal / 200) * 100);
    const deltaBadge = diff !== 0
      ? `<span class="sens-delta ${diff > 0 ? 'is-pos' : 'is-neg'}">${diff > 0 ? `+${diff}` : diff}</span>`
      : '';
    return `
      <div class="sens-row" data-sens-key="${field.key}">
        <div class="sens-row-head">
          <div>
            <span class="sens-name">${escapeHtml(field.label)}</span>
          </div>
          <div class="sens-val-group">
            ${deltaBadge}
            <span class="sens-num">${currentVal}</span>
            <span class="sens-max">/200</span>
          </div>
        </div>
        <div class="sens-bar-track" role="progressbar" aria-valuenow="${currentVal}" aria-valuemin="0" aria-valuemax="200" aria-label="${escapeHtml(field.label)}">
          <div class="sens-bar-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const offsetLabel = state.liveOffset === 0
    ? 'Base calibrada (0)'
    : `Ajuste en vivo: ${state.liveOffset > 0 ? `+${state.liveOffset}` : state.liveOffset}`;

  // Device settings filtered
  const deviceSettings = data.deviceSettings;
  const filteredSettings = deviceSettings.items.filter((item) => {
    if (state.settingsFilter === 'real') return item.filterGroup === 'real';
    if (state.settingsFilter === 'mito') return item.filterGroup === 'mito';
    return true;
  });

  // DPI block (Android only vs iPhone explanation)
  const dpiHtml = renderDpiCard(modeData.dpi);

  // Sources list
  const sourcesHtml = renderSourcesSection(data.sources);

  container.innerHTML = `
    <!-- HERO + MODE SWITCHER + 6 SENSITIVITIES + LIVE CALIBRATOR -->
    <article class="tactical-card result-hero-card">
      <div class="hero-top">
        <div>
          <span class="eyebrow">Sensibilidad calibrada · Escala 0–200</span>
          <h2 class="device-title">${escapeHtml(specs.model)} — ${escapeHtml(modeData.modeName)}</h2>
          <div class="spec-chips">${specChips}</div>
        </div>
      </div>

      <div class="quick-mode-bar" role="tablist" aria-label="Cambiar modo de juego al instante">
        ${quickModeHtml}
      </div>

      <div class="sens-header-row">
        <div>
          <h3 style="font-size:1.05rem;">Las 6 sensibilidades (${escapeHtml(modeData.modeSubtitle)})</h3>
          <p style="font-size:0.8rem;color:var(--text-secondary);margin-top:2px;">${escapeHtml(modeData.modeFocus)}</p>
        </div>
        <span class="live-offset-pill ${state.liveOffset !== 0 ? 'is-modified' : ''}">${escapeHtml(offsetLabel)}</span>
      </div>

      <div class="sens-list">
        ${sensRowsHtml}
      </div>

      <!-- LIVE +5 / -5 CALIBRATOR -->
      <div class="live-calibrator">
        <div class="live-calibrator-title">
          <strong>Calibración rápida en vivo (de 5 en 5, rango 0–200)</strong>
          <span>Pruébala en Entrenamiento y afina al instante</span>
        </div>
        <div class="live-btn-grid">
          <button type="button" class="live-btn is-up" id="liveChestBtn">
            <strong>Me quedo en el pecho</strong>
            <span>Subir miras (+5)</span>
          </button>
          <button type="button" class="live-btn is-down" id="liveOvershootBtn">
            <strong>Me paso</strong>
            <span>Bajar miras (-5)</span>
          </button>
        </div>
        <div class="live-reset-row">
          <button type="button" class="btn-ghost" id="liveResetBtn" ${state.liveOffset === 0 ? 'disabled' : ''}>
            Volver a la base
          </button>
        </div>
      </div>

      <!-- COPY + SAVE PROFILE -->
      <div class="result-actions-row">
        <button type="button" class="btn-teal" id="copyFullBtn">
          Copiar resultados completos
        </button>
        <div class="save-profile-inline">
          <input type="text" id="profileNameInput" class="text-input" value="${escapeHtml(defaultProfileName)}" aria-label="Nombre del perfil" placeholder="Nombre del perfil..." />
          <button type="button" class="btn-secondary" id="saveProfileBtn">Guardar perfil</button>
        </div>
      </div>
    </article>

    <!-- FIRE BUTTON + HUD PREVIEW & DPI CARD -->
    <div class="detail-grid-2">
      <article class="tactical-card">
        <span class="eyebrow">Botón de disparo y HUD</span>
        <div class="fire-btn-metric">
          <div>
            <h3>Tamaño recomendado</h3>
            <span style="font-size:0.8rem;color:var(--text-secondary);">Calibrado para ${escapeHtml(modeData.modeName)}</span>
          </div>
          <span class="big-metric">${modeData.fireButton.sizePct}%</span>
        </div>
        <div style="margin-bottom:8px;">
          <span class="range-badge">Rango ideal ${escapeHtml(modeData.modeName)}: ${modeData.fireButton.recommendedRange[0]}–${modeData.fireButton.recommendedRange[1]}%</span>
        </div>
        <p style="font-size:0.85rem;color:var(--text-secondary);">${escapeHtml(modeData.fireButton.position)}</p>
        <div class="hud-preview-box">
          ${getHudPreviewSvg({
            ...modeData.fireButton.hudPreview,
            modeName: modeData.modeName
          })}
        </div>
      </article>

      ${dpiHtml}
    </div>

    <!-- CARD: TÉCNICA DE PRECISIÓN PARA TU MODO -->
    <article class="tactical-card">
      <span class="eyebrow">Técnica de precisión para tu modo</span>
      <div class="card-header" style="margin-bottom:6px;">
        <div>
          <h3 style="font-size:1.25rem;">${escapeHtml(modeData.technique.name)}</h3>
          <p style="font-size:0.85rem;color:var(--text-secondary);margin-top:3px;">${escapeHtml(modeData.technique.tagline)}</p>
        </div>
        <span class="range-badge">${escapeHtml(modeData.modeShort || modeData.modeName)}</span>
      </div>

      <div class="technique-layout">
        <div class="technique-svg-wrap">
          ${getTechniqueSvg(modeData.technique.id)}
          <span style="font-size:0.75rem;color:var(--text-muted);margin-top:8px;text-align:center;">
            ${escapeHtml(modeData.technique.speedNote)}
          </span>
        </div>
        <div>
          <strong style="font-size:0.88rem;color:var(--amber-bright);">Cómo ejecutar el movimiento del pulgar</strong>
          <ol class="step-list">
            ${modeData.technique.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ol>

          <div style="margin-top:14px;">
            <strong style="font-size:0.88rem;color:var(--teal-bright);">Ajustes clave dentro de Free Fire</strong>
            <div class="ingame-grid">
              ${modeData.inGameSettings
                .map(
                  (set) => `
                <div class="ingame-item">
                  <div class="ingame-item-head">
                    <span class="ingame-item-label">${escapeHtml(set.label)}</span>
                    <span class="ingame-item-val">${escapeHtml(set.value)}</span>
                  </div>
                  <p>${escapeHtml(set.reason)}</p>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="routine-box">
        <strong style="font-size:0.95rem;">${escapeHtml(modeData.trainingRoutine.title)}</strong>
        <div class="routine-list">
          ${modeData.trainingRoutine.steps
            .map(
              (st) => `
            <div class="routine-step">
              <span class="routine-time">${escapeHtml(st.time)}</span>
              <div>
                <strong>${escapeHtml(st.focus)}</strong>
                <p>${escapeHtml(st.detail)}</p>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </article>

    <!-- CARD: AJUSTES DEL CELULAR (REAL VS YOUTUBE Y TIKTOK) -->
    <article class="tactical-card" id="deviceSettingsCard">
      <div class="card-header" style="margin-bottom:6px;">
        <div>
          <span class="eyebrow">Personalizado para ${escapeHtml(deviceSettings.brandLabel)}</span>
          <h3 style="font-size:1.22rem;">Ajustes del celular (análisis real vs. YouTube y TikTok)</h3>
          <p style="font-size:0.85rem;color:var(--text-secondary);margin-top:4px;">${escapeHtml(deviceSettings.summary)}</p>
        </div>
      </div>

      <div class="filter-pills" role="tablist" aria-label="Filtrar ajustes del celular">
        <button type="button" class="filter-pill ${state.settingsFilter === 'all' ? 'is-active' : ''}" data-settings-filter="all">Todos (${deviceSettings.items.length})</button>
        <button type="button" class="filter-pill ${state.settingsFilter === 'real' ? 'is-active' : ''}" data-settings-filter="real">Impacto real (${deviceSettings.items.filter((i) => i.filterGroup === 'real').length})</button>
        <button type="button" class="filter-pill ${state.settingsFilter === 'mito' ? 'is-active' : ''}" data-settings-filter="mito">Mitos virales (${deviceSettings.items.filter((i) => i.filterGroup === 'mito').length})</button>
      </div>

      <div class="settings-cards-list">
        ${filteredSettings.map(renderDeviceSettingCard).join('')}
      </div>
    </article>

    <!-- CARD: EXPLICACIÓN CORTA + FUENTES WEB -->
    <article class="tactical-card">
      <span class="eyebrow">Por qué funciona esta base y fuentes consultadas</span>
      <h3 style="font-size:1.15rem;">Resumen técnico de tu calibración</h3>
      <p class="explanation-text">${escapeHtml(modeData.explanation)}</p>
      ${
        modeData.proTips && modeData.proTips.length > 0
          ? `<ul class="pro-tips-list">${modeData.proTips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>`
          : ''
      }

      <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border-subtle);">
        <strong style="font-size:0.9rem;">Fuentes web consultadas (${data.sources.length})</strong>
        ${sourcesHtml}
      </div>

      <p style="margin-top:14px;font-size:0.78rem;color:var(--text-muted);">
        ${escapeHtml(data.fairPlay?.notice || '')}
      </p>
    </article>
  `;

  bindResultsEvents();
}

function renderDpiCard(dpi) {
  if (!dpi.supported) {
    return `
      <article class="tactical-card" data-dpi-card="ios-hidden">
        <span class="eyebrow">iPhone · iOS nativo</span>
        <h3 style="font-size:1.18rem;">Sin DPI de desarrollador en iPhone</h3>
        <div class="revert-callout" style="margin-top:12px;">
          <strong>iOS no utiliza DPI ("Ancho más pequeño"):</strong>
          <p style="margin-top:5px;color:var(--text-secondary);">${escapeHtml(dpi.note)}</p>
        </div>
        <p style="margin-top:12px;font-size:0.83rem;color:var(--text-secondary);">
          Ignora tutoriales virales que prometen "DPI oculto en iPhone": concéntrate en tu sensibilidad 0–200, Haptic Touch en Rápido y desactivar Modo de bajo consumo.
        </p>
      </article>
    `;
  }

  return `
    <article class="tactical-card" data-dpi-card="android">
      <div class="card-header" style="margin-bottom:6px;">
        <div>
          <span class="eyebrow">Solo Android · Opcional en escala 0–200</span>
          <h3 style="font-size:1.18rem;">DPI conservador sugerido</h3>
        </div>
        <span class="range-badge">Máx. ${dpi.maxAllowed} dp</span>
      </div>

      <div class="dpi-value-banner">
        <div>
          <span style="font-size:0.78rem;color:var(--text-muted);display:block;">Ancho más pequeño sugerido</span>
          <span class="dpi-number">${dpi.suggestedDpi} dp</span>
        </div>
        <span style="font-size:0.78rem;color:var(--text-secondary);text-align:right;">
          Cambio pequeño y seguro<br/>(Original típico: ~${dpi.typicalOriginal} dp)
        </span>
      </div>

      <p style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(dpi.note)}</p>

      <ol class="step-list">
        ${dpi.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ol>

      <div class="revert-callout">
        <strong>Cómo volver al DPI original:</strong> ${escapeHtml(dpi.howToRevert)}
      </div>
    </article>
  `;
}

function renderDeviceSettingCard(item) {
  const badgeClass =
    item.impactTag === 'Mito viral'
      ? 'is-myth'
      : item.impactTag === 'Fluidez'
      ? 'is-fluency'
      : 'is-real';

  return `
    <div class="setting-item-card ${item.filterGroup === 'mito' ? 'is-myth' : 'is-real'}">
      <div class="setting-top">
        <span class="setting-title">${escapeHtml(item.title)}</span>
        <span class="impact-badge ${badgeClass}">${escapeHtml(item.impactTag)}</span>
      </div>
      <div class="setting-rec">Recomendación: ${escapeHtml(item.recommendedValue)}</div>
      <p class="setting-analysis">${escapeHtml(item.analysis)}</p>
      <div class="setting-meta-box">
        <div class="setting-meta-row">
          <strong>Ruta en Ajustes:</strong> <span>${escapeHtml(item.settingsPath)}</span>
        </div>
        <div class="setting-meta-row">
          <strong>Cómo volver:</strong> <span>${escapeHtml(item.howToRevert)}</span>
        </div>
      </div>
    </div>
  `;
}

function renderSourcesSection(sources = []) {
  if (!sources || sources.length === 0) {
    return `<p style="margin-top:8px;font-size:0.83rem;color:var(--text-secondary);">Se utilizaron los datos reales confirmados manualmente para tu equipo sin inventar enlaces externos.</p>`;
  }

  return `
    <div class="sources-list">
      ${sources
        .map(
          (src) => `
        <a class="source-link-card" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">
          <div class="source-top">
            <span class="source-title">${escapeHtml(src.title)}</span>
            <span class="source-cat">${src.category === 'especificaciones' ? 'Especificaciones' : 'Free Fire 0–200'}</span>
          </div>
          <div class="source-domain">${escapeHtml(src.domain || src.url)}</div>
          ${src.snippet ? `<p class="source-snippet">${escapeHtml(src.snippet)}</p>` : ''}
        </a>
      `
        )
        .join('')}
    </div>
  `;
}

function bindResultsEvents() {
  // Instant mode switcher (also keeps sidebar mode card in sync)
  document.querySelectorAll('[data-result-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.resultMode;
      if (nextMode === state.activeResultMode) return;
      state.activeResultMode = nextMode;
      state.form.mode = nextMode;
      state.liveOffset = 0;
      renderFormControls();
      renderResultsDashboard();
      const meta = MODES_META.find((m) => m.id === nextMode);
      showToast(`Modo cambiado al instante a ${meta ? meta.name : nextMode}`, 'amber');
    });
  });

  // Live +5 / -5 / reset
  document.getElementById('liveChestBtn')?.addEventListener('click', () => {
    state.liveOffset += 5;
    renderResultsDashboard();
  });

  document.getElementById('liveOvershootBtn')?.addEventListener('click', () => {
    state.liveOffset -= 5;
    renderResultsDashboard();
  });

  document.getElementById('liveResetBtn')?.addEventListener('click', () => {
    state.liveOffset = 0;
    renderResultsDashboard();
    showToast('Sensibilidades restauradas a la base original');
  });

  // Device settings filters
  document.querySelectorAll('[data-settings-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settingsFilter = btn.dataset.settingsFilter;
      renderResultsDashboard();
    });
  });

  // Copy full results
  document.getElementById('copyFullBtn')?.addEventListener('click', async () => {
    const text = buildCopyTextFromCurrent();
    await copyToClipboard(text);
    showToast('¡Resultados completos copiados al portapapeles!');
  });

  // Save profile
  document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
    const data = state.currentResponse;
    const modeData = getActiveModeData();
    const adjustedSens = computeAdjustedSensitivities(modeData.sensitivities, state.liveOffset);
    const nameInput = document.getElementById('profileNameInput');
    const customName = (nameInput?.value || '').trim() || `${data.deviceSpecs.model} · ${modeData.modeName}`;

    saveProfile({
      name: customName,
      mode: modeData.mode,
      modeName: modeData.modeName,
      model: data.deviceSpecs.model,
      os: data.deviceSpecs.os,
      liveOffset: state.liveOffset,
      effectiveSensitivities: adjustedSens,
      fireButtonPct: modeData.fireButton.sizePct,
      dpi: modeData.dpi,
      input: { ...data.input, mode: modeData.mode },
      fullResponse: data
    });

    updateProfileBadges();
    showToast(`Perfil "${customName}" guardado en este dispositivo`);
  });
}

function buildCopyTextFromCurrent(overrideProfile = null) {
  const specs = overrideProfile ? overrideProfile.fullResponse.deviceSpecs : state.currentResponse.deviceSpecs;
  const modeData = overrideProfile
    ? overrideProfile.fullResponse.modes[overrideProfile.mode]
    : getActiveModeData();
  const sens = overrideProfile
    ? overrideProfile.effectiveSensitivities
    : computeAdjustedSensitivities(modeData.sensitivities, state.liveOffset);
  const offset = overrideProfile ? overrideProfile.liveOffset : state.liveOffset;

  const lines = [
    `=== MI SENSI · FREE FIRE (ESCALA 0–200) ===`,
    `Celular: ${specs.model} (${specs.os === 'iphone' ? 'iPhone / iOS' : 'Android'})`,
    `Modo: ${modeData.modeName} (${modeData.modeSubtitle})`,
    `Specs: ${specs.screenInches ? `${specs.screenInches}" · ` : ''}${specs.ppi ? `${specs.ppi} PPI · ` : ''}${specs.refreshRate} Hz`,
    ``,
    `SENSIBILIDADES (0–200)${offset !== 0 ? ` [Ajuste en vivo: ${offset > 0 ? `+${offset}` : offset}]` : ''}:`,
    `• General: ${sens.general}`,
    `• Mira roja: ${sens.miraRoja}`,
    `• Mira 2x: ${sens.mira2x}`,
    `• Mira 4x: ${sens.mira4x}`,
    `• Francotirador: ${sens.francotirador}`,
    `• Vista libre: ${sens.vistaLibre}`,
    ``,
    `BOTÓN DE DISPARO: ${modeData.fireButton.sizePct}% (rango ${modeData.fireButton.recommendedRange[0]}–${modeData.fireButton.recommendedRange[1]}%)`,
    `TÉCNICA: ${modeData.technique.name} — ${modeData.technique.tagline}`,
    modeData.dpi.supported
      ? `DPI ANDROID (opcional): ${modeData.dpi.suggestedDpi} dp (máx. seguro 560 dp)`
      : `DPI: No aplica en iPhone (iOS no usa DPI de desarrollador)`,
    ``,
    `AJUSTES CLAVE FREE FIRE:`,
    ...modeData.inGameSettings.map((s) => `• ${s.label}: ${s.value}`),
    ``,
    `100% ajustes manuales y juego limpio · Generado con Mi Sensi`
  ];

  return lines.join('\n');
}

async function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // fall through
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
}

/* ==========================================
   TAB 2: PERFILES GUARDADOS
========================================== */
function renderProfilesTab() {
  const profiles = loadProfiles();
  const counts = getProfileCounts(profiles);
  const filtersEl = document.getElementById('profileModeFilters');
  const gridEl = document.getElementById('profilesGrid');

  const filterDefs = [
    { id: 'all', label: `Todos (${counts.all})` },
    { id: 'pvp', label: `PvP / Salas (${counts.pvp})` },
    { id: 'competitivo', label: `Competitivo (${counts.competitivo})` },
    { id: 'br', label: `BR (${counts.br})` },
    { id: 'decla', label: `DECLA (${counts.decla})` }
  ];

  filtersEl.innerHTML = filterDefs
    .map(
      (f) => `
      <button type="button" class="filter-pill ${state.profileFilter === f.id ? 'is-active' : ''}" data-profile-filter="${f.id}">
        ${escapeHtml(f.label)}
      </button>
    `
    )
    .join('');

  filtersEl.querySelectorAll('[data-profile-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.profileFilter = btn.dataset.profileFilter;
      renderProfilesTab();
    });
  });

  const visible = state.profileFilter === 'all'
    ? profiles
    : profiles.filter((p) => p.mode === state.profileFilter);

  if (visible.length === 0) {
    gridEl.innerHTML = `
      <div class="tactical-card empty-state-card" style="grid-column: 1 / -1;">
        <h3>${profiles.length === 0 ? 'Aún no tienes perfiles guardados' : 'Sin perfiles en este modo'}</h3>
        <p class="empty-desc" style="margin-top:8px;margin-bottom:16px;">
          ${
            profiles.length === 0
              ? 'Genera una sensibilidad en el Generador y pulsa "Guardar perfil" para tener tus ajustes de PvP, Competitivo, BR y DECLA siempre a mano.'
              : 'Prueba seleccionar otro filtro o guarda un nuevo perfil para este modo.'
          }
        </p>
        <button type="button" class="btn-primary" id="goToGeneratorBtn" style="max-width:280px;">
          Ir al Generador
        </button>
      </div>
    `;
    document.getElementById('goToGeneratorBtn')?.addEventListener('click', () => setActiveTab('generador'));
    return;
  }

  gridEl.innerHTML = visible
    .map((p) => {
      const s = p.effectiveSensitivities;
      return `
        <article class="tactical-card profile-card" data-profile-id="${escapeHtml(p.id)}">
          <div class="profile-card-head">
            <div>
              <h3 class="profile-card-title">${escapeHtml(p.name)}</h3>
              <p class="profile-meta">${escapeHtml(p.model)} · ${p.os === 'iphone' ? 'iPhone' : 'Android'} · ${escapeHtml(formatDate(p.savedAt))}</p>
            </div>
            <span class="range-badge">${escapeHtml(p.modeName)}</span>
          </div>

          <div class="profile-sens-mini">
            <div class="mini-stat"><span>General</span><strong>${s.general}</strong></div>
            <div class="mini-stat"><span>Mira roja</span><strong>${s.miraRoja}</strong></div>
            <div class="mini-stat"><span>Mira 2x</span><strong>${s.mira2x}</strong></div>
            <div class="mini-stat"><span>Mira 4x</span><strong>${s.mira4x}</strong></div>
            <div class="mini-stat"><span>Franco</span><strong>${s.francotirador}</strong></div>
            <div class="mini-stat"><span>V. libre</span><strong>${s.vistaLibre}</strong></div>
          </div>

          <div class="spec-chips" style="margin-top:0;">
            <span class="spec-chip">Botón ${p.fireButtonPct}%</span>
            ${p.dpi && p.dpi.supported ? `<span class="spec-chip">DPI ${p.dpi.suggestedDpi} dp</span>` : '<span class="spec-chip">Sin DPI (iOS)</span>'}
            ${p.liveOffset ? `<span class="spec-chip is-engine">Ajuste ${p.liveOffset > 0 ? `+${p.liveOffset}` : p.liveOffset}</span>` : ''}
          </div>

          <div class="profile-actions">
            <button type="button" class="btn-teal" data-load-profile="${escapeHtml(p.id)}">Cargar</button>
            <button type="button" class="btn-secondary" data-copy-profile="${escapeHtml(p.id)}">Copiar</button>
            <button type="button" class="btn-danger" data-delete-profile="${escapeHtml(p.id)}">Eliminar</button>
          </div>
        </article>
      `;
    })
    .join('');

  gridEl.querySelectorAll('[data-load-profile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = profiles.find((p) => p.id === btn.dataset.loadProfile);
      if (!target) return;
      state.form = {
        ...state.form,
        ...target.input,
        ppi: target.input.ppi ?? ''
      };
      state.currentResponse = target.fullResponse;
      state.activeResultMode = target.mode;
      state.liveOffset = target.liveOffset || 0;
      renderFormControls();
      renderResultsDashboard();
      setActiveTab('generador');
      showToast(`Perfil "${target.name}" cargado`);
    });
  });

  gridEl.querySelectorAll('[data-copy-profile]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = profiles.find((p) => p.id === btn.dataset.copyProfile);
      if (!target) return;
      await copyToClipboard(buildCopyTextFromCurrent(target));
      showToast('Perfil copiado al portapapeles');
    });
  });

  gridEl.querySelectorAll('[data-delete-profile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteProfile(btn.dataset.deleteProfile);
      updateProfileBadges();
      renderProfilesTab();
      showToast('Perfil eliminado', 'amber');
    });
  });
}

/* ==========================================
   TAB 3: GUÍA PRO
========================================== */
function renderProGuide() {
  const container = document.getElementById('proGuideContainer');
  const catalog = state.deviceSettingsCatalog;

  const currentBrandPack = catalog
    ? catalog[state.lab.os === 'iphone' ? 'iphone' : state.lab.brandKey]
    : null;

  const labItems = currentBrandPack
    ? currentBrandPack.items.filter((item) => {
        if (state.lab.filter === 'real') return item.filterGroup === 'real';
        if (state.lab.filter === 'mito') return item.filterGroup === 'mito';
        return true;
      })
    : [];

  container.innerHTML = `
    <!-- 1. COMPARATIVA DE LOS 4 MODOS -->
    <section class="tactical-card">
      <span class="eyebrow">Guía Pro · Escala actual 0–200</span>
      <h2 style="font-size:1.5rem;">Comparativa real de los 4 modos de juego</h2>
      <p style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px;">
        Usar la misma sensibilidad para una sala 1v1 que para un torneo o Battle Royale limita tu consistencia. Así cambia cada perfil:
      </p>

      <div class="mode-compare-grid">
        ${MODES_META.map(
          (m) => `
          <div class="compare-card">
            <div class="compare-card-head">
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="mode-icon-box">${getModeIconSvg(m.id)}</span>
                <div>
                  <h3 style="font-size:1.04rem;">${escapeHtml(m.name)}</h3>
                  <span style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(m.subtitle)}</span>
                </div>
              </div>
              <span class="range-badge">${escapeHtml(m.fireButtonRange)}</span>
            </div>
            <div class="compare-stat-list">
              <div><strong>Perfil 0–200:</strong> ${escapeHtml(m.sensProfile)}</div>
              <div><strong>Distancia:</strong> ${escapeHtml(m.distanceFocus)}</div>
              <div><strong>Técnica clave:</strong> ${escapeHtml(m.techniqueHint)}</div>
              <div><strong>Vista libre:</strong> ${escapeHtml(m.vistaLibreRole)}</div>
            </div>
          </div>
        `
        ).join('')}
      </div>
    </section>

    <!-- 2. LABORATORIO INTERACTIVO ANDROID / IPHONE -->
    <section class="tactical-card" id="interactiveSettingsLab">
      <span class="eyebrow">Laboratorio interactivo del celular</span>
      <h2 style="font-size:1.4rem;">Ajustes Android / iPhone: Impacto real vs. Mitos virales</h2>
      <p style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px;">
        Selecciona tu sistema operativo y marca para revisar rutas exactas en Ajustes y cómo volver al estado de fábrica en segundos.
      </p>

      <div class="lab-controls">
        <div class="segmented-2" role="tablist" aria-label="Sistema operativo en laboratorio">
          <button type="button" class="seg-btn ${state.lab.os === 'android' ? 'is-active' : ''}" data-lab-os="android">Android</button>
          <button type="button" class="seg-btn ${state.lab.os === 'iphone' ? 'is-active' : ''}" data-lab-os="iphone">iPhone (iOS)</button>
        </div>

        ${
          state.lab.os === 'android'
            ? `<div class="filter-pills" style="margin:0;">
                <button type="button" class="filter-pill ${state.lab.brandKey === 'xiaomi' ? 'is-active' : ''}" data-lab-brand="xiaomi">Xiaomi / Redmi / POCO</button>
                <button type="button" class="filter-pill ${state.lab.brandKey === 'samsung' ? 'is-active' : ''}" data-lab-brand="samsung">Samsung</button>
                <button type="button" class="filter-pill ${state.lab.brandKey === 'honor' ? 'is-active' : ''}" data-lab-brand="honor">Honor (MagicOS)</button>
                <button type="button" class="filter-pill ${state.lab.brandKey === 'motorola' ? 'is-active' : ''}" data-lab-brand="motorola">Motorola</button>
                <button type="button" class="filter-pill ${state.lab.brandKey === 'android_general' ? 'is-active' : ''}" data-lab-brand="android_general">Android general</button>
              </div>`
            : `<div class="revert-callout" style="margin-top:0;"><strong>iPhone (iOS):</strong> Recuerda que iOS no tiene DPI de desarrollador ("Ancho más pequeño").</div>`
        }

        <div class="filter-pills" style="margin:0;">
          <button type="button" class="filter-pill ${state.lab.filter === 'all' ? 'is-active' : ''}" data-lab-filter="all">Todos</button>
          <button type="button" class="filter-pill ${state.lab.filter === 'real' ? 'is-active' : ''}" data-lab-filter="real">Impacto real</button>
          <button type="button" class="filter-pill ${state.lab.filter === 'mito' ? 'is-active' : ''}" data-lab-filter="mito">Mitos virales</button>
        </div>
      </div>

      ${
        currentBrandPack
          ? `<p style="font-size:0.86rem;color:var(--amber-bright);margin-bottom:12px;">${escapeHtml(currentBrandPack.summary)}</p>
             <div class="settings-cards-list">${labItems.map(renderDeviceSettingCard).join('')}</div>`
          : `<p style="color:var(--text-secondary);">Cargando catálogo de ajustes...</p>`
      }
    </section>

    <!-- 3. MITOS DESMENTIDOS -->
    <section class="tactical-card">
      <span class="eyebrow">Realidad técnica</span>
      <h2 style="font-size:1.4rem;">Mitos desmentidos de Free Fire</h2>
      <div class="myths-grid">
        ${PRO_MYTHS.map(
          (item) => `
          <div class="myth-card">
            <span class="myth-tag">Mito viral</span>
            <h4>${escapeHtml(item.myth)}</h4>
            <p><strong style="color:var(--teal-bright);">Realidad:</strong> ${escapeHtml(item.reality)}</p>
          </div>
        `
        ).join('')}
      </div>
    </section>

    <!-- 4. REGLAS DE JUEGO LIMPIO -->
    <section class="tactical-card">
      <span class="eyebrow">Compromiso Mi Sensi</span>
      <h2 style="font-size:1.4rem;">Reglas de juego limpio</h2>
      <div class="fairplay-grid">
        ${FAIR_PLAY_RULES.map(
          (rule) => `
          <div class="fairplay-rule">
            <strong>${escapeHtml(rule.title)}</strong>
            <p>${escapeHtml(rule.text)}</p>
          </div>
        `
        ).join('')}
      </div>
    </section>
  `;

  container.querySelectorAll('[data-lab-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lab.os = btn.dataset.labOs;
      renderProGuide();
    });
  });

  container.querySelectorAll('[data-lab-brand]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lab.brandKey = btn.dataset.labBrand;
      renderProGuide();
    });
  });

  container.querySelectorAll('[data-lab-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lab.filter = btn.dataset.labFilter;
      renderProGuide();
    });
  });
}

/* ==========================================
   INITIALIZATION & GLOBAL EVENT LISTENERS
========================================== */
function bindStaticEvents() {
  // Navigation tabs (desktop + mobile)
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  });

  document.getElementById('brandHomeLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    setActiveTab('generador');
  });

  // Delegated form clicks
  document.getElementById('modeGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-mode]');
    if (!card) return;
    state.form.mode = card.dataset.mode;
    renderFormControls();
  });

  document.getElementById('weaponGrid').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-weapon]');
    if (!pill) return;
    state.form.weaponStyle = pill.dataset.weapon;
    renderFormControls();
  });

  document.getElementById('issueGrid').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-issue]');
    if (!pill) return;
    state.form.aimIssue = pill.dataset.issue;
    renderFormControls();
  });

  document.getElementById('popularModelChips').addEventListener('click', (e) => {
    const chipBtn = e.target.closest('[data-chip-model]');
    if (!chipBtn) return;
    const preset = POPULAR_MODEL_CHIPS.find((c) => c.model === chipBtn.dataset.chipModel);
    if (!preset) return;
    state.form.model = preset.model;
    state.form.os = preset.os;
    state.form.ram = preset.ram;
    state.form.refreshRate = preset.refreshRate;
    state.form.ppi = String(preset.ppi);
    setFormError('');
    renderFormControls();
  });

  document.getElementById('honorSeriesTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-honor-series]');
    if (!tab) return;
    state.honorSeriesFilter = tab.dataset.honorSeries;
    renderFormControls();
  });

  document.getElementById('honorModelChips').addEventListener('click', (e) => {
    const chipBtn = e.target.closest('[data-honor-model]');
    if (!chipBtn) return;
    const preset = HONOR_MODEL_CHIPS.find((c) => c.model === chipBtn.dataset.honorModel);
    if (!preset) return;
    state.form.model = preset.model;
    state.form.os = preset.os;
    state.form.ram = preset.ram;
    state.form.refreshRate = preset.refreshRate;
    state.form.ppi = String(preset.ppi);
    setFormError('');
    renderFormControls();
  });

  const modelInput = document.getElementById('modelInput');
  modelInput.addEventListener('input', () => {
    state.form.model = modelInput.value;
    document.getElementById('clearModelBtn').hidden = !state.form.model;
    // Sync quick-fill chip highlight with current input text (popular + Honor)
    const lowerVal = state.form.model.trim().toLowerCase();
    document.querySelectorAll('#popularModelChips .model-chip').forEach((chip) => {
      chip.classList.toggle('is-selected', chip.dataset.chipModel.toLowerCase() === lowerVal);
    });
    document.querySelectorAll('#honorModelChips .model-chip').forEach((chip) => {
      chip.classList.toggle('is-selected', chip.dataset.honorModel.toLowerCase() === lowerVal);
    });
    // Smart OS hint if user types iPhone or Honor
    if (/\biphone\b/i.test(state.form.model) && state.form.os !== 'iphone') {
      state.form.os = 'iphone';
      syncFormInputs();
    } else if (/\bhonor\b/i.test(state.form.model) && state.form.os !== 'android') {
      state.form.os = 'android';
      syncFormInputs();
    }
  });

  document.getElementById('clearModelBtn').addEventListener('click', () => {
    state.form.model = '';
    state.form.ppi = '';
    renderFormControls();
    modelInput.focus();
  });

  document.getElementById('osToggle').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-os]');
    if (!btn) return;
    state.form.os = btn.dataset.os;
    syncFormInputs();
  });

  document.getElementById('hzToggle').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-hz]');
    if (!btn) return;
    state.form.refreshRate = Number(btn.dataset.hz);
    syncFormInputs();
  });

  document.getElementById('fingersToggle').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fingers]');
    if (!btn) return;
    state.form.hudFingers = Number(btn.dataset.fingers);
    syncFormInputs();
  });

  document.getElementById('ramSlider').addEventListener('input', (e) => {
    state.form.ram = Number(e.target.value);
    document.getElementById('ramReadout').textContent = `${state.form.ram} GB`;
  });

  document.getElementById('ppiInput').addEventListener('input', (e) => {
    state.form.ppi = e.target.value.trim();
  });

  document.getElementById('sensiForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.isLoading) return;
    submitCalibration(null);
  });
}

async function hydrateBackendMetadata() {
  try {
    const [healthRes, catalogRes] = await Promise.all([
      fetch('/api/health'),
      fetch('/api/catalog')
    ]);
    if (healthRes.ok) {
      const health = await healthRes.json();
      const statusText = document.getElementById('engineStatusText');
      if (statusText) {
        statusText.textContent = health.geminiConfigured ? 'Gemini + Web' : 'Web + Motor 0–200';
      }
    }
    if (catalogRes.ok) {
      const catalog = await catalogRes.json();
      state.deviceSettingsCatalog = catalog.deviceSettingsCatalog || null;
      if (state.activeTab === 'guia') {
        renderProGuide();
      }
    }
  } catch {
    const statusText = document.getElementById('engineStatusText');
    if (statusText) statusText.textContent = 'Sin conexión local';
  }
}

function init() {
  renderFormControls();
  bindStaticEvents();
  updateProfileBadges();
  hydrateBackendMetadata();
}

init();
