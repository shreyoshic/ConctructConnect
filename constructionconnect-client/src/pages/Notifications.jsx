
import { useEffect, useState } from 'react';
import API_BASE_URL from '../api/api';

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  

  const API = `${API_BASE_URL}/api`;

  async function loadNotifications() {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`${API}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load notifications');
      }

      setNotifications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(id) {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`${API}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not update notification');
      }

      setNotifications(current =>
        current.map(item =>
          item.notification_id === id
            ? { ...item, is_read: 1 }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  if (loading) {
    return <div className="notifications-page">Loading notifications...</div>;
  }

  return (
    <div className="page-container notifications-page">
      <div className="notifications-heading">
        <div>
          <h1>Notifications</h1>
          <p>Your latest updates and activity.</p>
        </div>

        <span className="notification-count">
          {notifications.filter(item => !item.is_read).length} Unread
        </span>
      </div>

      {error && <p className="form-error">{error}</p>}

      {notifications.length === 0 ? (
        <div className="notifications-empty">
          <h3>You're all caught up!</h3>
          <p>New requests and updates will appear here.</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map(item => (
            <div
              key={item.notification_id}
              className={`notification-card ${item.is_read ? 'read' : 'unread'}`}
            >
              <div className="notification-indicator">
                <span className="notification-icon">●</span>
              </div>

              <div className="notification-content">
                <p className="notification-message">{item.message}</p>
                <small className="notification-time">
                  {new Date(item.created_at).toLocaleString()}
                </small>
              </div>

              <div className="notification-action">
                {!item.is_read ? (
                  <button onClick={() => markAsRead(item.notification_id)}>
                    Mark as read
                  </button>
                ) : (
                  <span className="read-label">Read</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
