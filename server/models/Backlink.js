const mongoose = require('mongoose');

const backlinkSchema = new mongoose.Schema({
  fromNodeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Node',
    required: true,
  },
  toNodeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Node',
    required: true,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

backlinkSchema.index({ fromNodeId: 1 });
backlinkSchema.index({ toNodeId: 1 });
backlinkSchema.index({ projectId: 1 });
backlinkSchema.index({ fromNodeId: 1, toNodeId: 1 }, { unique: true });

module.exports = mongoose.model('Backlink', backlinkSchema);

