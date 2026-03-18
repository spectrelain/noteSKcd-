const express = require('express');
const router = express.Router();
const Backlink = require('../models/Backlink');

// Get all backlinks for a node
router.get('/node/:nodeId', async (req, res) => {
  try {
    const backlinks = await Backlink.find({
      $or: [
        { fromNodeId: req.params.nodeId },
        { toNodeId: req.params.nodeId }
      ]
    }).populate('fromNodeId').populate('toNodeId');
    res.json(backlinks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all backlinks for a project (global backlinks)
router.get('/project/:projectId', async (req, res) => {
  try {
    const backlinks = await Backlink.find({ projectId: req.params.projectId })
      .populate('fromNodeId')
      .populate('toNodeId');
    res.json(backlinks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a backlink
router.post('/', async (req, res) => {
  try {
    const { fromNodeId, toNodeId, projectId } = req.body;
    
    // Check if backlink already exists
    const existing = await Backlink.findOne({ fromNodeId, toNodeId });
    if (existing) {
      return res.status(400).json({ error: 'Backlink already exists' });
    }
    
    const backlink = new Backlink({ fromNodeId, toNodeId, projectId });
    await backlink.save();
    res.status(201).json(backlink);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete a backlink
router.delete('/:id', async (req, res) => {
  try {
    const backlink = await Backlink.findByIdAndDelete(req.params.id);
    if (!backlink) {
      return res.status(404).json({ error: 'Backlink not found' });
    }
    res.json({ message: 'Backlink deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

