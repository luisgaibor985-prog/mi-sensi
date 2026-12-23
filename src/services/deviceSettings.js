export function detectDeviceBrand(model = '', os = 'android') {
  const normalized = String(model).toLowerCase();
  if (os === 'iphone' || /\b(iphone|ios|apple)\b/.test(normalized)) {
    return {
      key: 'iphone',
      label: 'iPhone (iOS)',
      os: 'iphone'
    };
  }
  if (/\b(xiaomi|redmi|poco|black\s*shark|mi\s*\d+)\b/.test(normalized)) {
    return {
      key: 'xiaomi',
      label: 'Xiaomi / Redmi / POCO',
      os: 'android'
    };
  }
  if (/\b(samsung|galaxy|z\s*flip|z\s*fold|a\d{2}|s2\d|m\d{2})\b/.test(normalized)) {
    return {
      key: 'samsung',
      label: 'Samsung Galaxy',
      os: 'android'
    };
  }
  if (/\b(moto|motorola|razr|edge\s*\d+)\b/.test(normalized)) {
    return {
      key: 'motorola',
      label: 'Motorola',
      os: 'android'
    };
  }
  if (/\b(honor|magic\s*[6-9]|x[7-9][cde])\b/.test(normalized)) {
    return {
      key: 'honor',
      label: 'Honor (MagicOS)',
      os: 'android'
    };
  }
  return {
    key: 'android_general',
    label: 'Android general',
    os: 'android'
  };
}

