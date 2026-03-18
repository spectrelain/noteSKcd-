import React, { useState } from 'react';
import api from '../api/client';
import './MarkdownUploader.css';

interface MarkdownUploaderProps {
  canvasId: string;
  projectId: string;
  onUploadComplete: () => void;
}

const MarkdownUploader: React.FC<MarkdownUploaderProps> = ({
  canvasId,
  projectId,
  onUploadComplete,
}) => {
  const [markdown, setMarkdown] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const parseMarkdown = (md: string) => {
    const nodes: any[] = [];
    const lines = md.split('\n');
    
    let currentNode = null;
    let currentContent: string[] = [];
    let nodeNumber: number | null = null;
    let imageUrl: string | null = null;
    let title: string | null = null;
    
    const numberPattern = /^\((\d+)\)/;
    const imagePattern = /!\[([^\]]*)\]\(([^)]+)\)/;
    const headerPattern = /^#{1,6}\s+(.+)$/;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      const numberMatch = line.match(numberPattern);
      if (numberMatch) {
        if (currentNode) {
          nodes.push({
            number: nodeNumber,
            title: title || `Node ${nodeNumber || nodes.length + 1}`,
            content: currentContent.join('\n').trim(),
            imageUrl: imageUrl,
            position: {
              x: (nodes.length % 5) * 220,
              y: Math.floor(nodes.length / 5) * 180,
            },
          });
        }
        
        nodeNumber = parseInt(numberMatch[1]);
        currentContent = [line];
        imageUrl = null;
        title = null;
        
        const imgMatch = line.match(imagePattern);
        if (imgMatch) {
          imageUrl = imgMatch[2];
        }
        
        const titleText = line.replace(numberPattern, '').trim();
        if (titleText && !imagePattern.test(titleText)) {
          title = titleText;
        }
        
        currentNode = { number: nodeNumber };
        continue;
      }
      
      const headerMatch = line.match(headerPattern);
      if (headerMatch && !currentNode) {
        title = headerMatch[1];
        continue;
      }
      
      const imgMatch = line.match(imagePattern);
      if (imgMatch && currentNode) {
        imageUrl = imgMatch[2];
        if (!title) {
          title = imgMatch[1] || `Node ${nodeNumber}`;
        }
      }
      
      if (currentNode) {
        currentContent.push(line);
      } else if (line.trim()) {
        currentContent.push(line);
      }
    }
    
    if (currentNode || currentContent.length > 0) {
      nodes.push({
        number: nodeNumber,
        title: title || `Node ${nodeNumber || nodes.length + 1}`,
        content: currentContent.join('\n').trim(),
        imageUrl: imageUrl,
        position: {
          x: (nodes.length % 5) * 220,
          y: Math.floor(nodes.length / 5) * 180,
        },
      });
    }
    
    return nodes;
  };

  const handlePaste = async () => {
    if (!markdown.trim()) return;
    
    setIsUploading(true);
    try {
      const parsedNodes = parseMarkdown(markdown);
      
      if (parsedNodes.length > 0) {
        await api.bulkCreateNodes({
          nodes: parsedNodes.map((node) => ({
            ...node,
            canvasId,
            projectId,
          })),
          canvasId,
          projectId,
        });
        
        setMarkdown('');
        setShowEditor(false);
        onUploadComplete();
      }
    } catch (error) {
      console.error('Error uploading markdown:', error);
      alert('Error parsing/uploading markdown');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      setMarkdown(content);
      setShowEditor(true);
    };
    reader.readAsText(file);
  };

  return (
    <div className="markdown-uploader">
      {!showEditor ? (
        <>
          <input
            type="file"
            accept=".md,.markdown,.txt"
            onChange={handleFileUpload}
            id="file-upload"
            style={{ display: 'none' }}
          />
          <label htmlFor="file-upload" className="retro-button">
            Upload Markdown
          </label>
          <button
            className="retro-button"
            onClick={() => setShowEditor(true)}
          >
            Paste Markdown
          </button>
        </>
      ) : (
        <div className="markdown-editor-modal">
          <div className="markdown-editor-content">
            <h3>Paste or Edit Markdown</h3>
            <textarea
              className="retro-textarea"
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              placeholder="Paste your markdown here...&#10;&#10;Example:&#10;(1) First node with some content&#10;(2) Second node ![image](url)&#10;# Header node"
              rows={15}
            />
            <div className="editor-actions">
              <button
                className="retro-button"
                onClick={handlePaste}
                disabled={isUploading || !markdown.trim()}
              >
                {isUploading ? 'Processing...' : 'Parse & Create Nodes'}
              </button>
              <button
                className="retro-button"
                onClick={() => {
                  setShowEditor(false);
                  setMarkdown('');
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarkdownUploader;

