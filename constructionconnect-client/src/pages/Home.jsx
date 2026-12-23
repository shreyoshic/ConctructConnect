
import { Link } from 'react-router-dom';
import logo from '../assets/construction-logo.png';
import heroImage from '../assets/construction-hero.jpeg';

function Home() {
  return (
    <div className="home">
      <section
  className="hero"
  style={{
    backgroundImage: `
      linear-gradient(
        90deg,
        rgba(17, 17, 17, 0.92) 0%,
        rgba(17, 17, 17, 0.72) 55%,
        rgba(17, 17, 17, 0.30) 100%
      ),
      url(${heroImage})
    `
  }}
>
        <p className="hero-tag">BUILDING CONNECTIONS. BUILDING FUTURES.</p>

        <h1>
          Find the right people.<br />
          Build something great.
        </h1>

        <p className="hero-description">
          Connect with skilled construction workers, engineers
          and clients. Find opportunities and bring projects to life.
        </p>

        <div className="hero-buttons">
          <Link to="/search" className="hero-link">
            Find Workers
          </Link>

          <Link to="/projects" className="hero-link secondary-btn">
            Explore Projects
          </Link>
        </div>
      </section>

      <section className="how-it-works" id="how-it-works">
        <p className="hero-tag">SIMPLE. CONNECTED. EFFECTIVE.</p>
        <h2>How ConstructConnect Works</h2>
        <p>From finding the right people to bringing projects to life.</p>

        <div className="steps-grid">
          <div className="step-card">
            <span>01</span>
            <h3>Create Your Profile</h3>
            <p>Showcase your skills, experience and professional background.</p>
          </div>

          <div className="step-card">
            <span>02</span>
            <h3>Discover Opportunities</h3>
            <p>Find skilled professionals or explore construction projects.</p>
          </div>

          <div className="step-card">
            <span>03</span>
            <h3>Send Requests</h3>
            <p>Connect with the right people through work and project requests.</p>
          </div>

          <div className="step-card">
            <span>04</span>
            <h3>Build Together</h3>
            <p>Turn professional connections into successful projects.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
