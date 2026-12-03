import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.ts';

let memoryServer: MongoMemoryServer | null = null;

export async function connectDatabase(): Promise<string> {
  if (mongoose.connection.readyState === 1) {
    return env.mongodbUri || 'connected';
  }

  if (env.mongodbUri) {
    await mongoose.connect(env.mongodbUri);
    return env.mongodbUri;
  }

  if (process.env.USE_EPHEMERAL_DB === 'true') {
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'wealthwise_test',
      },
    });
    const uri = memoryServer.getUri('wealthwise_test');
    await mongoose.connect(uri);
    return uri;
  }

  // Fallback for preview/local environments without external MongoDB:
  // Spin up an embedded MongoDB daemon backed by a local directory for persistence.
  const dbPath = path.resolve(process.cwd(), '.data', 'mongodb');
  fs.mkdirSync(dbPath, { recursive: true });

  try {
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
        dbName: 'wealthwise',
      },
    });
  } catch {
    // If lockfile or wiredTiger directory had an unclean shutdown, fall back to clean ephemeral instance
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'wealthwise',
      },
    });
  }

  const uri = memoryServer.getUri('wealthwise');
  await mongoose.connect(uri);
  return uri;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function getDatabaseStatus(): 'connected' | 'connecting' | 'disconnected' {
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    default:
      return 'disconnected';
  }
}
