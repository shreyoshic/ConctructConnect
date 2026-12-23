
import { Link } from 'react-router-dom';
import logo from '../assets/construction-logo.png';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <img
              src={logo}
              alt="ConstructConnect"
              className="footer-logo-img"
            />
            <span>ConstructConnect</span>
          </Link>

          <p>Connecting skilled professionals with construction opportunities.</p>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/search">Find Workers</Link>
          <Link to="/projects">Projects</Link>
        </div>

        <div className="footer-links">
          <h3>Account</h3>
          <Link to="/login">Log In</Link>
          <Link to="/signup">Get Started</Link>
          <Link to="/requests">My Requests</Link>
        </div>

        <div className="footer-links">
          <h3>Information</h3>
          <a href="/#how-it-works">How It Works</a>
          <a href="mailto:support@constructconnect.com">Contact Us</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 ConstructConnect. All rights reserved.</p>
        <p>Building connections. Building futures.</p>
      </div>
    </footer>
  );
}

export default Footer;
