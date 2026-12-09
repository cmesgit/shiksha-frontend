/**
 * Footer.jsx — redesigned site footer (green direction).
 *
 * Same real-world content as before (addresses, contact details,
 * social profiles, resource links) restyled to match the new design:
 * deep-green panel, rounded top, pill CTA, four-column layout.
 * Styles: css/FooterGreen.css (all classes prefixed `ftr-`).
 */
import { Fragment } from "react";
import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";
import ScribbleIcon from "./icons/ScribbleIcon";
import logo from "../assets/Shiksha.png";
import { REGISTERED_OFFICE_LINES } from "../config/org";
import "../css/theme.css";
import "../css/FooterGreen.css";
import FooterTicker from "./ticker/FooterTicker";

const YEAR = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="ftr-root">
      <div className="ftr-wrap">
        {/* top row: brand + CTA */}
        <div className="ftr-top">
          {/* Was a plain <div>, so clicking the footer logo did nothing —
              the navbar wraps the same markup in a Link to "/". */}
          <Link to="/" className="ftr-brand" aria-label="ShikshaCom — go to homepage">
            <span className="ftr-logo">
              <img src={logo} alt="" />
            </span>
            <div>
              <b>ShikshaCom</b>
              <small>Empowerment Through Education</small>
            </div>
          </Link>
          <Link to="/register" className="ftr-cta">
            Start learning free
            <ScribbleIcon name="arrow-right" />
          </Link>
        </div>

        {/* Live ticker strip — renders nothing unless the flag is on and
            the queue holds a footer item, so the footer is unchanged until
            an admin puts something here. */}
        <FooterTicker />

        {/* main grid */}
        <div className="ftr-grid">
          <div className="ftr-col ftr-about">
            <h4>ShikshaCom</h4>
            <p>
              Structured learning for Classes 8–12, board examinations and
              competitive exams — live classes, recordings, doubt support and
              career guidance in one place.
            </p>
            <div className="ftr-social">
              <a
                href="https://www.facebook.com/profile.php?id=61580053190184"
                aria-label="Facebook"
                target="_blank"
                rel="noreferrer"
              >
                <FaFacebookF />
              </a>
              <a
                href="https://www.instagram.com/shikshacom/"
                aria-label="Instagram"
                target="_blank"
                rel="noreferrer"
              >
                <FaInstagram />
              </a>
              <a
                href="https://www.youtube.com/@Shikshacom-edu"
                aria-label="YouTube"
                target="_blank"
                rel="noreferrer"
              >
                <FaYoutube />
              </a>
            </div>
          </div>

          <div className="ftr-col">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/courses">Courses</Link></li>
              <li><Link to="/blogs">Blogs</Link></li>
              <li><Link to="/current-affairs">Current Affairs</Link></li>
              <li><Link to="/forum">Forum</Link></li>
              <li><Link to="/explore">Explore Library</Link></li>
              <li><Link to="/skill/browse">Skill Development</Link></li>
              <li><Link to="/counselling">Counselling</Link></li>
              <li><Link to="/upcoming">Placement</Link></li>
              <li><Link to="/download-app">Download App</Link></li>
              <li><Link to="/become-faculty?track=faculty">Become a Faculty</Link></li>
              {/* The Skill Dev half of the same offer. Its absence here (and
                  in the Navbar drawer) is why the track had no public door. */}
              <li><Link to="/become-faculty?track=skill">Teach on Skill Dev</Link></li>
              {/* "Become a Counsellor" was linked here until 2026-12-08. The
                  teach chooser (/become-faculty) now shows counselling as
                  "coming soon" by decision, so the footer stops offering it.
                  /become-counsellor itself still works for direct links —
                  restore this line when counselling opens to applicants. */}
            </ul>
          </div>

          <div className="ftr-col">
            <h4>Address</h4>
            <p>
              {REGISTERED_OFFICE_LINES.map((line, i) => (
                <Fragment key={line}>
                  {i > 0 && <br />}
                  {line}
                </Fragment>
              ))}
            </p>
            <p>
              Hualngohmun Vengchhak
              <br />
              Near World Bank Road
              <br />
              Aizawl, Mizoram
              <br />
              Pin - 796009
            </p>
          </div>

          <div className="ftr-col">
            <h4>Contact</h4>
            <p>
              Email
              <br />
              <a href="mailto:info@shikshacom.com">info@shikshacom.com</a>
            </p>
            <p>
              Gurgaon
              <br />
              +91 124-4255138
            </p>
            <p>
              Aizawl
              <br />
              +91 3893570403
              <br />
              +91 389-2300225
            </p>
          </div>
        </div>

        {/* bottom bar */}
        <div className="ftr-bottom">
          <span>© {YEAR} ShikshaCom.com</span>
          <nav aria-label="Legal">
            <Link to="/faq">FAQ</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/feedback">Feedback</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
