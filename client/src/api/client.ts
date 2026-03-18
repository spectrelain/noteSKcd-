import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export interface Node {
  _id: string;
  title: string;
  content: string;
  number: number | null;
  imageUrl: string | null;
  canvasId: string;
  projectId: string;
  position: { x: number; y: number };
  createdAt: string;
  updatedAt: string;
}

export interface Canvas {
  _id: string;
  name: string;
  projectId: string;
  nodeIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Backlink {
  _id: string;
  fromNodeId: string | Node;
  toNodeId: string | Node;
  projectId: string;
  createdAt: string;
}

const api = {
  // Projects
  getProjects: () => axios.get<Project[]>('/projects'),
  getProject: (id: string) => axios.get<Project>(`/projects/${id}`),
  createProject: (data: { name: string; description?: string }) =>
    axios.post<Project>('/projects', data),
  updateProject: (id: string, data: Partial<Project>) =>
    axios.put<Project>(`/projects/${id}`, data),
  deleteProject: (id: string) => axios.delete(`/projects/${id}`),

  // Canvases
  getCanvases: (projectId: string) =>
    axios.get<Canvas[]>(`/canvases/project/${projectId}`),
  getCanvas: (id: string) => axios.get<Canvas>(`/canvases/${id}`),
  createCanvas: (data: { name: string; projectId: string }) =>
    axios.post<Canvas>('/canvases', data),
  updateCanvas: (id: string, data: Partial<Canvas>) =>
    axios.put<Canvas>(`/canvases/${id}`, data),
  deleteCanvas: (id: string) => axios.delete(`/canvases/${id}`),

  // Nodes
  getNodes: (canvasId: string) =>
    axios.get<Node[]>(`/nodes/canvas/${canvasId}`),
  getNode: (id: string) => axios.get<Node>(`/nodes/${id}`),
  createNode: (data: Partial<Node>) => axios.post<Node>('/nodes', data),
  updateNode: (id: string, data: Partial<Node>) =>
    axios.put<Node>(`/nodes/${id}`, data),
  deleteNode: (id: string) => axios.delete(`/nodes/${id}`),
  bulkCreateNodes: (data: {
    nodes: Partial<Node>[];
    canvasId: string;
    projectId: string;
  }) => axios.post<Node[]>('/nodes/bulk', data),

  // Backlinks
  getBacklinks: (projectId: string) =>
    axios.get<Backlink[]>(`/backlinks/project/${projectId}`),
  getNodeBacklinks: (nodeId: string) =>
    axios.get<Backlink[]>(`/backlinks/node/${nodeId}`),
  createBacklink: (data: {
    fromNodeId: string;
    toNodeId: string;
    projectId: string;
  }) => axios.post<Backlink>('/backlinks', data),
  deleteBacklink: (id: string) => axios.delete(`/backlinks/${id}`),
};

export default api;

