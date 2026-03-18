import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { Project } from '../api/client';
import './ProjectSelector.css';

interface ProjectSelectorProps {
  projects: Project[];
  selectedProject: string | null;
  onSelectProject: (projectId: string) => void;
  onCreateProject: () => void;
}

const ProjectSelector: React.FC<ProjectSelectorProps> = ({
  projects,
  selectedProject,
  onSelectProject,
  onCreateProject,
}) => {
  const navigate = useNavigate();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createProject({
        name: projectName,
        description: projectDesc,
      });
      setProjectName('');
      setProjectDesc('');
      setShowCreateForm(false);
      onCreateProject();
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const handleSelectProject = async (projectId: string) => {
    onSelectProject(projectId);
    // Get or create default canvas
    try {
      const canvases = await api.getCanvases(projectId);
      if (canvases.data.length > 0) {
        navigate(`/canvas/${canvases.data[0]._id}`);
      } else {
        // Create default canvas
        const canvas = await api.createCanvas({
          name: 'Main Canvas',
          projectId,
        });
        navigate(`/canvas/${canvas.data._id}`);
      }
    } catch (error) {
      console.error('Error loading canvas:', error);
    }
  };

  return (
    <div className="project-selector">
      <h1 className="retro-title">noteSK - Knowledge Canvas</h1>
      <div className="projects-list">
        {projects.map((project) => (
          <div
            key={project._id}
            className={`retro-card project-card ${
              selectedProject === project._id ? 'selected' : ''
            }`}
            onClick={() => handleSelectProject(project._id)}
          >
            <h2>{project.name}</h2>
            <p>{project.description || 'No description'}</p>
          </div>
        ))}
      </div>
      {!showCreateForm ? (
        <button
          className="retro-button"
          onClick={() => setShowCreateForm(true)}
        >
          + New Project
        </button>
      ) : (
        <form onSubmit={handleCreateProject} className="create-project-form">
          <input
            type="text"
            className="retro-input"
            placeholder="Project name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            required
          />
          <textarea
            className="retro-textarea"
            placeholder="Description (optional)"
            value={projectDesc}
            onChange={(e) => setProjectDesc(e.target.value)}
            rows={3}
          />
          <div>
            <button type="submit" className="retro-button">
              Create
            </button>
            <button
              type="button"
              className="retro-button"
              onClick={() => {
                setShowCreateForm(false);
                setProjectName('');
                setProjectDesc('');
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ProjectSelector;

