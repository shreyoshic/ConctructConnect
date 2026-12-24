
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

import API_BASE_URL from '../api/api';

const API = `${API_BASE_URL}/api`;

function WorkerProfile() {
  const { id } = useParams();

  const [worker, setWorker] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    async function loadData() {
      try {
        if (!token) {
          throw new Error('Please log in to view this profile.');
        }

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [profileResponse, projectResponse] = await Promise.all([
          fetch(`${API}/profiles`, { headers }),
          fetch(`${API}/projects`, { headers })
        ]);

        const profileData = await profileResponse.json();
        const projectData = await projectResponse.json();

        if (!profileResponse.ok) {
          throw new Error(profileData.message || 'Could not load profile');
        }

        if (!projectResponse.ok) {
          throw new Error(projectData.message || 'Could not load projects');
        }

        const foundWorker = profileData.find(
          item => String(item.user_id) === String(id)
        );

        setWorker(foundWorker || null);

        // Only show projects posted by the logged-in user.
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

        setProjects(
          projectData.filter(
            project => String(project.posted_by) === String(currentUser.userId)
          )
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  async function sendRequest() {
    setError('');
    setSuccess('');

    if (!selectedProject) {
      setError('Please select a project first.');
      return;
    }

    setSending(true);

    try {
      const response = await fetch(`${API}/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          receiver_id: worker.user_id,
          project_id: Number(selectedProject),
          message
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not send request');
      }

      setSuccess('Work request sent successfully!');
      setMessage('');
      setSelectedProject('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return <div className="worker-profile"><p>Loading profile...</p></div>;
  }

  if (error && !worker) {
    return (
      <div className="worker-profile">
        <p className="form-error">{error}</p>
        <Link to="/search">Back to Find Workers</Link>
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="worker-profile">
        <h2>Worker not found</h2>
        <Link to="/search">Back to Find Workers</Link>
      </div>
    );
  }

  return (
    <div className="worker-profile">
      <div className="worker-profile-card">
        <div className="worker-profile-avatar">
          {worker.name.charAt(0)}
        </div>

        <h1>{worker.name}</h1>
        <h3>{worker.role}</h3>

        <div className="worker-profile-details">
          <p><strong>Location:</strong> {worker.location || 'Not specified'}</p>
          <p><strong>Experience:</strong> {worker.experience_years ?? 0} years</p>
          <p><strong>Specialisation:</strong> {worker.specialisation || 'Not specified'}</p>
          <p><strong>Qualifications:</strong> {worker.qualifications || 'Not specified'}</p>
          <p><strong>Availability:</strong> {worker.availability || 'Not specified'}</p>
        </div>

        <div className="worker-bio">
          <h3>About</h3>
          <p>{worker.bio || 'No description provided.'}</p>
        </div>

        <div className="work-request-section">
          <h3>Send Work Request</h3>

          {projects.length > 0 ? (
            <>
              <label>Select Your Project</label>

              <select
                value={selectedProject}
                onChange={e => setSelectedProject(e.target.value)}
              >
                <option value="">Choose a project</option>
                {projects.map(project => (
                  <option
                    key={project.project_id}
                    value={project.project_id}
                  >
                    {project.title}
                  </option>
                ))}
              </select>

              <textarea
                placeholder="Write a message (optional)"
                value={message}
                onChange={e => setMessage(e.target.value)}
              />

              <button onClick={sendRequest} disabled={sending}>
                {sending ? 'Sending...' : 'Send Work Request'}
              </button>
            </>
          ) : (
            <p>You need to post a project before sending a work request.</p>
          )}

          {error && <p className="form-error">{error}</p>}
          {success && <p>{success}</p>}
        </div>

        <p><Link to="/search">← Back to Find Workers</Link></p>
      </div>
    </div>
  );
}

export default WorkerProfile;
