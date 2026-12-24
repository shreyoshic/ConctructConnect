
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../api/api';

function Search() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [location, setLocation] = useState('');
  const [workers, setWorkers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    async function fetchWorkers() {
      try {
        const token = localStorage.getItem('token');

        if (!token) {
          setError('Please log in to view professionals.');
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/profiles`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Could not load professionals.');
        }

        setWorkers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchWorkers();
  }, []);

  const filteredWorkers = workers.filter(worker => {
    const name = (worker.name || '').toLowerCase();
    const specialisation = (worker.specialisation || '').toLowerCase();
    const qualifications = (worker.qualifications || '').toLowerCase();
    const role = (worker.role || '').toLowerCase();
    const workerLocation = (worker.location || '').toLowerCase();

    const matchesSearch =
      name.includes(searchTerm.toLowerCase()) ||
      specialisation.includes(searchTerm.toLowerCase()) ||
      qualifications.includes(searchTerm.toLowerCase());

    const matchesRole =
      selectedRole === '' || role === selectedRole;

    const matchesLocation =
      workerLocation.includes(location.toLowerCase());

    return matchesSearch && matchesRole && matchesLocation;
  });

  const roleNames = {
    worker: 'Skilled Worker',
    engineer: 'Engineer',
    client: 'Client',
    contractor: 'Contractor',
    labour_contractor: 'Labour Contractor',
    mestri: 'Mestri'
  };

  return (
    <div className="search-page">
      <h1>Find Skilled Professionals</h1>
      <p>Discover the right people for your construction project.</p>

      <div className="search-filters">
        <input
          type="text"
          placeholder="Search by name or specialisation"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />

        <select
          value={selectedRole}
          onChange={e => setSelectedRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="worker">Skilled Worker</option>
          <option value="engineer">Engineer</option>
          <option value="contractor">Contractor</option>
          <option value="labour_contractor">Labour Contractor</option>
          <option value="mestri">Mestri</option>
        </select>

        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={e => setLocation(e.target.value)}
        />

        <button onClick={() => {
          setSearchTerm('');
          setSelectedRole('');
          setLocation('');
        }}>
          Clear Filters
        </button>
      </div>

      {loading ? (
        <p>Loading professionals...</p>
      ) : error ? (
        <p className="form-error">{error}</p>
      ) : (
        <>
          <p>{filteredWorkers.length} professionals found</p>

          <div className="worker-grid">
            {filteredWorkers.length > 0 ? (
              filteredWorkers.map(worker => (
                <div className="worker-card" key={worker.user_id}>
                  <div className="worker-avatar">
                    {worker.name?.charAt(0)}
                  </div>

                  <h3>{worker.name}</h3>
                  <p className="worker-role">
                    {roleNames[worker.role] || worker.role}
                  </p>
                  <p>{worker.location || 'Location not provided'}</p>
                  <p>{worker.experience_years || 0} years experience</p>
                  <p className="worker-skills">
                    {worker.specialisation || worker.qualifications || 'No details provided'}
                  </p>

                  <button onClick={() => navigate(`/worker/${worker.user_id}`)}>
                    View Profile
                  </button>
                </div>
              ))
            ) : (
              <p>No professionals found. Try different filters.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Search;
