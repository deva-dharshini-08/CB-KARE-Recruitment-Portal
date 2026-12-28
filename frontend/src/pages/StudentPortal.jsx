import { useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronRight,
  Gift,
  GraduationCap,
  Rocket,
  Trophy,
  Users,
} from "lucide-react";
import { SiInstagram, SiWhatsapp } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import {
  API_BASE_URL,
  BENEFITS,
  DOMAINS,
  POSITIONS,
} from "../constants/recruitment";
import teamPhoto from "../assets/cb-kare-team.jpg";

const BENEFIT_ICONS = {
  trophy: Trophy,
  users: Users,
  gift: Gift,
  briefcase: Briefcase,
  graduationCap: GraduationCap,
  award: Award,
  rocket: Rocket,
};

function validatePortfolioLinks(portfolioUrl) {
  const links = portfolioUrl
    .split(/[,\n]+/)
    .map((link) => link.trim())
    .filter(Boolean);

  if (links.length === 0) {
    return { valid: false, normalized: "" };
  }

  const normalizedLinks = [];

  for (const link of links) {
    try {
      const formattedLink = /^https?:\/\//i.test(link)
        ? link
        : `https://${link}`;

      const url = new URL(formattedLink);
      const validProtocol =
        url.protocol === "https:" || url.protocol === "http:";
      const validHostname =
        url.hostname.includes(".") &&
        !url.hostname.startsWith(".") &&
        !url.hostname.endsWith(".") &&
        !/\s/.test(url.hostname);

      if (!validProtocol || !validHostname) {
        return { valid: false, normalized: "" };
      }

      normalizedLinks.push(url.href);
    } catch {
      return { valid: false, normalized: "" };
    }
  }

  return { valid: true, normalized: normalizedLinks.join(", ") };
}

