import mongoose from 'mongoose';

// Small key/value collection. Holds the marker that says the demo data was created.
const metaSchema = new mongoose.Schema({
  _id: String,
  createdAt: { type: Date, default: Date.now },
});

export const Meta = mongoose.model('Meta', metaSchema);
