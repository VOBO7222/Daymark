import mongoose from 'mongoose';
import { config } from './config.js';
import { createApp } from './app.js';
import { initializeDemo } from './services/seed.js';

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
  console.log('Connected to MongoDB');
  if (config.seedDemo && (await initializeDemo())) console.log('Created demo tasks');
} catch (err) {
  console.error(`Could not connect to MongoDB at ${config.mongoUri}: ${err.message}`);
  process.exit(1);
}

createApp().listen(config.port, () => {
  console.log(`Daymark API listening on http://localhost:${config.port}`);
});
