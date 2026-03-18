const mongoose = require('mongoose');

const canvasSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  nodeIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Node',
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

canvasSchema.index({ projectId: 1 });

module.exports = mongoose.model('Canvas', canvasSchema);

