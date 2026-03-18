import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api, { Node, Backlink } from '../api/client';
import './NodeEditor.css';

const NodeEditor: React.FC = () => {
  const { nodeId } = useParams<{ nodeId: string }>();
  const navigate = useNavigate();
  const [node, setNode] = useState<Node | null>(null);
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [backlinks, setBacklinks] = useState<Backlink[]>([]);

  useEffect(() => {
    if (nodeId) {
      loadNode();
      loadBacklinks();
    }
  }, [nodeId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        navigate(-1);
      } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [content, node]);

  const loadNode = async () => {
    if (!nodeId) return;
    try {
      const response = await api.getNode(nodeId);
      setNode(response.data);
      setContent(response.data.content);
    } catch (error) {
      console.error('Error loading node:', error);
    }
  };

  const loadBacklinks = async () => {
    if (!nodeId) return;
    try {
      const response = await api.getNodeBacklinks(nodeId);
      setBacklinks(response.data);
    } catch (error) {
      console.error('Error loading backlinks:', error);
    }
  };

  const handleSave = async () => {
    if (!nodeId) return;
    setIsSaving(true);
    try {
      // Parse content to update title and number if needed
      const lines = content.split('\n');
      const numberPattern = /^\((\d+)\)/;
      const firstLine = lines[0] || '';
      const numberMatch = firstLine.match(numberPattern);
      
      const updateData: any = {
        content,
      };

      if (numberMatch) {
        updateData.number = parseInt(numberMatch[1]);
        const titleText = firstLine.replace(numberPattern, '').trim();
        if (titleText) {
          updateData.title = titleText.split('\n')[0].substring(0, 100);
        }
      }

      await api.updateNode(nodeId, updateData);
      await loadNode();
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving node:', error);
      alert('Error saving node');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRenumber = async (oldNumber: number, newNumber: number) => {
    if (!node || !content || !nodeId) return;
    
    const updatedContent = content.replace(
      new RegExp(`^\\(${oldNumber}\\)`, 'm'),
      `(${newNumber})`
    );
    setContent(updatedContent);
    
    // Update node number immediately
    try {
      await api.updateNode(nodeId, {
        number: newNumber,
        content: updatedContent,
      });
      await loadNode();
    } catch (error) {
      console.error('Error updating node number:', error);
    }
  };

  const getLinkedNodes = () => {
    return backlinks.map((link) => {
      let linkedNodeId: string;
      let linkedNode: Node | null = null;
      
      if (typeof link.fromNodeId === 'object') {
        if (link.fromNodeId._id === nodeId) {
          linkedNodeId = typeof link.toNodeId === 'object' ? link.toNodeId._id : link.toNodeId;
          linkedNode = typeof link.toNodeId === 'object' ? link.toNodeId : null;
        } else {
          linkedNodeId = link.fromNodeId._id;
          linkedNode = link.fromNodeId;
        }
      } else {
        if (link.fromNodeId === nodeId) {
          linkedNodeId = typeof link.toNodeId === 'object' ? link.toNodeId._id : link.toNodeId;
          linkedNode = typeof link.toNodeId === 'object' ? link.toNodeId : null;
        } else {
          linkedNodeId = link.fromNodeId;
          linkedNode = null;
        }
      }

      return { id: linkedNodeId, node: linkedNode };
    });
  };

  if (!node) {
    return <div className="node-editor">Loading...</div>;
  }

  return (
    <div className="node-editor">
      <div className="node-editor-header">
        <h1 className="retro-title">
          {node.number && `(${node.number}) `}
          {node.title}
        </h1>
        <div className="editor-actions">
          {isEditing ? (
            <>
              <button
                className="retro-button"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save (Ctrl+S)'}
              </button>
              <button
                className="retro-button"
                onClick={() => {
                  setIsEditing(false);
                  setContent(node.content);
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              className="retro-button"
              onClick={() => setIsEditing(true)}
            >
              Edit
            </button>
          )}
          <button className="retro-button" onClick={() => navigate(-1)}>
            Back (Esc)
          </button>
        </div>
      </div>

      <div className="node-editor-content">
        {isEditing ? (
          <div className="editor-section">
            <textarea
              className="retro-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Edit node content..."
            />
            {node.number && (
              <div className="renumber-controls">
                <label>Renumber:</label>
                <input
                  type="number"
                  className="retro-input"
                  value={node.number}
                  onChange={(e) => {
                    const newNumber = parseInt(e.target.value);
                    if (!isNaN(newNumber)) {
                      handleRenumber(node.number!, newNumber);
                    }
                  }}
                  style={{ width: '80px', marginLeft: '8px' }}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="preview-section">
            <div className="markdown-preview">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          </div>
        )}

        {backlinks.length > 0 && (
          <div className="backlinks-section">
            <h3 className="retro-title">Backlinks</h3>
            <div className="backlinks-list">
              {getLinkedNodes().map((linked) => (
                <div
                  key={linked.id}
                  className="backlink-item retro-card"
                  onClick={() => navigate(`/node/${linked.id}`)}
                >
                  {linked.node && typeof linked.node === 'object' ? (
                    <>
                      <div className="backlink-title">
                        {linked.node.number && `(${linked.node.number}) `}
                        {linked.node.title}
                      </div>
                      <div className="backlink-preview">
                        {linked.node.content.substring(0, 150)}...
                      </div>
                    </>
                  ) : (
                    <div>Node {linked.id}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NodeEditor;

