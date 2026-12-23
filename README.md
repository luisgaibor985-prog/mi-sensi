# Mi Sensi — Calibrador Manual de Free Fire (Escala 0–200)

Aplicación web en español adaptable (móvil táctil con barra inferior y escritorio de 2 columnas con barra superior) para generar ajustes manuales de sensibilidad de Free Fire en la escala actual **0–200**, con búsqueda web de especificaciones reales del celular, diferenciación real por modo de juego y análisis honesto de ajustes Android / iPhone.

## Características principales
- **4 modos diferenciados**: `PvP / Salas (1v1 y 4v4)`, `Competitivo (Torneos / Scrims)`, `BR (Battle Royale Clasificatoria)` y `DECLA (Duelo de Escuadras)` con cambio instantáneo en resultados.
- **Backend Node.js + Express + `@google/genai`**:
  - Lee `GEMINI_API_KEY` únicamente desde variables de entorno del servidor (nunca en el frontend).
  - Búsqueda web de especificaciones reales (pantalla, PPI, Hz) y referencias recientes de Free Fire 0–200 con fuentes clicables.
  - Respaldo automático con búsqueda web abierta, modelos Flash-Lite rápidos, caché TTL y timeouts estrictos.
  - Honestidad estricta: si un modelo de celular no aparece en la web, no inventa datos y ofrece un formulario rápido para recalcular con tus especificaciones reales.
- **Calibración completa**:
  - 6 sensibilidades en escala 0–200 con progresión realista (nunca todo en 200).
  - Botón de disparo (%) diferenciado por modo con vista previa visual del HUD.
  - Tarjeta **Técnica de precisión para tu modo** (Arrastre en J, Recto controlado o Tirón corto y suave) con diagrama SVG del movimiento del pulgar, ajustes clave dentro del juego y rutina de 5 minutos en Modo Entrenamiento.
  - Tarjeta **Ajustes del celular (análisis real vs. YouTube y TikTok)** personalizada por SO y marca (Xiaomi/Redmi/POCO, Samsung, Motorola, Android general, iPhone) con filtros y pasos exactos de **Cómo volver**.
  - DPI conservador (máximo 560 dp) **solo para Android** y oculto en iPhone explicando que iOS no usa DPI de desarrollador.
- **Extras**:
  - Calibración en vivo **Me quedo en el pecho (+5)**, **Me paso (-5)** y **Volver a la base**.
  - Copiar resultados completos en un clic.
  - Múltiples perfiles en `localStorage` filtrables por modo (sin cuenta ni contraseña).
  - Pestaña **Guía Pro** con comparativa de los 4 modos, laboratorio interactivo Android/iPhone, mitos desmentidos y reglas de juego limpio.

## Cómo ejecutarla en tu laptop

1. Instala dependencias:
   ```powershell
   npm.cmd install
   ```
2. (Opcional) Configura tu clave de Gemini en `.env` (copia `.env.example` a `.env`) o en tu entorno del sistema:
   ```powershell
   $env:GEMINI_API_KEY="tu_clave_aqui"
   ```
   > Sin `GEMINI_API_KEY`, el backend sigue funcionando con búsqueda web abierta + motor físico calibrado 0–200.
3. Inicia el servidor:
   ```powershell
   npm.cmd start
   ```
4. Abre `http://localhost:3456` en tu navegador.

## Despliegue 24/7 (Render / Vercel)

El proyecto ya incluye:
- [render.yaml](render.yaml) para desplegar gratis en **Render** (`npm install` / `npm start`, escuchando en `0.0.0.0:$PORT`).
- [vercel.json](vercel.json) y [api/index.js](api/index.js) listos para **Vercel**.
- Recuerda agregar `GEMINI_API_KEY` en las variables de entorno del proveedor (nunca en el código ni en el frontend).

## Tests
```powershell
npm.cmd test
```
