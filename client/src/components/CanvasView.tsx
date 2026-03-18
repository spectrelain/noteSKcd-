import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Stage, Layer, Group, Rect, Text, Image as KonvaImage, Line } from 'react-konva';
import api, { Node, Canvas, Backlink } from '../api/client';
import MarkdownUploader from './MarkdownUploader';
import MacroCommand from './MacroCommand';
import './CanvasView.css';

interface CanvasViewProps {
  projectId: string;
}

const CanvasView: React.FC<CanvasViewProps> = ({ projectId }) => {
  const { canvasId } = useParams<{ canvasId: string }>();
  const navigate = useNavigate();
  const [canvas, setCanvas] = useState<Canvas | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [backlinks, setBacklinks] = useState<Backlink[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [showMacro, setShowMacro] = useState(false);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const stageRef = useRef<any>(null);
  const imageCache = useRef<Map<string, HTMLImageElement>>(new Map());

  useEffect(() => {
    if (canvasId) {
      loadCanvas();
      loadBacklinks();
    }
  }, [canvasId, projectId]);

  useEffect(() => {
    if (canvasId) {
      loadNodes();
    }
  }, [canvasId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Open macro command with '/' key (but not when typing in an input)
      if (e.key === '/' && !showMacro && 
          document.activeElement?.tagName !== 'INPUT' && 
          document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setShowMacro(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showMacro]);

  const loadCanvas = async () => {
    if (!canvasId) return;
    try {
      const response = await api.getCanvas(canvasId);
      setCanvas(response.data);
    } catch (error) {
      console.error('Error loading canvas:', error);
    }
  };

  const loadNodes = async () => {
    if (!canvasId) return;
    try {
      const response = await api.getNodes(canvasId);
      setNodes(response.data);
    } catch (error) {
      console.error('Error loading nodes:', error);
    }
  };

  const loadBacklinks = async () => {
    try {
      const response = await api.getBacklinks(projectId);
      setBacklinks(response.data);
    } catch (error) {
      console.error('Error loading backlinks:', error);
    }
  };

  const handleNodeClick = (nodeId: string) => {
    navigate(`/node/${nodeId}`);
  };

  const handleNodeDrag = (nodeId: string, newPos: { x: number; y: number }) => {
    setNodes((prev) =>
      prev.map((node) =>
        node._id === nodeId ? { ...node, position: newPos } : node
      )
    );
  };

  const handleNodeDragEnd = async (nodeId: string) => {
    const node = nodes.find((n) => n._id === nodeId);
    if (node) {
      try {
        await api.updateNode(nodeId, { position: node.position });
      } catch (error) {
        console.error('Error updating node position:', error);
      }
    }
    setDraggingNode(null);
  };

  const loadImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      if (imageCache.current.has(url)) {
        resolve(imageCache.current.get(url)!);
        return;
      }
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imageCache.current.set(url, img);
        resolve(img);
      };
      img.onerror = reject;
      img.src = url;
    });
  };

  const getConnectedNodes = (nodeId: string): string[] => {
    return backlinks
      .filter(
        (link) =>
          (typeof link.fromNodeId === 'object' && link.fromNodeId._id === nodeId) ||
          (typeof link.toNodeId === 'object' && link.toNodeId._id === nodeId) ||
          (typeof link.fromNodeId === 'string' && link.fromNodeId === nodeId) ||
          (typeof link.toNodeId === 'string' && link.toNodeId === nodeId)
      )
      .map((link) => {
        if (typeof link.fromNodeId === 'object') {
          const toId = typeof link.toNodeId === 'object' ? link.toNodeId._id : link.toNodeId;
          return link.fromNodeId._id === nodeId ? toId : link.fromNodeId._id;
        }
        const toId = typeof link.toNodeId === 'object' ? link.toNodeId._id : link.toNodeId;
        return link.fromNodeId === nodeId ? toId : link.fromNodeId;
      });
  };

  const getNodePosition = (nodeId: string) => {
    const node = nodes.find((n) => n._id === nodeId);
    return node ? node.position : { x: 0, y: 0 };
  };

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const stage = e.target.getStage();
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    const newScale = e.evt.deltaY > 0 ? oldScale * 0.9 : oldScale * 1.1;
    setStageScale(newScale);
    setStagePos({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  return (
    <div className="canvas-view">
      <div className="canvas-header">
        <h2 className="retro-title">{canvas?.name || 'Canvas'}</h2>
        <div className="canvas-controls">
          <MarkdownUploader
            canvasId={canvasId!}
            projectId={projectId}
            onUploadComplete={loadNodes}
          />
          <button
            className="retro-button"
            onClick={() => setShowMacro(true)}
            title="Press '/' to open macro command"
          >
            Link Nodes (/) 
          </button>
          <button
            className="retro-button"
            onClick={() => navigate('/')}
          >
            Back to Projects
          </button>
        </div>
      </div>
      <div className="canvas-container">
        <Stage
          width={window.innerWidth}
          height={window.innerHeight - 100}
          onWheel={handleWheel}
          ref={stageRef}
          scaleX={stageScale}
          scaleY={stageScale}
          x={stagePos.x}
          y={stagePos.y}
          draggable
          onDragEnd={(e) => {
            setStagePos({ x: e.target.x(), y: e.target.y() });
          }}
        >
          <Layer>
            {/* Render backlinks */}
            {backlinks.map((link) => {
              const fromId =
                typeof link.fromNodeId === 'object'
                  ? link.fromNodeId._id
                  : link.fromNodeId;
              const toId =
                typeof link.toNodeId === 'object'
                  ? link.toNodeId._id
                  : link.toNodeId;
              
              // Only show links for nodes on this canvas
              if (!nodes.find((n) => n._id === fromId) || !nodes.find((n) => n._id === toId)) {
                return null;
              }

              const fromPos = getNodePosition(fromId);
              const toPos = getNodePosition(toId);

              return (
                <Line
                  key={link._id}
                  points={[
                    fromPos.x + 100,
                    fromPos.y + 50,
                    toPos.x + 100,
                    toPos.y + 50,
                  ]}
                  stroke="#4a9eff"
                  strokeWidth={2}
                  dash={[5, 5]}
                />
              );
            })}

            {/* Render nodes */}
            {nodes.map((node) => (
              <NodeComponent
                key={node._id}
                node={node}
                isSelected={selectedNode === node._id}
                onClick={() => handleNodeClick(node._id)}
                onDragStart={() => setDraggingNode(node._id)}
                onDrag={(e) => {
                  const newPos = {
                    x: e.target.x(),
                    y: e.target.y(),
                  };
                  handleNodeDrag(node._id, newPos);
                }}
                onDragEnd={() => handleNodeDragEnd(node._id)}
                loadImage={loadImage}
              />
            ))}
          </Layer>
        </Stage>
      </div>
      {showMacro && (
        <MacroCommand
          nodes={nodes}
          projectId={projectId}
          onClose={() => setShowMacro(false)}
          onLinkCreated={loadBacklinks}
        />
      )}
    </div>
  );
};

interface NodeComponentProps {
  node: Node;
  isSelected: boolean;
  onClick: () => void;
  onDragStart: () => void;
  onDrag: (e: any) => void;
  onDragEnd: () => void;
  loadImage: (url: string) => Promise<HTMLImageElement>;
}

const NodeComponent: React.FC<NodeComponentProps> = ({
  node,
  isSelected,
  onClick,
  onDragStart,
  onDrag,
  onDragEnd,
  loadImage,
}) => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (node.imageUrl && !imageError) {
      loadImage(node.imageUrl)
        .then(setImage)
        .catch(() => setImageError(true));
    }
  }, [node.imageUrl, loadImage, imageError]);

  const nodeWidth = 200;
  const nodeHeight = image ? 150 : 100;
  const imageHeight = image ? 80 : 0;

  return (
    <Group
      x={node.position.x}
      y={node.position.y}
      draggable
      onDragStart={onDragStart}
      onDragMove={onDrag}
      onDragEnd={onDragEnd}
      onClick={onClick}
      onTap={onClick}
    >
      <Rect
        width={nodeWidth}
        height={nodeHeight}
        fill={isSelected ? '#3d3d3d' : '#2d2d2d'}
        stroke={isSelected ? '#ffd700' : '#4a4a4a'}
        strokeWidth={isSelected ? 3 : 2}
        cornerRadius={4}
      />
      {image && (
        <KonvaImage
          image={image}
          x={10}
          y={10}
          width={nodeWidth - 20}
          height={imageHeight}
          listening={false}
        />
      )}
      <Text
        text={node.number ? `(${node.number}) ${node.title}` : node.title}
        x={10}
        y={imageHeight + 15}
        width={nodeWidth - 20}
        fontSize={14}
        fontFamily="Courier New"
        fill="#d4d4d4"
        listening={false}
        wrap="word"
      />
    </Group>
  );
};

export default CanvasView;

