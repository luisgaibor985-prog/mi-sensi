export const MODES_META = [
  {
    id: 'pvp',
    name: 'PvP / Salas',
    shortName: 'PvP',
    subtitle: '1v1 y 4v4',
    fireButtonRange: '42–48%',
    sensProfile: 'Alta agilidad en General y Mira roja',
    techniqueHint: 'Arrastre en J / Tirón corto',
    distanceFocus: 'Corta y media distancia (one-tap y giros rápidos)',
    vistaLibreRole: 'Moderada (enfoque frontal en duelos)'
  },
  {
    id: 'competitivo',
    name: 'Competitivo',
    shortName: 'Competitivo',
    subtitle: 'Torneos / Scrims',
    fireButtonRange: '47–54%',
    sensProfile: 'Máxima estabilidad sin temblor',
    techniqueHint: 'Recto controlado',
    distanceFocus: 'Media y larga distancia en equipo',
    vistaLibreRole: 'Equilibrada para información táctica'
  },
  {
    id: 'br',
    name: 'BR',
    shortName: 'BR',
    subtitle: 'Battle Royale Clasificatoria',
    fireButtonRange: '48–55%',
    sensProfile: 'Equilibrada en 2x/4x/AWM + Vista libre 360°',
    techniqueHint: 'Recto controlado',
    distanceFocus: 'Media y larga distancia + rotaciones abiertas',
    vistaLibreRole: 'Muy alta (360° para detectar flanqueos)'
  },
  {
    id: 'decla',
    name: 'DECLA',
    shortName: 'DECLA',
    subtitle: 'Duelo de Escuadras',
    fireButtonRange: '44–50%',
    sensProfile: 'Rápida y limpia a corta-media distancia',
    techniqueHint: 'Tirón corto y suave / Arrastre en J',
    distanceFocus: 'Corta-media en rondas intensas 4v4',
    vistaLibreRole: 'Media-alta para revisar esquinas'
  }
];

export const WEAPON_OPTIONS = [
  { id: 'balanceado', name: 'Balanceado', subtitle: 'AR + SMG / Escopeta' },
  { id: 'escopeta', name: 'Escopeta / Desert (One-Tap)', subtitle: 'M1887, M1014, Desert' },
  { id: 'smg', name: 'SMG (MP40 / UMP)', subtitle: 'Ráfagas a corta-media' },
  { id: 'ar_awm', name: 'AR / AWM', subtitle: 'Media y larga distancia' }
];

export const AIM_ISSUE_OPTIONS = [
  { id: 'pecho', name: 'Se queda en el pecho', hint: 'Cuesta despegar la mira' },
  { id: 'pasa', name: 'Se pasa', hint: 'Sube por encima de la cabeza' },
  { id: 'tiembla', name: 'Tiembla', hint: 'La mira vibra al seguir' },
  { id: 'ninguno', name: 'Sin problema (Base)', hint: 'Quiero punto de partida' }
];

export const POPULAR_MODEL_CHIPS = [
  { model: 'Redmi Note 13 Pro', os: 'android', ram: 8, refreshRate: 120, ppi: 446 },
  { model: 'Samsung Galaxy A54', os: 'android', ram: 8, refreshRate: 120, ppi: 403 },
  { model: 'iPhone 13', os: 'iphone', ram: 4, refreshRate: 60, ppi: 460 },
  { model: 'POCO X6 Pro', os: 'android', ram: 12, refreshRate: 120, ppi: 446 },
  { model: 'Moto G84', os: 'android', ram: 12, refreshRate: 120, ppi: 402 }
];

