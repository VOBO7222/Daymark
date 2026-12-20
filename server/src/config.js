import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

try {
  process.loadEnvFile(path.join(root, '.env'));
} catch {
  // .env is optional; defaults below apply.
}

export const config = {
  port: Number(process.env.PORT) || 5050,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/daymark',
  seedDemo: process.env.SEED_DEMO !== 'false',
  clientDist: path.join(root, 'client', 'dist'),
};
