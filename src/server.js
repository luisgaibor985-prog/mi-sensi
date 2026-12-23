import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GAME_MODES, WEAPON_STYLES, AIM_ISSUES, POPULAR_MODELS, HONOR_X7D_PLUS_MODELS } from './config/constants.js';
import { validateGenerateInput } from './utils/validation.js';
import { sharedCache } from './services/cache.js';
import { getAllDeviceSettingsCatalog } from './services/deviceSettings.js';
import { generateSensibilityProfile, hasGeminiApiKey } from './services/geminiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '../public');

export function createApp(deps = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Basic security headers (never leak secrets or allow framing abuse)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.static(PUBLIC_DIR));

  app.get('/api/health', (req, res) => {
    res.json({
      ok: true,
      app: 'Mi Sensi',
      scale: '0-200',
      geminiConfigured: hasGeminiApiKey(),
      cache: sharedCache.stats()
    });
  });

  app.get('/api/catalog', (req, res) => {
    res.json({
      modes: GAME_MODES,
      weaponStyles: WEAPON_STYLES,
      aimIssues: AIM_ISSUES,
      popularModels: POPULAR_MODELS,
      honorModels: HONOR_X7D_PLUS_MODELS,
      deviceSettingsCatalog: getAllDeviceSettingsCatalog()
    });
  });

  app.post('/api/generate', async (req, res) => {
    const validation = validateGenerateInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Datos de entrada inválidos',
        details: validation.errors
      });
    }

    try {
      const result = await generateSensibilityProfile(validation.data, deps);
      return res.json(result);
    } catch (error) {
      return res.status(500).json({
        error: 'Ocurrió un error inesperado al calibrar la sensibilidad.',
        details: [error?.message || 'Error interno del servidor']
      });
    }
  });

  // Fallback SPA route for non-API paths
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'Ruta API no encontrada' });
    }
    return res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
  });

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const PORT = Number(process.env.PORT) || 3456;
  const HOST = process.env.HOST || '0.0.0.0';
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`Mi Sensi activo en http://localhost:${PORT} (escuchando en ${HOST}:${PORT})`);
    console.log(
      `Motor IA: ${hasGeminiApiKey() ? 'GEMINI_API_KEY detectada en backend (Flash-Lite + búsqueda web)' : 'Sin GEMINI_API_KEY en entorno — usando búsqueda web abierta + motor calibrado 0-200'}`
    );
  });
}

export default createApp();