export const HONOR_MODEL_CHIPS = [
  { model: 'Honor X7d', series: 'serie_x', os: 'android', ram: 8, refreshRate: 120, ppi: 261 },
  { model: 'Honor X7d 5G', series: 'serie_x', os: 'android', ram: 8, refreshRate: 120, ppi: 261 },
  { model: 'Honor X8d', series: 'serie_x', os: 'android', ram: 8, refreshRate: 120, ppi: 388 },
  { model: 'Honor X9d 5G', series: 'serie_x', os: 'android', ram: 12, refreshRate: 120, ppi: 427 },
  { model: 'Honor X7e', series: 'serie_x', os: 'android', ram: 6, refreshRate: 120, ppi: 266 },
  { model: 'Honor X8e', series: 'serie_x', os: 'android', ram: 6, refreshRate: 120, ppi: 254 },
  { model: 'Honor X9e s', series: 'serie_x', os: 'android', ram: 8, refreshRate: 120, ppi: 427 },
  { model: 'Honor X9e Pro', series: 'serie_x', os: 'android', ram: 12, refreshRate: 120, ppi: 451 },
  { model: 'Honor 400', series: 'serie_num_magic', os: 'android', ram: 12, refreshRate: 120, ppi: 460 },
  { model: 'Honor 400 Pro', series: 'serie_num_magic', os: 'android', ram: 12, refreshRate: 120, ppi: 460 },
  { model: 'Honor 500', series: 'serie_num_magic', os: 'android', ram: 12, refreshRate: 120, ppi: 460 },
  { model: 'Honor 500 Pro', series: 'serie_num_magic', os: 'android', ram: 12, refreshRate: 120, ppi: 460 },
  { model: 'Honor Magic8 Lite', series: 'serie_num_magic', os: 'android', ram: 8, refreshRate: 120, ppi: 427 },
  { model: 'Honor Magic 8 Pro', series: 'serie_num_magic', os: 'android', ram: 12, refreshRate: 120, ppi: 458 }
];

export const SENSITIVITY_FIELDS = [
  { key: 'general', label: 'General', hint: 'Cámara libre y levantamiento sin mira' },
  { key: 'miraRoja', label: 'Mira roja', hint: 'Punto rojo a corta y media distancia' },
  { key: 'mira2x', label: 'Mira 2x', hint: 'Seguimiento estable a media distancia' },
  { key: 'mira4x', label: 'Mira 4x', hint: 'Control de retroceso a larga distancia' },
  { key: 'francotirador', label: 'Francotirador', hint: 'Precisión fina con AWM / M82B' },
  { key: 'vistaLibre', label: 'Vista libre', hint: 'Giro del ojo 360° al correr o rotar' }
];

export const PRO_MYTHS = [
  {
    myth: '“Pon todas las sensibilidades en 200 para pegar todo rojo”',
    reality: 'En escala 0–200 poner todo al máximo genera temblor y sobre-arrastre en Mira 2x, 4x y Francotirador. Una progresión escalonada te da precisión real y memoria muscular.'
  },
  {
    myth: '“Sube el DPI a 900 o 1200 en Android para ganar salas”',
    reality: 'DPI extremos deforman la interfaz, pueden causar reinicios en ciertas marcas y vuelven incontrolables las miras medias. Con la escala 0–200 actual, si usas DPI en Android, mantente conservador (máximo 560 dp).'
  },
  {
    myth: '“Velocidad del puntero al máximo acelera tu dedo”',
    reality: 'En Android este ajuste controla únicamente el cursor de un ratón o trackpad externo. No modifica la sensibilidad del panel táctil al jugar con los dedos.'
  },
  {
    myth: '“Supresor (Clic automático) y TalkBack fijan la mira a la cabeza”',
    reality: 'Son opciones de accesibilidad pensadas para mouse físico y lectores de pantalla. No reducen retroceso ni cambian la física de disparo en Free Fire.'
  },
  {
    myth: '“En iPhone pon Control por botón → Cursor deslizante en 120”',
    reality: 'Si Control por botón está apagado, el valor de Cursor deslizante no hace absolutamente nada en el táctil del iPhone. Lo que sí ayuda es Haptic Touch en Rápido y desactivar Modo de bajo consumo.'
  },
  {
    myth: '“Instala un regedit, macro o APK modificado sin riesgo”',
    reality: 'Falso y peligroso: viola las reglas de juego limpio, expone tu cuenta a suspensión permanente y compromete la seguridad de tu teléfono. Solo ajustes manuales legítimos.'
  }
];

export const FAIR_PLAY_RULES = [
  {
    title: '100% ajustes manuales y nativos',
    text: 'Todas las recomendaciones usan únicamente el menú oficial de Free Fire y opciones legítimas integradas en Android o iOS.'
  },
  {
    title: 'Cero regedit, APK modificados, macros ni inyección',
    text: 'Mi Sensi nunca genera archivos externos, scripts, automatizaciones ni software de terceros.'
  },
  {
    title: 'Privacidad total: sin cuenta ni contraseña',
    text: 'Nunca pedimos tu ID, correo ni contraseña de Free Fire. Tus perfiles se guardan únicamente en localStorage de tu navegador.'
  },
  {
    title: 'Honestidad técnica sin promesas falsas',
    text: 'Ninguna sensibilidad garantiza tiros a la cabeza automáticos: te damos una base calibrada para tu pantalla y 5 minutos de práctica para construir tu propia precisión.'
  }
];
