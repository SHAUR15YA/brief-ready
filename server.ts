import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { analyzeFallback } from './shared/fallbackAnalyzer.ts';
import { PRESETS } from './shared/presets.ts';
import type { PresetId } from './shared/types.ts';
import { verifyAIExtraction } from './shared/verify.ts';
import { extractWithGemini, isGeminiConfigured } from './server/geminiClient.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const VALID_PRESETS = new Set<PresetId>(Object.keys(PRESETS) as PresetId[]);

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Basic security headers (compatible with AI Studio iframe embedding)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', aiConfigured: isGeminiConfigured() });
  });

  app.post('/api/analyze', async (req, res) => {
    const body = req.body as { requestText?: unknown; presetId?: unknown } | undefined;
    const rawText = typeof body?.requestText === 'string' ? body.requestText : '';
    const trimmed = rawText.trim();

    if (trimmed.length < 8) {
      res.status(400).json({
        error: 'Please paste at least 8 characters of a client request before analyzing.',
      });
      return;
    }

    if (trimmed.length > 15000) {
      res.status(400).json({
        error: 'Request text is too long. Please keep it under 15,000 characters.',
      });
      return;
    }

    const rawPreset = typeof body?.presetId === 'string' ? body.presetId : 'website';
    const presetId: PresetId = VALID_PRESETS.has(rawPreset as PresetId)
      ? (rawPreset as PresetId)
      : 'website';

    if (!isGeminiConfigured()) {
      const fallback = analyzeFallback(
        trimmed,
        presetId,
        'AI extraction service is not configured — running deterministic offline analyzer.'
      );
      res.json(fallback);
      return;
    }

    try {
      const rawAI = await extractWithGemini(trimmed, presetId);
      const verified = verifyAIExtraction(rawAI, trimmed, presetId);
      res.json(verified);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream error';
      console.warn('[BriefReady] Falling back to deterministic analyzer:', message);
      const isTimeout = message.toLowerCase().includes('timed out');
      const fallbackReason = isTimeout
        ? 'AI extraction timed out — switched to deterministic offline analyzer.'
        : 'AI extraction was temporarily unavailable — switched to deterministic offline analyzer.';
      const fallback = analyzeFallback(trimmed, presetId, fallbackReason);
      res.json(fallback);
    }
  });

  // Handle unknown /api routes cleanly
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BriefReady server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BriefReady server:', err);
  process.exit(1);
});
