import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import CanvasView from './components/CanvasView';
import NodeEditor from './components/NodeEditor';
import ProjectSelector from './components/ProjectSelector';
import { Project } from './api/client';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

axios.defaults.baseURL = API_BASE_URL;

function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await axios.get('/projects');
      setProjects(response.data);
      if (response.data.length > 0 && !selectedProject) {
        setSelectedProject(response.data[0]._id);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
      // Create default project if none exists
      createDefaultProject();
    } finally {
      setLoading(false);
    }
  };

  const createDefaultProject = async () => {
    try {
      const response = await axios.post('/projects', {
        name: 'Default Project',
        description: 'Default knowledge canvas project'
      });
      setProjects([response.data]);
      setSelectedProject(response.data._id);
    } catch (error) {
      console.error('Error creating default project:', error);
    }
  };

  if (loading) {
    return <div className="retro-container" style={{ padding: '20px' }}>Loading...</div>;
  }

  return (
    <Router>
      <div className="App retro-container">
        <Routes>
          <Route path="/" element={
            <ProjectSelector
              projects={projects}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
              onCreateProject={loadProjects}
            />
          } />
          <Route path="/canvas/:canvasId" element={
            selectedProject ? (
              <CanvasView projectId={selectedProject} />
            ) : (
              <Navigate to="/" replace />
            )
          } />
          <Route path="/node/:nodeId" element={<NodeEditor />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

