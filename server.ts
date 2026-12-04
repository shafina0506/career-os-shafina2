import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import path from 'path';
import {createServer as createViteServer} from 'vite';
import {handleMentorRequest, handleRecommendRequest} from './server/geminiHandler.ts';

const PORT = Number(process.env.PORT ?? 3000);

/**
 * Starts the Express server with API routes and Vite middleware (dev) or static dist serving (prod).
 */
async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({limit: '64kb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({status: 'ok'});
  });

  app.post('/api/gemini/recommend', async (req: Request, res: Response) => {
    try {
      const rawJson = await handleRecommendRequest(req.body);
      res.json({rawText: rawJson});
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to generate career recommendation.';
      const status = message.startsWith('Invalid') ? 400 : 502;
      res.status(status).json({error: message});
    }
  });

  app.post('/api/gemini/mentor', async (req: Request, res: Response) => {
    try {
      const rawJson = await handleMentorRequest(req.body);
      res.json({rawText: rawJson});
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to reach AI mentor.';
      const status = message.startsWith('Invalid') ? 400 : 502;
      res.status(status).json({error: message});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PathPilot server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
