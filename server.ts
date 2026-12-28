import 'dotenv/config';
import express from 'express';
import path from 'path';
import { apiRouter } from './server/routes';
import { authMiddleware } from './server/auth';
import { db } from './server/db';

async function startServer() {
  const app = express();
  const PORT = 3000;
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  }
  await db.initialize();

  // JSON and URL-encoded body parsers with generous file upload limit (15MB)
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Global Auth middleware to populate req.user if Bearer token present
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
  app.use('/api', (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('API request failed:', err);
    const status = typeof err === 'object' && err !== null && 'code' in err && err.code === '23505' ? 409 : 500;
    res.status(status).json({ error: status === 409 ? 'An account with this email already exists.' : 'Internal server error.' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const {createServer:createViteServer}=await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartCampus MKU server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Fatal server startup failure:', err);
  process.exit(1);
});