export default function StudentPortal() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    const sections = document.querySelectorAll(".reveal-section");
    if (!sections.length) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const showError = (text) => {
    setMessage(text);
    setMessageType("error");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const fullName = String(formData.get("fullName") || "").trim();
    const registerNumber = String(formData.get("registerNumber") || "").trim();
    const year = formData.get("year");
    const phoneNumber = String(formData.get("phoneNumber") || "").trim();
    const institutionalEmail = String(
      formData.get("institutionalEmail") || ""
    ).trim();
    const department = String(formData.get("department") || "").trim();
    const section = String(formData.get("section") || "").trim();
    const primaryRole = formData.get("primaryRole");
    const secondaryRole = formData.get("secondaryRole");
    const skills = String(formData.get("skills") || "").trim();
    const portfolioUrl = String(formData.get("portfolioUrl") || "").trim();
    const reason = String(formData.get("reason") || "").trim();

    setMessage("");
    setMessageType("");

    if (!/^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,49}$/u.test(fullName)) {
      showError(
        "Please enter a valid name. Numbers and special characters are not allowed."
      );
      return;
    }

    if (!/^\d{4,20}$/.test(registerNumber)) {
      showError(
        "Registration Number must contain only digits (4-20 digits)."
      );
      return;
    }

    if (!["1st Year", "2nd Year"].includes(year)) {
      showError("Please select a valid academic year.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
      showError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (
      institutionalEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(institutionalEmail)
    ) {
      showError("Please enter a valid institutional email address.");
      return;
    }

    if (!/^[\p{L}\p{M} ]{2,40}$/u.test(department)) {
      showError("Department should contain only letters and spaces.");
      return;
    }

    if (!/^[A-Za-z0-9]{1,10}$/.test(section)) {
      showError("Enter a valid section using letters and numbers only.");
      return;
    }

    if (!DOMAINS.includes(primaryRole)) {
      showError("Please select a valid primary role.");
      return;
    }

    if (secondaryRole && !DOMAINS.includes(secondaryRole)) {
      showError("Please select a valid secondary role.");
      return;
    }

    if (secondaryRole === primaryRole) {
      showError("Primary Role and Secondary Role cannot be the same.");
      return;
    }

    if (skills.length < 2 || skills.length > 1000) {
      showError(
        "Skills / Tools must contain at least 2 characters and cannot exceed 1000 characters."
      );
      return;
    }

    const portfolioCheck = validatePortfolioLinks(portfolioUrl);
    if (!portfolioCheck.valid) {
      showError(
        "Please enter valid portfolio links such as github.com/username or https://yourportfolio.com."
      );
      return;
    }

    if (reason.length < 20 || reason.length > 1000) {
      showError(
        "Your answer must contain at least 20 characters and cannot exceed 1000 characters."
      );
      return;
    }

    const applicationData = {
      fullName,
      registerNumber,
      year,
      institutionalEmail,
      phoneNumber,
      department,
      section,
      primaryRole,
      secondaryRole,
      domains: [primaryRole, secondaryRole].filter(Boolean),
      skills,
      portfolioUrl: portfolioCheck.normalized,
      reason,
    };

    try {
      setIsSubmitting(true);

      const response = await axios.post(
        `${API_BASE_URL}/api/applications/submit`,
        applicationData
      );

      setMessage(
        response.data.message ||
          "Your application has been submitted successfully!"
      );
      setMessageType("success");
      form.reset();

      window.scrollTo({
        top: form.getBoundingClientRect().top + window.scrollY - 150,
        behavior: "smooth",
      });
    } catch (error) {
      showError(
        error.response?.data?.message ||
          "Unable to submit your application. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="website">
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

        <nav aria-label="Primary navigation">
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
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">CODING BLOCKS STUDENT CHAPTER · KARE</p>
            <h1>
              Coding Blocks <span>KARE</span>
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
                Explore Roles
                <ArrowRight size={16} strokeWidth={2} />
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
            <div className="hero-logo-circle">
              <img
                src="/cb-kare-logo.png"
                alt="Coding Blocks KARE Official Logo"
                className="hero-logo"
              />
            </div>
          </div>
        </section>

        <section className="about section reveal-section" id="about">
          <div>
            <p className="section-label">GET TO KNOW US</p>
            <h2>
              Who We <span>Are</span>
            </h2>

            <p>
              Coding Blocks KARE (CB-KARE) is the official Coding Blocks Student
              Chapter at KARE, committed to building a culture of coding,
              innovation, and technical excellence.
            </p>

            <p>
              We host hands-on workshops, impactful hackathons, and structured
              mentorship programs designed to bridge the gap between classroom
              learning and real-world industry standards.
            </p>

            <p>
              We are looking for passionate individuals who are eager to learn,
              ready to lead, and driven to create a lasting impact.
            </p>

            <div className="about-social-links">
              <a
                href="https://www.linkedin.com/company/coding-blocks-kare-student-chapter-it/posts/"
                target="_blank"
                rel="noopener noreferrer"
                className="about-social-link"
                aria-label="CB-KARE on LinkedIn"
                title="Follow CB-KARE on LinkedIn"
              >
                <FaLinkedinIn size={20} aria-hidden="true" />
              </a>

              <a
                href="https://www.instagram.com/coding_blocks_kare/"
                target="_blank"
                rel="noopener noreferrer"
                className="about-social-link"
                aria-label="CB-KARE on Instagram"
                title="Follow CB-KARE on Instagram"
              >
                <SiInstagram size={20} aria-hidden="true" />
              </a>

              <a
                href="https://chat.whatsapp.com/E8qESGEgNBnJZYJd15ZBxB"
                target="_blank"
                rel="noopener noreferrer"
                className="about-social-link"
                aria-label="Join CB-KARE WhatsApp Community"
                title="Join CB-KARE WhatsApp Community"
              >
                <SiWhatsapp size={20} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="about-photo-card">
            <img
              src={teamPhoto}
              alt="Coding Blocks KARE Student Chapter members"
              className="about-team-photo"
            />
          </div>
        </section>

        <section className="section reveal-section" id="benefits">
          <div className="section-heading">
            <p className="section-label">WHY JOIN US</p>
            <h2>Benefits</h2>
          </div>

          <div className="benefits-grid">
            {BENEFITS.map((benefit, index) => {
              const BenefitIcon = BENEFIT_ICONS[benefit.iconKey] || Trophy;
              return (
                <div
                  className="benefit-card"
                  key={benefit.label}
                  style={{ "--stagger": index }}
                >
                  <span className="benefit-icon" aria-hidden="true">
                    <BenefitIcon size={26} strokeWidth={1.9} />
                  </span>
                  <p>{benefit.label}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="section reveal-section" id="positions">
          <div className="section-heading">
            <p className="section-label">FIND YOUR PLACE</p>
            <h2>Available Positions</h2>
          </div>

          <div className="positions-grid">
            {POSITIONS.map((position, index) => (
              <div
                className="position-card"
                key={position.title}
                style={{ "--stagger": index }}
              >
                <h3>{position.title}</h3>
                {position.teams.map((team) => (
                  <p key={team}>
                    <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                    {team}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="eligibility reveal-section" id="eligibility">
          <div className="eligibility-icon" aria-hidden="true">
            <GraduationCap size={25} strokeWidth={1.85} />
          </div>
          <div>
            <h2>Eligibility Criteria</h2>
            <p>For 1st and 2nd Year Students of KARE</p>
          </div>
        </section>

        <section className="application-section section reveal-section" id="apply">
          <div className="section-heading">
            <p className="section-label">BE A PART OF US</p>
            <h2>
              Start Your <span>Journey</span>
            </h2>
            <p>
              Fill in your details to apply for CB-KARE, the Coding Blocks
              Student Chapter at KARE.
            </p>
          </div>

          <form className="application-form" onSubmit={handleSubmit}>
            <p className="required-note">
              <span className="required-star">*</span> Required fields
            </p>

            <div className="form-grid">
              <label className="form-field">
                <span>
                  Full Name <span className="required-star">*</span>
                </span>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  minLength={2}
                  maxLength={50}
                  autoComplete="name"
                  required
                />
              </label>

              <label className="form-field">
                <span>
                  Registration Number <span className="required-star">*</span>
                </span>
                <input
                  type="text"
                  name="registerNumber"
                  placeholder="Enter registration number"
                  inputMode="numeric"
                  minLength={4}
                  maxLength={20}
                  pattern="[0-9]{4,20}"
                  required
                />
              </label>

              <label className="form-field">
                <span>
                  Mobile Number <span className="required-star">*</span>
                </span>
                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="Enter 10-digit mobile number"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                  autoComplete="tel"
                  required
                />
              </label>

              <label className="form-field">
                <span>
                  Institutional Email <span className="required-star">*</span>
                </span>
                <input
                  type="email"
                  name="institutionalEmail"
                  placeholder="Enter your institutional email"
                  maxLength={254}
                  autoComplete="email"
                  required
                />
              </label>

              <label className="form-field">
                <span>
                  Year <span className="required-star">*</span>
                </span>
                <select name="year" required defaultValue="">
                  <option value="" disabled>
                    Select Year
                  </option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                </select>
              </label>

              <label className="form-field">
                <span>
                  Department <span className="required-star">*</span>
                </span>
                <input
                  type="text"
                  name="department"
                  placeholder="Department (e.g. CSE)"
                  minLength={2}
                  maxLength={40}
                  required
                />
              </label>

              <label className="form-field">
                <span>
                  Section <span className="required-star">*</span>
                </span>
                <input
                  type="text"
                  name="section"
                  placeholder="Enter your section"
                  maxLength={10}
                  pattern="[A-Za-z0-9]+"
                  required
                />
              </label>

              <label className="form-field">
                <span>
                  Primary Role <span className="required-star">*</span>
                </span>
                <select name="primaryRole" required defaultValue="">
                  <option value="" disabled>
                    Select Primary Role
                  </option>
                  {DOMAINS.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>
                  Secondary Role{" "}
                  <span className="optional-text">(Optional)</span>
                </span>
                <select name="secondaryRole" defaultValue="">
                  <option value="">Select Secondary Role</option>
                  {DOMAINS.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="form-field full-width-field">
              <span>
                Skills / Tools Known <span className="required-star">*</span>
              </span>
              <textarea
                name="skills"
                placeholder="e.g. React, Node.js, Figma, Java, Python"
                rows={3}
                minLength={2}
                maxLength={1000}
                required
              />
            </label>

            <label className="form-field full-width-field">
              <span>
                Projects / Portfolio Links{" "}
                <span className="required-star">*</span>
              </span>
              <textarea
                name="portfolioUrl"
                placeholder="GitHub / Live Link / Figma / Canva URL. Separate multiple links using commas or new lines."
                rows={3}
                maxLength={2000}
                required
              />
            </label>

            <label className="form-field full-width-field">
              <span>
                Why do you want to join Coding Blocks KARE?{" "}
                <span className="required-star">*</span>
              </span>
              <textarea
                name="reason"
                placeholder="Tell us why you want to be a part of our team..."
                rows={3}
                minLength={20}
                maxLength={1000}
                required
              />
            </label>

            {message && (
              <p
                className={`form-message ${messageType}`}
                role="status"
                aria-live="polite"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                "SUBMITTING..."
              ) : (
                <>
                  SUBMIT APPLICATION
                  <ArrowRight size={16} strokeWidth={2} />
                </>
              )}
            </button>
          </form>
        </section>
      </main>

      <footer>
        <p>
          © 2026 CB-KARE · Coding Blocks Student Chapter at KARE. Code Your Way
          To Success.
        </p>
      </footer>
    </div>
  );
}
