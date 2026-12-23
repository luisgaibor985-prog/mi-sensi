export function getModeIconSvg(modeId) {
  switch (modeId) {
    case 'pvp':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
        <path d="M13 19l6-6" />
        <path d="M16 16l4 4" />
        <path d="M19 21l2-2" />
        <path d="M9.5 17.5L21 6V3h-3L6.5 14.5" />
        <path d="M11 19l-6-6" />
        <path d="M8 16l-4 4" />
      </svg>`;
    case 'competitivo':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>`;
    case 'br':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
        <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" fill="currentColor" stroke="none" />
      </svg>`;
    case 'decla':
    default:
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>`;
  }
}

export function getTechniqueSvg(techniqueId) {
  if (techniqueId === 'arrastre_j') {
    return `<svg viewBox="0 0 240 210" fill="none" role="img" aria-label="Diagrama de movimiento del pulgar: Arrastre en J">
      <defs>
        <linearGradient id="jTrail" x1="120" y1="165" x2="155" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="55%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#FF7A18" />
        </linearGradient>
        <marker id="arrowAmberJ" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#FF7A18" />
        </marker>
      </defs>
      <rect x="6" y="6" width="228" height="198" rx="14" fill="#10161F" stroke="#273344" stroke-width="1.5" />
      <line x1="22" y1="48" x2="218" y2="48" stroke="#1E2937" stroke-dasharray="4 4" />
      <text x="26" y="38" fill="#2DD4BF" font-size="10" font-weight="700" font-family="Inter, sans-serif">NIVEL CABEZA (FRENO)</text>
      <circle cx="152" cy="48" r="13" fill="rgba(245,158,11,0.14)" stroke="#F59E0B" stroke-width="2" />
      <circle cx="152" cy="48" r="3" fill="#F59E0B" />

      <!-- Fire button start -->
      <circle cx="105" cy="148" r="22" fill="rgba(20,184,166,0.12)" stroke="#14B8A6" stroke-width="2" />
      <circle cx="105" cy="148" r="5" fill="#14B8A6" />
      <text x="24" y="188" fill="#A8B5C6" font-size="10" font-family="Inter, sans-serif">1. Micro-curva abajo-afuera</text>
      <text x="148" y="128" fill="#FBBF24" font-size="10" font-weight="700" font-family="Inter, sans-serif">2. Subida</text>
      <text x="148" y="140" fill="#FBBF24" font-size="10" font-weight="700" font-family="Inter, sans-serif">en "J"</text>

      <!-- Curved J path -->
      <path d="M 105 148 C 108 176, 148 178, 152 142 L 152 62" stroke="url(#jTrail)" stroke-width="4.5" stroke-linecap="round" marker-end="url(#arrowAmberJ)" />
    </svg>`;
  }

  if (techniqueId === 'tiron_corto') {
    return `<svg viewBox="0 0 240 210" fill="none" role="img" aria-label="Diagrama de movimiento del pulgar: Tirón corto y suave">
      <defs>
        <linearGradient id="shortTrail" x1="120" y1="154" x2="120" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#14B8A6" />
          <stop offset="100%" stop-color="#F59E0B" />
        </linearGradient>
        <marker id="arrowShort" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
        </marker>
      </defs>
      <rect x="6" y="6" width="228" height="198" rx="14" fill="#10161F" stroke="#273344" stroke-width="1.5" />
      <line x1="28" y1="74" x2="212" y2="74" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="5 4" />
      <text x="30" y="64" fill="#FBBF24" font-size="10" font-weight="700" font-family="Inter, sans-serif">LÍMITE DE FRENO (NO PASARSE)</text>

      <circle cx="120" cy="74" r="12" fill="rgba(245,158,11,0.14)" stroke="#F59E0B" stroke-width="2" />
      <circle cx="120" cy="74" r="3" fill="#F59E0B" />

      <circle cx="120" cy="152" r="22" fill="rgba(20,184,166,0.12)" stroke="#14B8A6" stroke-width="2" />
      <circle cx="120" cy="152" r="5" fill="#14B8A6" />

      <path d="M 120 150 L 120 90" stroke="url(#shortTrail)" stroke-width="4.5" stroke-linecap="round" marker-end="url(#arrowShort)" />

      <!-- Distance bracket -->
      <path d="M 164 150 H 172 V 86 H 164" stroke="#2DD4BF" stroke-width="1.5" />
      <text x="177" y="118" fill="#2DD4BF" font-size="10" font-weight="700" font-family="Inter, sans-serif">1–1.5 cm</text>
      <text x="177" y="131" fill="#A8B5C6" font-size="9.5" font-family="Inter, sans-serif">breve</text>

      <text x="48" y="191" fill="#A8B5C6" font-size="10" font-family="Inter, sans-serif">Impulso corto y suelta suave</text>
    </svg>`;
  }

  // Default: recto_controlado
  return `<svg viewBox="0 0 240 210" fill="none" role="img" aria-label="Diagrama de movimiento del pulgar: Recto controlado">
    <defs>
      <linearGradient id="straightTrail" x1="120" y1="158" x2="120" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#14B8A6" />
        <stop offset="100%" stop-color="#F59E0B" />
      </linearGradient>
      <marker id="arrowStraight" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
      </marker>
    </defs>
    <rect x="6" y="6" width="228" height="198" rx="14" fill="#10161F" stroke="#273344" stroke-width="1.5" />
    <!-- Stability rails -->
    <line x1="94" y1="42" x2="94" y2="168" stroke="#1F2D3D" stroke-width="1.5" stroke-dasharray="4 4" />
    <line x1="146" y1="42" x2="146" y2="168" stroke="#1F2D3D" stroke-width="1.5" stroke-dasharray="4 4" />

    <circle cx="120" cy="46" r="13" fill="rgba(245,158,11,0.14)" stroke="#F59E0B" stroke-width="2" />
    <circle cx="120" cy="46" r="3" fill="#F59E0B" />
    <text x="142" y="42" fill="#FBBF24" font-size="9.5" font-weight="700" font-family="Inter, sans-serif">CABEZA</text>

    <circle cx="120" cy="154" r="22" fill="rgba(20,184,166,0.12)" stroke="#14B8A6" stroke-width="2" />
    <circle cx="120" cy="154" r="5" fill="#14B8A6" />

    <path d="M 120 152 L 120 62" stroke="url(#straightTrail)" stroke-width="4.5" stroke-linecap="round" marker-end="url(#arrowStraight)" />

    <text x="20" y="102" fill="#2DD4BF" font-size="9.5" font-weight="700" font-family="Inter, sans-serif">SIN TEMBLOR</text>
    <text x="20" y="115" fill="#A8B5C6" font-size="9" font-family="Inter, sans-serif">Ritmo lineal</text>
    <text x="48" y="191" fill="#A8B5C6" font-size="10" font-family="Inter, sans-serif">Subida vertical firme y continua</text>
  </svg>`;
}

