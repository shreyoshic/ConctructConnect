
import { useEffect, useState } from 'react';
import API_BASE_URL from '../api/api';

  const API = `${API_BASE_URL}/api`;

function Requests() {
  const [requests, setRequests] = useState([]);
  const [contacts, setContacts] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  async function loadRequests() {
    try {
      const response = await fetch(`${API}/requests/mine`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load requests');
      }

      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function updateStatus(id, newStatus) {
    setError('');

    try {
      const response = await fetch(`${API}/requests/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not update request');
      }

      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  }

  async function viewContact(id) {
    setError('');

    try {
      const response = await fetch(`${API}/requests/${id}/contact`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not retrieve contact');
      }

      setContacts(previous => ({
        ...previous,
        [id]: data
      }));
    } catch (err) {
      setError(err.message);
    }
  }

  function formatDate(date) {
    return date
      ? new Date(date).toLocaleDateString('en-IN')
      : 'Date unavailable';
  }

  if (loading) {
    return <div className="requests-page"><p>Loading requests...</p></div>;
  }

  return (
    <div className="requests-page">
      <h1>My Requests</h1>
      <p>Manage your project and work requests.</p>

      {error && <p className="form-error">{error}</p>}

      <div className="requests-list">
        {requests.length > 0 ? (
          requests.map(request => {
            const incoming =
              Number(request.receiver_id) === Number(currentUser.userId);

            const personName = incoming
              ? request.sender_name
              : request.receiver_name;

            const personRole = incoming
              ? request.sender_role
              : request.receiver_role;

            return (
              <div className="request-card" key={request.request_id}>
                <div className="request-info">
                  <h3>{personName}</h3>
                  <p>{personRole}</p>
                  <p>
                    {incoming ? 'Incoming request' : 'Outgoing request'}
                  </p>
                  <p>Project ID: {request.project_id || 'Not specified'}</p>
                  <p>Date: {formatDate(request.request_date)}</p>
                  {request.message && <p>Message: {request.message}</p>}
                </div>

                <div className="request-actions">
                  <span className={`status ${request.status}`}>
                    {request.status}
                  </span>

                  {incoming && request.status === 'pending' && (
                    <div>
                      <button
                        onClick={() => updateStatus(request.request_id, 'accepted')}
                      >
                        Accept
                      </button>

                      <button
                        className="decline-btn"
                        onClick={() => updateStatus(request.request_id, 'declined')}
                      >
                        Decline
                      </button>
                    </div>
                  )}

                  {request.status === 'accepted' && (
                    <div>
                      <button onClick={() => viewContact(request.request_id)}>
                        View Contact Details
                      </button>

                      {contacts[request.request_id] && (
                        <div className="contact-details">
                          <p><strong>Name:</strong> {contacts[request.request_id].name}</p>
                          <p><strong>Email:</strong> {contacts[request.request_id].email || 'Not available'}</p>
                          <p><strong>Phone:</strong> {contacts[request.request_id].phone || 'Not available'}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <p>No work requests yet.</p>
        )}
      </div>
    </div>
  );
}

export default Requests;
