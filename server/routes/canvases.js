const express = require('express');
const router = express.Router();
const Canvas = require('../models/Canvas');
const Node = require('../models/Node');

// Get all canvases for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    const canvases = await Canvas.find({ projectId: req.params.projectId });
    res.json(canvases);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single canvas with nodes
router.get('/:id', async (req, res) => {
  try {
    const canvas = await Canvas.findById(req.params.id).populate('nodeIds');
    if (!canvas) {
      return res.status(404).json({ error: 'Canvas not found' });
    }
    res.json(canvas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a canvas
router.post('/', async (req, res) => {
  try {
    const canvas = new Canvas(req.body);
    await canvas.save();
    res.status(201).json(canvas);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update a canvas
router.put('/:id', async (req, res) => {
  try {
    const canvas = await Canvas.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!canvas) {
      return res.status(404).json({ error: 'Canvas not found' });
    }
    res.json(canvas);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete a canvas
router.delete('/:id', async (req, res) => {
  try {
    const canvas = await Canvas.findByIdAndDelete(req.params.id);
    if (!canvas) {
      return res.status(404).json({ error: 'Canvas not found' });
    }
    res.json({ message: 'Canvas deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