export function getHudPreviewSvg({ sizePct = 47, rightPct = 15, bottomPct = 18, fingers = 2, modeName = 'Free Fire' }) {
  // Phone landscape screen coordinates: 340 x 176
  const screenX = 12;
  const screenY = 10;
  const screenW = 316;
  const screenH = 156;

  // Map fire button percentage (40..60) to visible radius (17..25)
  const radius = Math.max(16, Math.min(26, 8 + sizePct * 0.31));
  const btnX = screenX + screenW - (rightPct / 100) * screenW - radius * 0.6;
  const btnY = screenY + screenH - (bottomPct / 100) * screenH - radius * 0.6;

  const clawLeft = fingers >= 3
    ? `<circle cx="52" cy="40" r="11" fill="rgba(20,184,166,0.18)" stroke="#14B8A6" stroke-width="1.5" />
       <text x="52" y="43" text-anchor="middle" fill="#2DD4BF" font-size="7.5" font-weight="700" font-family="Inter, sans-serif">3°</text>`
    : '';

  const clawRight = fingers >= 4
    ? `<circle cx="286" cy="38" r="11" fill="rgba(245,158,11,0.18)" stroke="#F59E0B" stroke-width="1.5" />
       <text x="286" y="41" text-anchor="middle" fill="#FBBF24" font-size="7.5" font-weight="700" font-family="Inter, sans-serif">4°</text>`
    : '';

  return `<svg viewBox="0 0 340 176" fill="none" role="img" aria-label="Vista previa visual del HUD con botón de disparo al ${sizePct}%">
    <!-- Phone body -->
    <rect x="2" y="2" width="336" height="172" rx="18" fill="#151C26" stroke="#364558" stroke-width="2" />
    <!-- Inner screen -->
    <rect x="${screenX}" y="${screenY}" width="${screenW}" height="${screenH}" rx="12" fill="#0B1016" stroke="#243040" stroke-width="1.2" />

    <!-- Subtle tactical horizon & reticle -->
    <line x1="12" y1="88" x2="328" y2="88" stroke="#182230" stroke-dasharray="4 4" />
    <circle cx="170" cy="76" r="11" stroke="#364558" stroke-width="1.2" />
    <circle cx="170" cy="76" r="2" fill="#F59E0B" />
    <text x="170" y="26" text-anchor="middle" fill="#7B8A9E" font-size="8.5" font-weight="700" font-family="Inter, sans-serif">HUD ${fingers} DEDOS · ${modeName.toUpperCase()}</text>

    <!-- Left joystick & gloo -->
    <circle cx="58" cy="126" r="21" fill="rgba(255,255,255,0.03)" stroke="#364558" stroke-width="1.5" />
    <circle cx="58" cy="126" r="8" fill="#273344" stroke="#7B8A9E" stroke-width="1.2" />
    <rect x="92" y="132" width="22" height="18" rx="5" fill="rgba(20,184,166,0.12)" stroke="#14B8A6" stroke-width="1.2" />
    <text x="103" y="144" text-anchor="middle" fill="#2DD4BF" font-size="7" font-weight="700" font-family="Inter, sans-serif">GLOO</text>

    <!-- Claw finger badges -->
    ${clawLeft}
    ${clawRight}

    <!-- Secondary right buttons (jump / crouch / scope) -->
    <circle cx="304" cy="78" r="10" fill="rgba(255,255,255,0.04)" stroke="#364558" stroke-width="1.2" />
    <text x="304" y="81" text-anchor="middle" fill="#A8B5C6" font-size="6.8" font-family="Inter, sans-serif">MIRA</text>
    <circle cx="218" cy="144" r="10" fill="rgba(255,255,255,0.04)" stroke="#364558" stroke-width="1.2" />
    <text x="218" y="147" text-anchor="middle" fill="#A8B5C6" font-size="6.5" font-family="Inter, sans-serif">AGAC</text>
    <circle cx="306" cy="112" r="10" fill="rgba(255,255,255,0.04)" stroke="#364558" stroke-width="1.2" />
    <text x="306" y="115" text-anchor="middle" fill="#A8B5C6" font-size="6.5" font-family="Inter, sans-serif">SALT</text>

    <!-- Drag runway above fire button -->
    <line x1="${btnX}" y1="${btnY - radius - 3}" x2="${btnX}" y2="38" stroke="#14B8A6" stroke-width="2" stroke-dasharray="4 3" />
    <polygon points="${btnX},31 ${btnX - 5},41 ${btnX + 5},41" fill="#14B8A6" />
    <text x="${btnX - 8}" y="58" text-anchor="end" fill="#2DD4BF" font-size="8" font-weight="700" font-family="Inter, sans-serif">Recorrido</text>
    <text x="${btnX - 8}" y="68" text-anchor="end" fill="#2DD4BF" font-size="8" font-weight="700" font-family="Inter, sans-serif">libre</text>

    <!-- Fire button scaled to recommended % -->
    <circle cx="${btnX}" cy="${btnY}" r="${radius + 4}" fill="rgba(245,158,11,0.12)" stroke="rgba(245,158,11,0.35)" stroke-width="1.2" />
    <circle cx="${btnX}" cy="${btnY}" r="${radius}" fill="rgba(245,158,11,0.24)" stroke="#F59E0B" stroke-width="2.4" />
    <text x="${btnX}" y="${btnY + 3.5}" text-anchor="middle" fill="#FBBF24" font-size="10.5" font-weight="700" font-family="Chakra Petch, sans-serif">${sizePct}%</text>
  </svg>`;
}
