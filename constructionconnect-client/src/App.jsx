import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Search from './pages/Search';
import Projects from './pages/Projects';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Requests from './pages/Requests';
import Admin from './pages/Admin';
import Footer from './components/Footer';
import WorkerProfile from './pages/WorkerProfile';
import Notifications from './pages/Notifications';

function App() {
  const [theme, setTheme] = useState(() => {
  return localStorage.getItem('theme') || 'light';
  });

function changeTheme() {
  setTheme(currentTheme => {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', newTheme);
    return newTheme;
  });
}

  return (
    <div className={theme}>
      <Navbar theme={theme} changeTheme={changeTheme} />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/worker/:id" element={<WorkerProfile />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;