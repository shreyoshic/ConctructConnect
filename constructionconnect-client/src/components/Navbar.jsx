
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../assets/construction-logo.png';

import API_BASE_URL from '../api/api';

const API = `${API_BASE_URL}/api`;

function Navbar({ theme, changeTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem('user') || 'null')
  );
  const [unreadCount, setUnreadCount] = useState(0);

  function closeMenu() {
    setMenuOpen(false);
  }

  useEffect(() => {
    async function loadNotifications() {
      const token = localStorage.getItem('token');

      if (!token) {
        setUser(null);
        setUnreadCount(0);
        return;
      }

      try {
        const response = await fetch(`${API}/notifications`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.ok) {
          setUnreadCount(data.filter(item => !item.is_read).length);
        }
      } catch (error) {
        console.error('Could not load notifications:', error);
      }
    }

    loadNotifications();

    const handleStorage = () => {
      setUser(JSON.parse(localStorage.getItem('user') || 'null'));
      loadNotifications();
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setUnreadCount(0);
    closeMenu();
    window.location.href = '/login';
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        <img
          src={logo}
          alt="ConstructConnect"
          className="brand-logo"
        />
        <span>ConstructConnect</span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
        <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
        <NavLink to="/search" onClick={closeMenu}>Find Workers</NavLink>
        <NavLink to="/projects" onClick={closeMenu}>Projects</NavLink>

        {user && (
          <>
            <NavLink to="/profile" onClick={closeMenu}>My Profile</NavLink>
            <NavLink to="/requests" onClick={closeMenu}>
              Requests
            </NavLink>
            <NavLink to="/notifications" onClick={closeMenu}>
              Notifications {unreadCount > 0 && `(${unreadCount})`}
            </NavLink>
          </>
        )}

        <a href="/#how-it-works" onClick={closeMenu}>How It Works</a>
      </div>

      <div className="nav-actions">
        <button className="theme-btn" onClick={changeTheme}>
          {theme === 'light' ? '☾ Dark' : '☀ Light'}
        </button>

        {user ? (
          <button className="login-btn" onClick={handleLogout}>
            Log Out
          </button>
        ) : (
          <>
            <Link to="/login" className="login-btn">Log In</Link>
            <Link to="/signup" className="signup-btn">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
