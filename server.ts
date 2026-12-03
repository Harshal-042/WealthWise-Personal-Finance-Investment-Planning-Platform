import 'dotenv/config';
import { ChildProcess, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './backend/src/app.ts';
import { connectDatabase, disconnectDatabase } from './backend/src/config/db.ts';
import { env } from './backend/src/config/env.ts';
import { checkFlaskHealth } from './backend/src/services/flaskClient.ts';
import { seedInitialContent } from './backend/src/utils/seedData.ts';

let flaskProcess: ChildProcess | null = null;

async function startFlaskIfNeeded(): Promise<void> {
  const existing = await checkFlaskHealth();
  if (existing.status === 'connected') {
    console.log('[WealthWise] Flask recommendation service already reachable at', env.flaskServiceUrl);
    return;
  }

  const venvPython =
    process.platform === 'win32'
      ? path.resolve(process.cwd(), 'recommendation-service', '.venv', 'Scripts', 'python.exe')
      : path.resolve(process.cwd(), 'recommendation-service', '.venv', 'bin', 'python');
  const fallbackPython = process.platform === 'win32' ? 'python' : 'python3';
  const pythonBin = fs.existsSync(venvPython) ? venvPython : fallbackPython;
  const scriptPath = path.resolve(process.cwd(), 'recommendation-service', 'run.py');

  if (!fs.existsSync(scriptPath)) {
    console.warn('[WealthWise] Flask script not found at', scriptPath);
    return;
  }

  flaskProcess = spawn(pythonBin, [scriptPath], {
    cwd: path.resolve(process.cwd(), 'recommendation-service'),
    env: {
      ...process.env,
      FLASK_PORT: String(env.flaskPort),
      FLASK_HOST: '127.0.0.1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  flaskProcess.stdout?.on('data', (chunk) => {
    const line = String(chunk).trim();
    if (line) console.log(`[Flask] ${line}`);
  });
  flaskProcess.stderr?.on('data', (chunk) => {
    const line = String(chunk).trim();
    if (line && !line.includes('WARNING: This is a development server')) {
      console.log(`[Flask] ${line}`);
    }
  });

  for (let i = 0; i < 20; i++) {
    const probe = await checkFlaskHealth();
    if (probe.status === 'connected') {
      console.log('[WealthWise] Flask recommendation service ready on port', env.flaskPort);
      return;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  console.warn('[WealthWise] Flask recommendation service did not answer health probe within timeout.');
}

async function bootstrap() {
  const dbUri = await connectDatabase();
  console.log('[WealthWise] MongoDB connected:', dbUri.startsWith('mongodb://127.0.0.1') ? 'local MongoDB' : 'configured URI');

  await seedInitialContent();
  await startFlaskIfNeeded();

  const rootApp = express();
  const apiApp = createApiApp();
  rootApp.use(apiApp);

  if (env.nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    rootApp.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    rootApp.use(express.static(distDir));
    rootApp.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = rootApp.listen(env.port, '0.0.0.0', () => {
    console.log(`[WealthWise] Express + React server listening on http://0.0.0.0:${env.port}`);
  });

  const shutdown = async () => {
    server.close();
    if (flaskProcess && !flaskProcess.killed) {
      flaskProcess.kill('SIGTERM');
    }
    await disconnectDatabase();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[WealthWise] Startup failed:', err);
  process.exit(1);
});
