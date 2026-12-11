
import { useState } from "react";
import "./App.css";
import heroImage from "./assets/hero-image.png";

const benefits = [
  "Presidential Opportunity",
  "Leadership Skills",
  "Exclusive Swags",
  "Industry Access",
  "Discounted Courses",
  "Certificate & Recognition",
  "Lead Our Initiatives",
];

const positions = [
  {
    title: "Technical",
    teams: ["Technical Team", "Web Development Team", "Competitive Team"],
  },
  {
    title: "Creative",
    teams: ["Content Writing Team", "UI/UX Designing Team", "Media Team"],
  },
  {
    title: "Management",
    teams: ["Event Management Team"],
  },
];

const domains = [
  "Technical Team",
  "Web Development Team",
  "Competitive Team",
  "UI/UX Designing Team",
  "Content Writing Team",
  "Media Team",
  "Event Management Team",
];

function App() {
  const [selectedDomains, setSelectedDomains] = useState([]);

  const handleDomain = (domain) => {
    setSelectedDomains((previous) =>
      previous.includes(domain)
        ? previous.filter((item) => item !== domain)
        : [...previous, domain]
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (selectedDomains.length === 0) {
      alert("Please select at least one domain.");
      return;
    }

    alert("Application form submitted! Backend connection will be added next.");
  };

  return (
    <div className="website">
      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="brand">
          <img
            src="/cb-kare-logo.png"
            alt="Coding Blocks KARE Logo"
            className="brand-logo"
          />
          <span>
            CB <b>KARE</b>
          </span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#benefits">Benefits</a>
          <a href="#positions">Positions</a>
          <a href="#eligibility">Eligibility</a>
        </nav>

        <a href="#apply" className="nav-button">
          Apply Now
        </a>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">CODING BLOCKS</p>

            <h1>
              Coding Blocks
              <span>KARE</span>
            </h1>

            <p className="hero-description">
              Join the elite circle of developers.
              <br />
              Innovate, Create, and Conquer.
            </p>

            <p className="recruitment-text">
              Recruitment Open for 1st and 2nd Years.
            </p>

            <div className="hero-buttons">
              <a href="#positions" className="primary-button">
                Explore Roles →
              </a>

              <a
                href="https://chat.whatsapp.com/E8qESGEgNBnJZYJd15ZBxB"
                target="_blank"
                rel="noreferrer"
                className="secondary-button"
              >
                Join Community
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src={heroImage}
              alt="Coding Blocks KARE student developer"
              className="hero-image"
            />
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section className="about section" id="about">
          <div>
            <p className="section-label">GET TO KNOW US</p>

            <h2>
              Who We <span>Are</span>
            </h2>

            <p>
              Coding Blocks KARE is the Information Technology student
              chapter of KARE, committed to building a culture of coding,
              innovation, and technical excellence.
            </p>

            <p>
              We host hands-on workshops, impactful hackathons, and
              structured mentorship programs designed to bridge the gap
              between classroom learning and real-world industry standards.
            </p>

            <p>
              We are looking for passionate individuals who are eager to
              learn, ready to lead, and driven to create a lasting impact.
            </p>
          </div>

          {/* REAL LOGO */}
          <div className="about-logo">
            <img
              src="/cb-kare-logo.png"
              alt="Coding Blocks KARE Logo"
              className="about-brand-logo"
            />

            <p>Code Your Way To Success</p>
          </div>
        </section>

        {/* BENEFITS SECTION */}
        <section className="section" id="benefits">
          <div className="section-heading">
            <p className="section-label">WHY JOIN US</p>
            <h2>Benefits</h2>
          </div>

          <div className="benefits-grid">
            {benefits.map((benefit, index) => (
              <div className="benefit-card" key={benefit}>
                <span>
                  {["🏆", "👥", "🎁", "💼", "📚", "🏅", "🚀"][index]}
                </span>
                <p>{benefit}</p>
              </div>
            ))}
          </div>
        </section>

        {/* AVAILABLE POSITIONS */}
        <section className="section" id="positions">
          <div className="section-heading">
            <p className="section-label">FIND YOUR PLACE</p>
            <h2>Available Positions</h2>
          </div>

          <div className="positions-grid">
            {positions.map((position) => (
              <div className="position-card" key={position.title}>
                <h3>{position.title}</h3>

                {position.teams.map((team) => (
                  <p key={team}>› {team}</p>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* ELIGIBILITY */}
        <section className="eligibility" id="eligibility">
          <div className="eligibility-icon">🎓</div>

          <div>
            <h2>Eligibility Criteria</h2>
            <p>For 1st and 2nd Year Students of KARE</p>
          </div>
        </section>

        {/* APPLICATION FORM */}
        <section className="application-section section" id="apply">
          <div className="section-heading">
            <p className="section-label">BE A PART OF US</p>

            <h2>
              Start Your <span>Journey</span>
            </h2>

            <p>
              Fill in your details to apply for Coding Blocks KARE.
            </p>
          </div>

          <form className="application-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <input
                type="text"
                placeholder="Full Name"
                required
              />

              <input
                type="text"
                placeholder="Registration Number"
                required
              />

              <input
                type="tel"
                placeholder="Mobile Number"
                required
              />

              <input
                type="email"
                placeholder="Institutional Email"
                required
              />

              <select required defaultValue="">
                <option value="" disabled>
                  Select Year
                </option>
                <option>1st Year</option>
                <option>2nd Year</option>
              </select>

              <input
                type="text"
                placeholder="Department (e.g. CSE)"
                required
              />

              <input
                type="text"
                placeholder="Section"
                required
              />

              <select required defaultValue="">
                <option value="" disabled>
                  Select Primary Role
                </option>

                {domains.map((domain) => (
                  <option key={domain}>{domain}</option>
                ))}
              </select>

              <select defaultValue="">
                <option value="">
                  Secondary Role (Optional)
                </option>

                {domains.map((domain) => (
                  <option key={domain}>{domain}</option>
                ))}
              </select>
            </div>

            <div className="domain-selection">
              <label>Select Domain(s)</label>

              <div className="domain-options">
                {domains.map((domain) => (
                  <button
                    type="button"
                    key={domain}
                    className={
                      selectedDomains.includes(domain)
                        ? "selected"
                        : ""
                    }
                    onClick={() => handleDomain(domain)}
                  >
                    {domain}
                  </button>
                ))}
              </div>

              {selectedDomains.length === 0 && (
                <small>Please select at least one domain.</small>
              )}
            </div>

            <textarea
              placeholder="Skills / Tools Known (e.g. React, Node.js, Figma)"
              rows="3"
              required
            />

            <textarea
              placeholder="Projects (GitHub / Live Link / Figma / Canva URL)"
              rows="3"
              required
            />

            <textarea
              placeholder="Why do you want to join Coding Blocks KARE?"
              rows="3"
              required
            />

            <button type="submit" className="submit-button">
              SUBMIT APPLICATION →
            </button>
          </form>
        </section>
      </main>

      {/* FOOTER */}
      <footer>
        <p>© 2026 Coding Blocks KARE. Code Your Way To Success.</p>
      </footer>
    </div>
  );
}

export default App;
