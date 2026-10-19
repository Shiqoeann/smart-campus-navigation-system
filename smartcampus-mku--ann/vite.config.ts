import 'dotenv/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import express from 'express';
import { apiRouter } from './server/routes';
import { authMiddleware } from './server/auth';
import { db } from './server/db';

function expressApiPlugin(): Plugin {
  return {
    name: 'express-api-plugin',
    async configureServer(server) {
      if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        throw new Error('JWT_SECRET must be configured with at least 32 characters.');
      }
      await db.initialize();
      const app = express();
      app.use(express.json({ limit: '15mb' }));
      app.use(express.urlencoded({ extended: true, limit: '15mb' }));
      app.use(authMiddleware);

      // Health check endpoint
      app.get('/api/health', (_req, res) => {
        res.json({
          status: 'ok',
          service: 'Smart Campus MKU API',
          version: '2.7.0',
          timestamp: new Date().toISOString(),
        });
      });

      // Mount main API router
      app.use('/api', apiRouter);
      app.use('/api', (_req, res) => {
        res.status(404).json({ error: 'API endpoint not found.' });
      });

      // Catch-all for /api routes so they return JSON 404 instead of falling through to Vite SPA HTML
      app.use('/api', (req, res) => {
        res.status(404).json({ error: `API endpoint not found: ${req.originalUrl || req.url}` });
      });

      // API Error handler
      app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
        console.error('Vite API Middleware Error:', err);
        const status = typeof err === 'object' && err !== null && 'code' in err && err.code === '23505' ? 409 : 500;
        res.status(status).json({ error: status === 409 ? 'An account with this email already exists.' : 'Internal server error.' });
      });

      server.middlewares.use((req, res, next) => {
        const url = req.url || '';
        if (url === '/api' || url.startsWith('/api/') || url.startsWith('/api?')) {
          return app(req as any, res as any, next);
        }
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), expressApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
