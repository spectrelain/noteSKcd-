const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  number: {
    type: Number,
    default: null,
  },
  imageUrl: {
    type: String,
    default: null,
  },
  canvasId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Canvas',
    required: true,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

nodeSchema.index({ canvasId: 1 });
nodeSchema.index({ projectId: 1 });
nodeSchema.index({ number: 1 });

module.exports = mongoose.model('Node', nodeSchema);

