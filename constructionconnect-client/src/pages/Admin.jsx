
import { useState } from 'react';

function Admin() {
  const [users, setUsers] = useState([
    { id: 1, name: 'Ramesh Kumar', role: 'Electrician', status: 'Active' },
    { id: 2, name: 'Arjun Patil', role: 'Civil Engineer', status: 'Active' },
    { id: 3, name: 'Suresh Naik', role: 'Plumber', status: 'Blocked' }
  ]);

  const [projects, setProjects] = useState([
    { id: 1, title: 'Residential Building Construction', client: 'ABC Constructions' },
    { id: 2, title: 'Electrical Installation', client: 'Shree Builders' },
    { id: 3, title: 'Interior Renovation', client: 'Modern Homes' }
  ]);

  function toggleUser(id) {
    setUsers(users.map(user =>
      user.id === id
        ? { ...user, status: user.status === 'Active' ? 'Blocked' : 'Active' }
        : user
    ));
  }

  function removeProject(id) {
    setProjects(projects.filter(project => project.id !== id));
  }

  return (
    <div className="admin-page">
      <h1>Admin Dashboard</h1>
      <p>Manage users and construction projects.</p>

      <div className="admin-stats">
        <div className="admin-stat">
          <h2>{users.length}</h2>
          <p>Registered Users</p>
        </div>
        <div className="admin-stat">
          <h2>{projects.length}</h2>
          <p>Listed Projects</p>
        </div>
        <div className="admin-stat">
          <h2>{users.filter(user => user.status === 'Active').length}</h2>
          <p>Active Users</p>
        </div>
      </div>

      <section className="admin-section">
        <h2>Manage Users</h2>
        {users.map(user => (
          <div className="admin-row" key={user.id}>
            <div>
              <h3>{user.name}</h3>
              <p>{user.role}</p>
              <span>{user.status}</span>
            </div>
            <button onClick={() => toggleUser(user.id)}>
              {user.status === 'Active' ? 'Block User' : 'Unblock User'}
            </button>
          </div>
        ))}
      </section>

      <section className="admin-section">
        <h2>Manage Projects</h2>
        {projects.map(project => (
          <div className="admin-row" key={project.id}>
            <div>
              <h3>{project.title}</h3>
              <p>Client: {project.client}</p>
            </div>
            <button className="decline-btn" onClick={() => removeProject(project.id)}>
              Remove
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

export default Admin;
