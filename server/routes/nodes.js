const express = require('express');
const router = express.Router();
const Node = require('../models/Node');
const Canvas = require('../models/Canvas');

// Get all nodes for a canvas
router.get('/canvas/:canvasId', async (req, res) => {
  try {
    const nodes = await Node.find({ canvasId: req.params.canvasId });
    res.json(nodes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single node
router.get('/:id', async (req, res) => {
  try {
    const node = await Node.findById(req.params.id);
    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }
    res.json(node);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a node
router.post('/', async (req, res) => {
  try {
    const node = new Node(req.body);
    await node.save();
    
    // Add node to canvas
    await Canvas.findByIdAndUpdate(node.canvasId, {
      $addToSet: { nodeIds: node._id }
    });
    
    res.status(201).json(node);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update a node
router.put('/:id', async (req, res) => {
  try {
    const node = await Node.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }
    res.json(node);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete a node
router.delete('/:id', async (req, res) => {
  try {
    const node = await Node.findByIdAndDelete(req.params.id);
    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }
    
    // Remove node from canvas
    await Canvas.findByIdAndUpdate(node.canvasId, {
      $pull: { nodeIds: node._id }
    });
    
    res.json({ message: 'Node deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk create nodes from parsed Markdown
router.post('/bulk', async (req, res) => {
  try {
    const { nodes, canvasId, projectId } = req.body;
    const createdNodes = [];
    
    for (const nodeData of nodes) {
      const node = new Node({
        ...nodeData,
        canvasId,
        projectId,
      });
      await node.save();
      createdNodes.push(node);
      
      // Add node to canvas
      await Canvas.findByIdAndUpdate(canvasId, {
        $addToSet: { nodeIds: node._id }
      });
    }
    
    res.status(201).json(createdNodes);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;

