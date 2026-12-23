export const GAME_MODES = {
  pvp: {
    id: 'pvp',
    name: 'PvP / Salas',
    shortName: 'PvP',
    subtitle: '1v1 y 4v4',
    searchQuery: 'PvP salas 1v1 4v4 one tap',
    fireButtonRange: [42, 48],
    defaultFireButton: 45,
    focus: 'Agilidad explosiva, levantamiento rápido a corta-media y respuesta limpia para one-tap.',
    summary: 'Alta respuesta en General y Mira roja con botón compacto (42–48%) para dejar máximo recorrido vertical.'
  },
  competitivo: {
    id: 'competitivo',
    name: 'Competitivo',
    shortName: 'Competitivo',
    subtitle: 'Torneos / Scrims',
    searchQuery: 'competitivo torneos scrims estable',
    fireButtonRange: [47, 54],
    defaultFireButton: 50,
    focus: 'Máxima estabilidad sin temblor, control de retroceso y consistencia bajo presión en equipo.',
    summary: 'Sensibilidad más controlada para evitar vibración en peleas largas, con botón firme (47–54%).'
  },
  br: {
    id: 'br',
    name: 'BR',
    shortName: 'BR',
    subtitle: 'Battle Royale Clasificatoria',
    searchQuery: 'Battle Royale clasificatoria BR largas distancias',
    fireButtonRange: [48, 55],
    defaultFireButton: 51,
    focus: 'Equilibrio para medias y largas distancias + Vista libre ágil de 360° al rotar.',
    summary: 'Miras 2x, 4x y Francotirador equilibradas, Vista libre alta para detectar flanqueos y botón cómodo (48–55%).'
  },
  decla: {
    id: 'decla',
    name: 'DECLA',
    shortName: 'DECLA',
    subtitle: 'Duelo de Escuadras',
    searchQuery: 'Duelo de Escuadras DECLA corta media distancia',
    fireButtonRange: [44, 50],
    defaultFireButton: 47,
    focus: 'Reacción rápida a corta y media distancia, giros limpios y presión en rondas cortas.',
    summary: 'Equilibrio ágil para SMG y escopetas en espacios cerrados con botón intermedio-rápido (44–50%).'
  }
};

export const WEAPON_STYLES = {
  balanceado: {
    id: 'balanceado',
    name: 'Balanceado',
    subtitle: 'AR + SMG / Escopeta'
  },
  escopeta: {
    id: 'escopeta',
    name: 'Escopeta / Desert (One-Tap)',
    subtitle: 'M1887, M1014, Desert Eagle'
  },
  smg: {
    id: 'smg',
    name: 'SMG (MP40 / UMP)',
    subtitle: 'Ráfagas rápidas a corta-media'
  },
  ar_awm: {
    id: 'ar_awm',
    name: 'AR / AWM',
    subtitle: 'Precisión a media-larga distancia'
  }
};

export const AIM_ISSUES = {
  pecho: {
    id: 'pecho',
    name: 'Se queda en el pecho',
    short: 'Se queda en el pecho'
  },
  pasa: {
    id: 'pasa',
    name: 'Se pasa de la cabeza',
    short: 'Se pasa'
  },
  tiembla: {
    id: 'tiembla',
    name: 'Tiembla la mira',
    short: 'Tiembla'
  },
  ninguno: {
    id: 'ninguno',
    name: 'Busco una base equilibrada',
    short: 'Base equilibrada'
  }
};

export const VALID_MODES = Object.keys(GAME_MODES);
export const VALID_WEAPONS = Object.keys(WEAPON_STYLES);
export const VALID_ISSUES = Object.keys(AIM_ISSUES);
export const VALID_OS = ['android', 'iphone'];
export const VALID_REFRESH_RATES = [60, 90, 120, 144];
export const VALID_HUD_FINGERS = [2, 3, 4];
export const VALID_TIERS = ['entrada', 'media', 'media-alta', 'alta'];

export const SENSITIVITY_MIN = 0;
export const SENSITIVITY_MAX = 200;

export const ANDROID_DPI_MIN = 360;
export const ANDROID_DPI_MAX = 560;

export const POPULAR_MODELS = [
  {
    model: 'Redmi Note 13 Pro',
    os: 'android',
    ram: 8,
    refreshRate: 120,
    ppi: 446
  },
  {
    model: 'Samsung Galaxy A54',
    os: 'android',
    ram: 8,
    refreshRate: 120,
    ppi: 403
  },
  {
    model: 'iPhone 13',
    os: 'iphone',
    ram: 4,
    refreshRate: 60,
    ppi: 460
  },
  {
    model: 'POCO X6 Pro',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 446
  },
  {
    model: 'Moto G84',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 402
  }
];

