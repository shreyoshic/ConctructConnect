
import { useEffect, useState } from 'react';

import API_BASE_URL from '../api/api';

const API = `${API_BASE_URL}/api/projects`;

function Projects() {
  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [applicationMessage, setApplicationMessage] = useState('');
const [applicationStatus, setApplicationStatus] = useState('');
const [sendingApplication, setSendingApplication] = useState(false);

const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

  const [newProject, setNewProject] = useState({
    title: '',
    location: '',
    workers: '',
    type: 'Contract',
    description: '',
    start_date: ''
  });

  const token = localStorage.getItem('token');

  async function loadProjects() {
    try {
      const response = await fetch(API, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load projects');
      }

      setProjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  function handleChange(e) {
    setNewProject({
      ...newProject,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newProject.title,
          location: newProject.location,
          description: newProject.description,
          project_type: newProject.type,
          requirements: newProject.workers,
          start_date: newProject.start_date || null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not publish project');
      }

      setNewProject({
        title: '',
        location: '',
        workers: '',
        type: 'Contract',
        description: '',
        start_date: ''
      });

      setShowForm(false);
      await loadProjects();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleApply() {
  if (!selectedProject) return;

  setSendingApplication(true);
  setApplicationStatus('');

  try {
    const response = await fetch(`${API_BASE_URL}/api/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        receiver_id: selectedProject.posted_by,
        project_id: selectedProject.project_id,
        message: applicationMessage
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not send application');
    }

    setApplicationStatus('Application sent successfully!');
    setApplicationMessage('');
  } catch (err) {
    setApplicationStatus(err.message);
  } finally {
    setSendingApplication(false);
  }
}

  return (
    <div className="projects-page">
      <div className="projects-heading">
        <div>
          <h1>Explore Projects</h1>
          <p>Find construction opportunities and connect with clients.</p>
        </div>

        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Close Form' : 'Post a Project'}
        </button>
      </div>

      {showForm && (
        <form className="project-form" onSubmit={handleSubmit}>
          <h2>Post a New Project</h2>

          <input
            name="title"
            placeholder="Project Title"
            value={newProject.title}
            onChange={handleChange}
            required
          />

          <input
            name="location"
            placeholder="Location"
            value={newProject.location}
            onChange={handleChange}
            required
          />

          <input
            name="workers"
            placeholder="Workers Required"
            value={newProject.workers}
            onChange={handleChange}
          />

          <select name="type" value={newProject.type} onChange={handleChange}>
            <option>Contract</option>
            <option>Full-time</option>
            <option>Part-time</option>
          </select>

          <label>Start Date</label>
          <input
            type="date"
            name="start_date"
            value={newProject.start_date}
            onChange={handleChange}
          />

          <textarea
            name="description"
            placeholder="Project Description"
            value={newProject.description}
            onChange={handleChange}
            required
          />

          <button type="submit">Publish Project</button>
        </form>
      )}

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p>Loading projects...</p>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <div className="project-card" key={project.project_id}>
              <span className="project-type">
                {project.project_type || 'Project'}
              </span>

              <h3>{project.title}</h3>
              <p>{project.posted_by_name}</p>

              <div className="project-details">
                <p>📍 {project.location}</p>
                <p>👷 {project.requirements || 'Requirements not specified'}</p>
                <p>Status: {project.status}</p>
              </div>

              <button onClick={() => setSelectedProject(project)}>
                View Details
              </button>
            </div>
          ))}

          {projects.length === 0 && (
            <p>No projects available yet.</p>
          )}
        </div>
      )}

      {selectedProject && (
        <div className="project-modal">
          <div className="project-modal-content">
            <button
              className="modal-close"
              onClick={() => setSelectedProject(null)}
            >
              ✕
            </button>

            <h2>{selectedProject.title}</h2>
            <p><strong>Posted by:</strong> {selectedProject.posted_by_name}</p>
            <p><strong>Location:</strong> {selectedProject.location}</p>
            <p><strong>Requirements:</strong> {selectedProject.requirements || 'Not specified'}</p>
            <p><strong>Type:</strong> {selectedProject.project_type || 'Not specified'}</p>
            <p><strong>Status:</strong> {selectedProject.status}</p>
            <p>{selectedProject.description}</p>

{['worker', 'engineer'].includes(currentUser?.role) &&
  Number(currentUser?.user_id) !== Number(selectedProject.posted_by) &&
  selectedProject.status === 'open' && (
    <div className="application-section">
      <h3>Interested in this Project?</h3>

      <textarea
        placeholder="Write a short application message (optional)"
        value={applicationMessage}
        onChange={(e) => setApplicationMessage(e.target.value)}
      />

      <button
        onClick={handleApply}
        disabled={sendingApplication}
      >
        {sendingApplication ? 'Sending...' : 'Apply Now'}
      </button>

      {applicationStatus && (
        <p>{applicationStatus}</p>
      )}
    </div>
  )}

<button onClick={() => setSelectedProject(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
