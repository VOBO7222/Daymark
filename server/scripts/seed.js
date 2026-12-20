import mongoose from 'mongoose';
import { config } from '../src/config.js';
import { initializeDemo } from '../src/services/seed.js';

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
  const created = await initializeDemo();
  console.log(created ? 'Created demo tasks.' : 'Demo was already initialized. Nothing changed.');
} catch (err) {
  console.error(`Seed failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