export const HONOR_X7D_PLUS_MODELS = [
  {
    model: 'Honor X7d',
    aliases: ['honor x7d 4g', 'x7d'],
    series: 'serie_x',
    os: 'android',
    ram: 8,
    refreshRate: 120,
    ppi: 261,
    screenInches: 6.77,
    resolution: '720 x 1610',
    panelType: 'TFT LCD',
    tier: 'entrada',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X7d'
  },
  {
    model: 'Honor X7d 5G',
    aliases: ['x7d 5g'],
    series: 'serie_x',
    os: 'android',
    ram: 8,
    refreshRate: 120,
    ppi: 261,
    screenInches: 6.77,
    resolution: '720 x 1610',
    panelType: 'TFT LCD',
    tier: 'media',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X7d+5G'
  },
  {
    model: 'Honor X8d',
    aliases: ['honor x8d 4g', 'x8d'],
    series: 'serie_x',
    os: 'android',
    ram: 8,
    refreshRate: 120,
    ppi: 388,
    screenInches: 6.77,
    resolution: '1080 x 2392',
    panelType: 'AMOLED',
    tier: 'media',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X8d'
  },
  {
    model: 'Honor X9d 5G',
    aliases: ['honor x9d', 'x9d', 'x9d 5g'],
    series: 'serie_x',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 427,
    screenInches: 6.79,
    resolution: '1200 x 2640',
    panelType: 'AMOLED',
    tier: 'media-alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X9d'
  },
  {
    model: 'Honor X7e',
    aliases: ['honor x7e plus', 'x7e'],
    series: 'serie_x',
    os: 'android',
    ram: 6,
    refreshRate: 120,
    ppi: 266,
    screenInches: 6.87,
    resolution: '720 x 1604',
    panelType: 'TFT LCD',
    tier: 'entrada',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X7e'
  },
  {
    model: 'Honor X8e',
    aliases: ['x8e'],
    series: 'serie_x',
    os: 'android',
    ram: 6,
    refreshRate: 120,
    ppi: 254,
    screenInches: 6.87,
    resolution: '720 x 1592',
    panelType: 'TFT LCD',
    tier: 'media',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X8e'
  },
  {
    model: 'Honor X9e s',
    aliases: ['honor x9e', 'x9e', 'x9e s'],
    series: 'serie_x',
    os: 'android',
    ram: 8,
    refreshRate: 120,
    ppi: 427,
    screenInches: 6.79,
    resolution: '1200 x 2640',
    panelType: 'AMOLED',
    tier: 'media-alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X9e'
  },
  {
    model: 'Honor X9e Pro',
    aliases: ['x9e pro'],
    series: 'serie_x',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 451,
    screenInches: 6.8,
    resolution: '1280 x 2788',
    panelType: 'AMOLED',
    tier: 'media-alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+X9e+Pro'
  },
  {
    model: 'Honor 400',
    aliases: ['honor 400 5g'],
    series: 'serie_num_magic',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 460,
    screenInches: 6.55,
    resolution: '1264 x 2736',
    panelType: 'AMOLED',
    tier: 'media-alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+400'
  },
  {
    model: 'Honor 400 Pro',
    aliases: ['honor 400 pro 5g'],
    series: 'serie_num_magic',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 460,
    screenInches: 6.7,
    resolution: '1280 x 2800',
    panelType: 'AMOLED',
    tier: 'alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+400+Pro'
  },
  {
    model: 'Honor 500',
    aliases: ['honor 500 5g'],
    series: 'serie_num_magic',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 460,
    screenInches: 6.55,
    resolution: '1264 x 2736',
    panelType: 'AMOLED',
    tier: 'media-alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+500'
  },
  {
    model: 'Honor 500 Pro',
    aliases: ['honor 500 pro 5g'],
    series: 'serie_num_magic',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 460,
    screenInches: 6.7,
    resolution: '1264 x 2736',
    panelType: 'LTPO OLED',
    tier: 'alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+500+Pro'
  },
  {
    model: 'Honor Magic8 Lite',
    aliases: ['honor magic 8 lite', 'magic8 lite', 'magic 8 lite'],
    series: 'serie_num_magic',
    os: 'android',
    ram: 8,
    refreshRate: 120,
    ppi: 427,
    screenInches: 6.79,
    resolution: '1200 x 2640',
    panelType: 'AMOLED',
    tier: 'media-alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+Magic8+Lite'
  },
  {
    model: 'Honor Magic 8 Pro',
    aliases: ['honor magic8 pro', 'magic 8 pro', 'magic8 pro'],
    series: 'serie_num_magic',
    os: 'android',
    ram: 12,
    refreshRate: 120,
    ppi: 458,
    screenInches: 6.71,
    resolution: '1256 x 2808',
    panelType: 'LTPO OLED',
    tier: 'alta',
    referenceUrl: 'https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=Honor+Magic+8+Pro'
  }
];