const BRAND_SETTINGS_DB = {
  xiaomi: {
    brandKey: 'xiaomi',
    brandLabel: 'Xiaomi / Redmi / POCO (HyperOS / MIUI)',
    os: 'android',
    summary: 'Aprovecha Game Turbo para la respuesta táctil real y evita mitos virales de puntero o accesibilidad que no cambian el tacto.',
    items: [
      {
        id: 'xiaomi-game-turbo',
        title: 'Game Turbo: Respuesta táctil y toques continuos',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Medio-Alto (sin saturar al 100% si tiembla)',
        analysis: 'Sí tiene efecto real en el panel táctil: optimiza la tasa de muestreo, prioriza rendimiento en Free Fire y reduce toques accidentales en bordes. Evita subirlo al máximo si tu mira vibra.',
        settingsPath: 'App Seguridad → Game Turbo → Ajustes (⚙️) → Ajustes adicionales → Free Fire → Respuesta táctil / Sensibilidad a toques continuos',
        howToRevert: 'Game Turbo → Ajustes adicionales → Free Fire → pulsar "Restaurar valores predeterminados".'
      },
      {
        id: 'xiaomi-touch-hold',
        title: 'Retraso al mantener pulsado',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Corto',
        analysis: 'Reduce el tiempo mínimo que espera Android para confirmar una pulsación mantenida. Da una respuesta más inmediata al encadenar acciones rápidas.',
        settingsPath: 'Ajustes → Ajustes adicionales → Accesibilidad → Físico → Retraso al mantener pulsado → Corto',
        howToRevert: 'Accesibilidad → Físico → Retraso al mantener pulsado → volver a "Medio" o el valor que venía de fábrica.'
      },
      {
        id: 'xiaomi-refresh-rate',
        title: 'Tasa de refresco fija (90 / 120 / 144 Hz)',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Máxima estable soportada',
        analysis: 'Evita que el sistema baje la pantalla a 60 Hz a mitad de una sala, manteniendo el ritmo de arrastre consistente.',
        settingsPath: 'Ajustes → Pantalla → Tasa de refresco → Personalizada → seleccionar tu Hz máximo estable',
        howToRevert: 'Ajustes → Pantalla → Tasa de refresco → seleccionar "Predeterminado (recomendado)".'
      },
      {
        id: 'xiaomi-animations',
        title: 'Escalas de animación en 0.5x',
        filterGroup: 'real',
        impactTag: 'Fluidez',
        recommendedValue: '0.5x en las 3 escalas',
        analysis: 'Acelera las transiciones del sistema y hace el teléfono más ágil al cambiar de apps. No aumenta FPS dentro del motor del juego ni da auto-headshot, pero aporta sensación real de fluidez.',
        settingsPath: 'Ajustes → Ajustes adicionales → Opciones de desarrollador → Escala de animación de ventana / transición / animador → 0.5x',
        howToRevert: 'Opciones de desarrollador → restaurar las tres escalas a "Escala de animación 1x".'
      },
      {
        id: 'xiaomi-pointer-speed',
        title: 'Velocidad del puntero al máximo',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Dejar en el centro (valor original)',
        analysis: 'Muy repetido en TikTok y YouTube, pero en Android solo ajusta la velocidad del cursor de un ratón o trackpad conectado por USB/Bluetooth. No modifica la sensibilidad del dedo en la pantalla táctil.',
        settingsPath: 'Ajustes → Ajustes adicionales → Idiomas y entradas → Velocidad del puntero',
        howToRevert: 'Idiomas y entradas → Velocidad del puntero → colocar la barra exactamente al centro (50%) y tocar Aceptar.'
      },
      {
        id: 'xiaomi-suppressor-talkback',
        title: 'Supresor (Clic automático) y TalkBack',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Desactivados ambos',
        analysis: 'Lo que llaman "Supresor" es el tiempo de permanencia para clics con ratón físico de accesibilidad; no elimina retroceso ni fija la mira a la cabeza. Tocar ajustes de TalkBack con el lector apagado tampoco cambia nada y activarlo dificulta usar el celular.',
        settingsPath: 'Ajustes → Ajustes adicionales → Accesibilidad → Físico → Clic automático / Visión → TalkBack',
        howToRevert: 'Accesibilidad → Clic automático → Desactivado; Visión → TalkBack → Desactivado.'
      }
    ]
  },

  samsung: {
    brandKey: 'samsung',
    brandLabel: 'Samsung Galaxy (One UI)',
    os: 'android',
    summary: 'Usa Game Booster y Fluidez de movimientos para estabilidad real; ignora ajustes virales pensados para ratón.',
    items: [
      {
        id: 'samsung-game-booster',
        title: 'Game Booster (Gaming Hub) y Sensibilidad táctil',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Optimización: Rendimiento (Sensibilidad táctil solo con mica gruesa)',
        analysis: 'Game Booster controla temperatura, prioridad de CPU/GPU y protección táctil. Activar "Sensibilidad táctil" ayuda si usas vidrio templado grueso para que no se pierdan arrastres cortos.',
        settingsPath: 'Gaming Hub → Más (⋮) → Game Booster → Optimización de juego → Rendimiento | y Ajustes → Pantalla → Sensibilidad táctil',
        howToRevert: 'Game Booster → Optimización de juego → Estándar; Ajustes → Pantalla → Sensibilidad táctil → Desactivar.'
      },
      {
        id: 'samsung-touch-hold',
        title: 'Retraso al mantener pulsado',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Corto (0.5 segundos)',
        analysis: 'Acorta la espera de pulsación prolongada de One UI para evitar demoras innecesarias en interacciones táctiles.',
        settingsPath: 'Ajustes → Accesibilidad → Interacción y habilidad → Retraso al mantener pulsado → Corto (0.5 s)',
        howToRevert: 'Interacción y habilidad → Retraso al mantener pulsado → volver a "Medio (1.0 s)" o el valor previo.'
      },
      {
        id: 'samsung-motion-smoothness',
        title: 'Fluidez de movimientos (Alta / Adaptable)',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Adaptable / Alta (90–120 Hz)',
        analysis: 'Mantiene la pantalla a su tasa de refresco real durante partidas, mejorando la lectura visual de enemigos y el seguimiento.',
        settingsPath: 'Ajustes → Pantalla → Fluidez de movimientos → Adaptable (o Alta)',
        howToRevert: 'Ajustes → Pantalla → Fluidez de movimientos → Estándar (60 Hz).'
      },
      {
        id: 'samsung-animations',
        title: 'Escalas de animación en 0.5x',
        filterGroup: 'real',
        impactTag: 'Fluidez',
        recommendedValue: '0.5x en las 3 escalas',
        analysis: 'Agiliza la respuesta visual del sistema operativo al salir/entrar de apps. No altera la física de disparo de Free Fire, pero reduce la sensación de pesadez.',
        settingsPath: 'Ajustes → Opciones de desarrollador → Escala de animación de ventana / transición / animador → 0.5x',
        howToRevert: 'Opciones de desarrollador → devolver las tres escalas a "Escala de animación 1x".'
      },
      {
        id: 'samsung-pointer-speed',
        title: 'Velocidad del puntero',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Dejar en el centro (predeterminado)',
        analysis: 'En One UI este deslizador pertenece a "Ratón y panel táctil". Solo afecta a un mouse externo y NO acelera tu pulgar sobre la pantalla.',
        settingsPath: 'Ajustes → Administración general → Ratón y panel táctil → Velocidad del puntero',
        howToRevert: 'Administración general → Ratón y panel táctil → centrar la barra al 50%.'
      },
      {
        id: 'samsung-suppressor-talkback',
        title: 'Supresor (Clic al detener el puntero) y TalkBack',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Desactivados ambos',
        analysis: 'Funciones de accesibilidad pensadas para mouse físico y asistencia visual. No existen "códigos secretos" en TalkBack ni en Clic automático que corrijan la mira en pantalla táctil.',
        settingsPath: 'Ajustes → Accesibilidad → Interacción y habilidad → Clic automático al detener el puntero / TalkBack',
        howToRevert: 'Accesibilidad → Clic automático al detener el puntero → Desactivar; TalkBack → Desactivar.'
      }
    ]
  },

  motorola: {
    brandKey: 'motorola',
    brandLabel: 'Motorola (Hello UI / My UX)',
    os: 'android',
    summary: 'Combina Moto Gametime con tasa de refresco estable y evita perder tiempo en trucos virales de puntero.',
    items: [
      {
        id: 'moto-gametime',
        title: 'Gametime (Moto Gametime): Modo Rendimiento',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Modo Rendimiento + bloqueo de gestos',
        analysis: 'Prioriza recursos en Free Fire, reduce interrupciones y evita que gestos de pantalla (como capturas con 3 dedos) arruinen un levantamiento de mira.',
        settingsPath: 'App Juegos / Moto → Gametime → Free Fire → Rendimiento y Bloquear gestos',
        howToRevert: 'Gametime → cambiar el perfil de Free Fire de nuevo a "Equilibrado".'
      },
      {
        id: 'moto-touch-hold',
        title: 'Retraso al mantener pulsado',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Corto',
        analysis: 'Acelera el reconocimiento del gesto mantenido en Android limpio para respuestas táctiles más directas.',
        settingsPath: 'Ajustes → Accesibilidad → Controles de tiempo → Retraso al mantener pulsado → Corto',
        howToRevert: 'Accesibilidad → Controles de tiempo → Retraso al mantener pulsado → restaurar valor de fábrica.'
      },
      {
        id: 'moto-refresh',
        title: 'Frecuencia de actualización fija en Alta',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: '90 / 120 / 144 Hz según tu pantalla',
        analysis: 'Evita caídas automáticas de Hz que hacen sentir la sensibilidad diferente entre una ronda y otra.',
        settingsPath: 'Ajustes → Pantalla → Frecuencia de actualización → seleccionar tu tasa alta (90/120/144 Hz)',
        howToRevert: 'Ajustes → Pantalla → Frecuencia de actualización → Automática.'
      },
      {
        id: 'moto-animations',
        title: 'Escalas de animación en 0.5x',
        filterGroup: 'real',
        impactTag: 'Fluidez',
        recommendedValue: '0.5x en las 3 escalas',
        analysis: 'Hace más instantánea la interfaz del teléfono. Mejora la fluidez general del sistema, aunque no cambia el motor de mira del juego.',
        settingsPath: 'Ajustes → Sistema → Opciones para desarrolladores → Escalas de animación → 0.5x',
        howToRevert: 'Opciones para desarrolladores → volver las tres escalas a "1x".'
      },
      {
        id: 'moto-pointer',
        title: 'Velocidad del puntero',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Dejar en el centro (predeterminado)',
        analysis: 'Es un mito viral: solo regula el cursor de un ratón físico externo. En pantalla táctil el efecto sobre Free Fire es cero.',
        settingsPath: 'Ajustes → Sistema → Idiomas y entradas → Velocidad del puntero',
        howToRevert: 'Idiomas y entradas → Velocidad del puntero → regresar la barra al punto medio.'
      },
      {
        id: 'moto-suppressor-talkback',
        title: 'Supresor (Tiempo antes de hacer clic) y TalkBack',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Desactivados ambos',
        analysis: 'Son herramientas de accesibilidad para mouse externo y lectura de pantalla; no actúan como "supresor de retroceso" ni mejoran el levantamiento de mira con el dedo.',
        settingsPath: 'Ajustes → Accesibilidad → Controles de tiempo → Tiempo de espera antes de hacer clic / TalkBack',
        howToRevert: 'Accesibilidad → Tiempo de espera antes de hacer clic → Desactivado; TalkBack → Desactivado.'
      }
    ]
  },

  honor: {
    brandKey: 'honor',
    brandLabel: 'Honor (MagicOS)',
    os: 'android',
    summary: 'Aprovecha Game Manager (GPU Turbo X) y fija 120 Hz estables en tu Honor (X7d, X8d, X9d, X7e–X9e, Serie 400/500 y Magic); descarta mitos de puntero o TalkBack.',
    items: [
      {
        id: 'honor-game-manager',
        title: 'Game Manager / Espacio de juegos (GPU Turbo X)',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Modo Juego / Prioridad de rendimiento + prevención de toques en bordes',
        analysis: 'Activa GPU Turbo X para estabilizar FPS, mejorar la respuesta táctil real y evitar toques accidentales en pantallas curvas (clave en Honor X9d, X9e, 400/500 y Magic) sin tocar archivos externos.',
        settingsPath: 'Ajustes → Aplicaciones → Game Manager (o dentro de Free Fire desliza desde el borde superior izquierdo → Modo Juego)',
        howToRevert: 'Abre el panel lateral de Game Manager dentro del juego y cambia de nuevo a modo "Equilibrado".'
      },
      {
        id: 'honor-touch-hold',
        title: 'Retraso al mantener pulsado',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Corto',
        analysis: 'Reduce el tiempo mínimo de reconocimiento de pulsaciones mantenidas en MagicOS para respuestas táctiles más ágiles.',
        settingsPath: 'Ajustes → Funciones de accesibilidad → Accesibilidad → Retraso al mantener pulsado → Corto',
        howToRevert: 'Funciones de accesibilidad → Accesibilidad → Retraso al mantener pulsado → restaurar valor original ("Corto" o "Medio").'
      },
      {
        id: 'honor-refresh-rate',
        title: 'Frecuencia de actualización fija en Alta (120 Hz)',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Alta (120 Hz) durante partidas',
        analysis: 'Los Honor desde X7d en adelante tienen paneles de 120 Hz. Fijarlo en Alta evita caídas dinámicas a 60 Hz a mitad de sala, conservando tu memoria muscular al levantar mira.',
        settingsPath: 'Ajustes → Pantalla y brillo → Frecuencia de actualización de pantalla → Alta',
        howToRevert: 'Ajustes → Pantalla y brillo → Frecuencia de actualización de pantalla → Dinámica (para ahorrar batería).'
      },
      {
        id: 'honor-animations',
        title: 'Escalas de animación en 0.5x',
        filterGroup: 'real',
        impactTag: 'Fluidez',
        recommendedValue: '0.5x en las 3 escalas',
        analysis: 'Agiliza transiciones del sistema en MagicOS y al volver desde otras apps. Mejora la sensación de fluidez general, aunque no modifica el motor interno de Free Fire.',
        settingsPath: 'Ajustes → Sistema y actualizaciones → Opciones de desarrollador → Escalas de animación (ventana, transición, animador) → 0.5x',
        howToRevert: 'Opciones de desarrollador → devolver las tres escalas de animación a "1x".'
      },
      {
        id: 'honor-pointer-speed',
        title: 'Velocidad del puntero al máximo',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Dejar en el centro (predeterminado)',
        analysis: 'Mito viral muy común en TikTok: en MagicOS este ajuste regula únicamente la velocidad del cursor de un ratón externo USB/Bluetooth, no la sensibilidad del pulgar sobre la pantalla.',
        settingsPath: 'Ajustes → Sistema y actualizaciones → Idioma e introducción de texto → Más ajustes de entrada → Velocidad del puntero',
        howToRevert: 'Velocidad del puntero → regresar la barra al centro (50%) y confirmar.'
      },
      {
        id: 'honor-suppressor-talkback',
        title: 'Supresor (Clic automático) y TalkBack',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Desactivados ambos',
        analysis: 'Clic automático (llamado "Supresor" en videos) está diseñado para mouse físico y TalkBack es un lector de pantalla para accesibilidad visual. Ninguno reduce retroceso ni da auto-headshot.',
        settingsPath: 'Ajustes → Funciones de accesibilidad → Accesibilidad → Clic automático / TalkBack',
        howToRevert: 'Accesibilidad → Clic automático → Desactivado; TalkBack → Desactivado.'
      }
    ]
  },

  android_general: {
    brandKey: 'android_general',
    brandLabel: 'Android general (Realme, OnePlus, Tecno, Infinix, Oppo, Vivo)',
    os: 'android',
    summary: 'Concéntrate en el Modo Juego nativo, respuesta táctil y estabilidad de FPS; descarta mitos de ratón y TalkBack.',
    items: [
      {
        id: 'gen-game-mode',
        title: 'Modo Juego / Game Space y Sensibilidad táctil',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Modo Rendimiento + bloqueo de gestos',
        analysis: 'Activa prioridad de CPU/GPU y, en muchos equipos modernos, ajusta la respuesta táctil de verdad dentro del juego sin tocar archivos prohibidos.',
        settingsPath: 'Ajustes → Juegos / Funciones especiales → Modo Juego (o Game Space) → Free Fire → Rendimiento y respuesta táctil',
        howToRevert: 'Modo Juego → perfil de Free Fire → volver a "Equilibrado" o "Predeterminado".'
      },
      {
        id: 'gen-touch-hold',
        title: 'Retraso al mantener pulsado',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Corto',
        analysis: 'Reduce el tiempo que espera Android antes de registrar pulsaciones sostenidas, mejorando la agilidad general del tacto.',
        settingsPath: 'Ajustes → Accesibilidad → Controles de tiempo → Retraso al mantener pulsado → Corto',
        howToRevert: 'Accesibilidad → Controles de tiempo → Retraso al mantener pulsado → restaurar valor predeterminado.'
      },
      {
        id: 'gen-animations',
        title: 'Escalas de animación en 0.5x',
        filterGroup: 'real',
        impactTag: 'Fluidez',
        recommendedValue: '0.5x en las 3 escalas',
        analysis: 'Aporta sensación de mayor velocidad en menús y al cambiar de app. Su efecto en la partida es indirecto (fluidez del sistema, no truco de puntería).',
        settingsPath: 'Ajustes → Sistema → Opciones de desarrollador → Escala de animación de ventana / transición / animador → 0.5x',
        howToRevert: 'Opciones de desarrollador → devolver todas las escalas de animación a "1x".'
      },
      {
        id: 'gen-pointer-speed',
        title: 'Velocidad del puntero',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Dejar en el centro (predeterminado)',
        analysis: 'Mito muy difundido en videos cortos: controla la velocidad del cursor de un ratón externo, no la fricción ni la sensibilidad del dedo en pantalla táctil.',
        settingsPath: 'Ajustes → Sistema → Teclado / Idiomas y entradas → Velocidad del puntero',
        howToRevert: 'Idiomas y entradas → Velocidad del puntero → regresar al centro (50%).'
      },
      {
        id: 'gen-suppressor-talkback',
        title: 'Supresor (Clic automático) y TalkBack',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Desactivados ambos',
        analysis: 'Clic automático es para usuarios con ratón físico y TalkBack es un lector de pantalla. Ninguno da estabilidad mágica en Free Fire y activarlos por error estorba el manejo del celular.',
        settingsPath: 'Ajustes → Accesibilidad → Controles de tiempo → Clic automático / TalkBack',
        howToRevert: 'Accesibilidad → Clic automático → Desactivado; TalkBack → Desactivado.'
      }
    ]
  },

  iphone: {
    brandKey: 'iphone',
    brandLabel: 'iPhone (iOS)',
    os: 'iphone',
    summary: 'En iOS lo que de verdad suma es Haptic Touch en Rápido y FPS sin recorte de batería; Control por botón apagado no altera el táctil.',
    items: [
      {
        id: 'ios-haptic-touch',
        title: 'Haptic Touch en Rápido',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Rápido',
        analysis: 'Reduce el tiempo de espera del sistema al reconocer pulsaciones sostenidas en iOS, logrando una sensación de respuesta más directa.',
        settingsPath: 'Ajustes → Accesibilidad → Tocar → Haptic Touch → Rápido',
        howToRevert: 'Ajustes → Accesibilidad → Tocar → Haptic Touch → Por omisión.'
      },
      {
        id: 'ios-low-power-fps',
        title: 'Desactivar Modo de bajo consumo y Límite de FPS',
        filterGroup: 'real',
        impactTag: 'Impacto real',
        recommendedValue: 'Ambos desactivados al jugar',
        analysis: 'El Modo de bajo consumo frena el procesador y reduce la tasa de cuadros (en modelos ProMotion baja de 120 Hz a 60 Hz), rompiendo la memoria muscular al levantar mira. Desactivarlo sí mejora la estabilidad real.',
        settingsPath: 'Ajustes → Batería → Modo de bajo consumo: Desactivado | y Ajustes → Accesibilidad → Movimiento → Limitar frecuencia de cuadros: Desactivado',
        howToRevert: 'Ajustes → Batería → puedes volver a activar Modo de bajo consumo cuando termines tu sesión de juego.'
      },
      {
        id: 'ios-touch-accommodations',
        title: 'Adaptaciones táctiles / Duración de presión desactivado',
        filterGroup: 'real',
        impactTag: 'Fluidez',
        recommendedValue: 'Desactivado',
        analysis: 'Evita introducir retardos artificiales antes de que iOS reconozca el toque del pulgar. Mantenerlo apagado conserva la latencia táctil nativa del iPhone.',
        settingsPath: 'Ajustes → Accesibilidad → Tocar → Adaptaciones táctiles → Desactivado',
        howToRevert: 'Ajustes → Accesibilidad → Tocar → Adaptaciones táctiles → dejar en Desactivado (valor de fábrica).'
      },
      {
        id: 'ios-switch-control',
        title: 'Control por botón / Cursor deslizante (Refinado / 120)',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Control por botón desactivado (no toca el táctil)',
        analysis: 'El mito más viral de YouTube y TikTok para iPhone: mientras "Control por botón" está desactivado, mover el "Cursor deslizante" a 120 o "Refinado" NO altera absolutamente nada de la sensibilidad táctil normal del iPhone.',
        settingsPath: 'Ajustes → Accesibilidad → Control por botón → Cursor deslizante',
        howToRevert: 'Ajustes → Accesibilidad → Control por botón → dejar en Desactivado (y Cursor deslizante en Refinado / 31).'
      },
      {
        id: 'ios-assistive-touch',
        title: 'AssistiveTouch (Sensibilidad de seguimiento)',
        filterGroup: 'mito',
        impactTag: 'Mito viral',
        recommendedValue: 'Desactivado al jugar',
        analysis: 'La sensibilidad de seguimiento dentro de AssistiveTouch está pensada para punteros/ratones en iOS, no para jugar con los dedos. Además, el botón flotante puede estorbar tu HUD.',
        settingsPath: 'Ajustes → Accesibilidad → Tocar → AssistiveTouch',
        howToRevert: 'Ajustes → Accesibilidad → Tocar → AssistiveTouch → Desactivado.'
      }
    ]
  }
};

export function getDeviceSettingsGuide(model = '', os = 'android') {
  const brand = detectDeviceBrand(model, os);
  const pack = BRAND_SETTINGS_DB[brand.key] || BRAND_SETTINGS_DB.android_general;
  return {
    brandKey: pack.brandKey,
    brandLabel: pack.brandLabel,
    os: pack.os,
    summary: pack.summary,
    items: pack.items
  };
}

export function getAllDeviceSettingsCatalog() {
  return BRAND_SETTINGS_DB;
}
