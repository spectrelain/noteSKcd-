import React, { useState, useEffect, useRef } from 'react';
import api, { Node } from '../api/client';
import './MacroCommand.css';

interface MacroCommandProps {
  nodes: Node[];
  projectId: string;
  onClose: () => void;
  onLinkCreated: () => void;
}

const MacroCommand: React.FC<MacroCommandProps> = ({
  nodes,
  projectId,
  onClose,
  onLinkCreated,
}) => {
  const [command, setCommand] = useState('');
  const [searchResults, setSearchResults] = useState<Node[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [fromNode, setFromNode] = useState<Node | null>(null);
  const [mode, setMode] = useState<'select-from' | 'select-to'>('select-from');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (command.trim()) {
      const query = command.toLowerCase();
      const filtered = nodes.filter(
        (node) =>
          node.title.toLowerCase().includes(query) ||
          node.number?.toString().includes(query) ||
          node.content.toLowerCase().includes(query)
      );
      setSearchResults(filtered.slice(0, 10));
      setSelectedIndex(0);
    } else {
      setSearchResults([]);
    }
  }, [command, nodes]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'Enter' && searchResults.length > 0) {
        handleSelectNode(searchResults[selectedIndex]);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < searchResults.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchResults, selectedIndex, onClose]);

  const handleSelectNode = async (node: Node) => {
    if (mode === 'select-from') {
      setFromNode(node);
      setMode('select-to');
      setCommand('');
      setSearchResults([]);
    } else {
      // Create backlink
      if (fromNode && fromNode._id !== node._id) {
        try {
          await api.createBacklink({
            fromNodeId: fromNode._id,
            toNodeId: node._id,
            projectId,
          });
          onLinkCreated();
          onClose();
        } catch (error: any) {
          if (error.response?.status === 400) {
            alert('Link already exists');
          } else {
            console.error('Error creating backlink:', error);
            alert('Error creating link');
          }
        }
      }
    }
  };

  return (
    <div className="macro-command-overlay" onClick={onClose}>
      <div className="macro-command-modal" onClick={(e) => e.stopPropagation()}>
        <div className="macro-command-header">
          <h3>
            {mode === 'select-from'
              ? 'Select source node (type to search)'
              : `Link from "${fromNode?.title}" to:`}
          </h3>
          <button className="retro-button" onClick={onClose}>
            ×
          </button>
        </div>
        <input
          ref={inputRef}
          type="text"
          className="retro-input macro-input"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="Type to search nodes..."
          autoFocus
        />
        {mode === 'select-to' && (
          <button
            className="retro-button"
            onClick={() => {
              setMode('select-from');
              setFromNode(null);
              setCommand('');
            }}
            style={{ marginTop: '8px' }}
          >
            ← Change source
          </button>
        )}
        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map((node, index) => (
              <div
                key={node._id}
                className={`search-result-item ${
                  index === selectedIndex ? 'selected' : ''
                }`}
                onClick={() => handleSelectNode(node)}
              >
                <div className="result-title">
                  {node.number && `(${node.number}) `}
                  {node.title}
                </div>
                <div className="result-preview">
                  {node.content.substring(0, 100)}...
                </div>
              </div>
            ))}
          </div>
        )}
        {command.trim() && searchResults.length === 0 && (
          <div className="no-results">No nodes found</div>
        )}
      </div>
    </div>
  );
};

export default MacroCommand;

