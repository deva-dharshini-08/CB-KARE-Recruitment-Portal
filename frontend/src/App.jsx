
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";
import heroImage from "./assets/hero-image.png";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  LogOut,
  Search,
  RefreshCw,
  Eye,
  X,
  
  ChevronLeft,
  ChevronRight,
  Save,
  Mail,
  Phone,
  GraduationCap,
  CalendarDays,
  ExternalLink,
} from "lucide-react";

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
    teams: [
      "Technical Team",
      "Web Development Team",
      "Competitive Team",
    ],
  },
  {
    title: "Creative",
    teams: [
      "Content Writing Team",
      "UI/UX Designing Team",
      "Media Team",
    ],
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

// STUDENT PORTAL
function StudentPortal() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const fullName = String(formData.get("fullName") || "").trim();
    const registerNumber = String(formData.get("registerNumber") || "").trim();
    const year = formData.get("year");
    const phoneNumber = String(formData.get("phoneNumber") || "").trim();
    const institutionalEmail = String(formData.get("institutionalEmail") || "").trim();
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
      setMessage("Please enter a valid name. Numbers and special characters are not allowed.");
      setMessageType("error");
      return;
    }

    if (!/^\d{4,20}$/.test(registerNumber)) {
      setMessage("Registration Number must contain only digits (4-20 digits).");
      setMessageType("error");
      return;
    }

    if (!["1st Year", "2nd Year"].includes(year)) {
      setMessage("Please select a valid academic year.");
      setMessageType("error");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
      setMessage("Enter a valid 10-digit Indian mobile number.");
      setMessageType("error");
      return;
    }

    if (
      institutionalEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(institutionalEmail)
    ) {
      setMessage("Please enter a valid institutional email address.");
      setMessageType("error");
      return;
    }

    if (!/^[\p{L}\p{M} ]{2,40}$/u.test(department)) {
      setMessage("Department should contain only letters and spaces.");
      setMessageType("error");
      return;
    }

    if (!/^[A-Za-z0-9]{1,10}$/.test(section)) {
      setMessage("Enter a valid section using letters and numbers only.");
      setMessageType("error");
      return;
    }

    if (!domains.includes(primaryRole)) {
      setMessage("Please select a valid primary role.");
      setMessageType("error");
      return;
    }

    if (secondaryRole && !domains.includes(secondaryRole)) {
      setMessage("Please select a valid secondary role.");
      setMessageType("error");
      return;
    }

    if (secondaryRole === primaryRole) {
      setMessage("Primary Role and Secondary Role cannot be the same.");
      setMessageType("error");
      return;
    }

    if (skills.length < 2 || skills.length > 1000) {
      setMessage("Skills / Tools must contain at least 2 characters and cannot exceed 1000 characters.");
      setMessageType("error");
      return;
    }

    const links = portfolioUrl
      .split(/[,\n]+/)
      .map((link) => link.trim())
      .filter(Boolean);

    const normalizedLinks = [];
    let allLinksValid = links.length > 0;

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
          allLinksValid = false;
          break;
        }

        normalizedLinks.push(url.href);
      } catch {
        allLinksValid = false;
        break;
      }
    }

    if (!allLinksValid) {
      setMessage("Please enter valid portfolio links such as github.com/username or https://yourportfolio.com.");
      setMessageType("error");
      return;
    }

    const finalPortfolioUrl = normalizedLinks.join(", ");

    if (reason.length < 20 || reason.length > 1000) {
      setMessage("Your answer must contain at least 20 characters and cannot exceed 1000 characters.");
      setMessageType("error");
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
      portfolioUrl: finalPortfolioUrl,
      reason,
    };

    try {
      setIsSubmitting(true);

      const response = await axios.post(
        "http://localhost:5000/api/applications/submit",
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
      setMessage(
        error.response?.data?.message ||
        "Unable to submit your application. Please try again."
      );
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="website">
      <header className="navbar">
        <a href="#home" className="brand">
          <img src="/cb-kare-logo.png" alt="Coding Blocks KARE Logo" className="brand-logo" />
          <span>CB <b>KARE</b></span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#benefits">Benefits</a>
          <a href="#positions">Positions</a>
          <a href="#eligibility">Eligibility</a>
        </nav>

        <a href="#apply" className="nav-button">Apply Now</a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">CODING BLOCKS</p>
            <h1>Coding Blocks <span>KARE</span></h1>

            <p className="hero-description">
              Join the elite circle of developers.
              <br />
              Innovate, Create, and Conquer.
            </p>

            <p className="recruitment-text">
              Recruitment Open for 1st and 2nd Years.
            </p>

            <div className="hero-buttons">
              <a href="#positions" className="primary-button">Explore Roles →</a>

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
            <img src={heroImage} alt="Coding Blocks KARE student developer" className="hero-image" />
          </div>
        </section>

        <section className="about section" id="about">
          <div>
            <p className="section-label">GET TO KNOW US</p>
            <h2>Who We <span>Are</span></h2>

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

          <div className="about-logo">
            <img src="/cb-kare-logo.png" alt="Coding Blocks KARE Logo" className="about-brand-logo" />
            <p>Code Your Way To Success</p>
          </div>
        </section>

        <section className="section" id="benefits">
          <div className="section-heading">
            <p className="section-label">WHY JOIN US</p>
            <h2>Benefits</h2>
          </div>

          <div className="benefits-grid">
            {benefits.map((benefit, index) => (
              <div className="benefit-card" key={benefit}>
                <span>{["🏆", "👥", "🎁", "💼", "📚", "🏅", "🚀"][index]}</span>
                <p>{benefit}</p>
              </div>
            ))}
          </div>
        </section>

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

        <section className="eligibility" id="eligibility">
          <div className="eligibility-icon">🎓</div>
          <div>
            <h2>Eligibility Criteria</h2>
            <p>For 1st and 2nd Year Students of KARE</p>
          </div>
        </section>

        <section className="application-section section" id="apply">
          <div className="section-heading">
            <p className="section-label">BE A PART OF US</p>
            <h2>Start Your <span>Journey</span></h2>
            <p>Fill in your details to apply for Coding Blocks KARE.</p>
          </div>

          <form className="application-form" onSubmit={handleSubmit}>
            <p className="required-note">
              <span className="required-star">*</span> Required fields
            </p>

            <div className="form-grid">
              <label className="form-field">
                <span>Full Name <span className="required-star">*</span></span>
                <input type="text" name="fullName" placeholder="Enter your full name" minLength={2} maxLength={50} autoComplete="name" required />
              </label>

              <label className="form-field">
                <span>Registration Number <span className="required-star">*</span></span>
                <input type="text" name="registerNumber" placeholder="Enter registration number" inputMode="numeric" minLength={4} maxLength={20} pattern="[0-9]{4,20}" required />
              </label>

              <label className="form-field">
                <span>Mobile Number <span className="required-star">*</span></span>
                <input type="tel" name="phoneNumber" placeholder="Enter 10-digit mobile number" inputMode="numeric" maxLength={10} pattern="[6-9][0-9]{9}" autoComplete="tel" required />
              </label>

              <label className="form-field">
                <span>Institutional Email <span className="required-star">*</span></span>
                <input type="email" name="institutionalEmail" placeholder="Enter your institutional email" maxLength={254} autoComplete="email" required />
              </label>

              <label className="form-field">
                <span>Year <span className="required-star">*</span></span>
                <select name="year" required defaultValue="">
                  <option value="" disabled>Select Year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                </select>
              </label>

              <label className="form-field">
                <span>Department <span className="required-star">*</span></span>
                <input type="text" name="department" placeholder="Department (e.g. CSE)" minLength={2} maxLength={40} required />
              </label>

              <label className="form-field">
                <span>Section <span className="required-star">*</span></span>
                <input type="text" name="section" placeholder="Enter your section" maxLength={10} pattern="[A-Za-z0-9]+" required />
              </label>

              <label className="form-field">
                <span>Primary Role <span className="required-star">*</span></span>
                <select name="primaryRole" required defaultValue="">
                  <option value="" disabled>Select Primary Role</option>
                  {domains.map((domain) => <option key={domain} value={domain}>{domain}</option>)}
                </select>
              </label>

              <label className="form-field">
                <span>Secondary Role <span className="optional-text">(Optional)</span></span>
                <select name="secondaryRole" defaultValue="">
                  <option value="">Select Secondary Role</option>
                  {domains.map((domain) => <option key={domain} value={domain}>{domain}</option>)}
                </select>
              </label>
            </div>

            <label className="form-field full-width-field">
              <span>Skills / Tools Known <span className="required-star">*</span></span>
              <textarea name="skills" placeholder="e.g. React, Node.js, Figma, Java, Python" rows="3" minLength={2} maxLength={1000} required />
            </label>

            <label className="form-field full-width-field">
              <span>Projects / Portfolio Links <span className="required-star">*</span></span>
              <textarea name="portfolioUrl" placeholder="GitHub / Live Link / Figma / Canva URL. Separate multiple links using commas or new lines." rows="3" maxLength={2000} required />
            </label>

            <label className="form-field full-width-field">
              <span>Why do you want to join Coding Blocks KARE? <span className="required-star">*</span></span>
              <textarea name="reason" placeholder="Tell us why you want to be a part of our team..." rows="3" minLength={20} maxLength={1000} required />
            </label>

            {message && (
              <p
                className="form-message"
                style={{ color: messageType === "success" ? "#22c55e" : "#ff4d5a" }}
                role="status"
              >
                {message}
              </p>
            )}

            <button type="submit" className="submit-button" disabled={isSubmitting}>
              {isSubmitting ? "SUBMITTING..." : "SUBMIT APPLICATION →"}
            </button>
          </form>
        </section>
      </main>

      <footer>
        <p>© 2026 Coding Blocks KARE. Code Your Way To Success.</p>
      </footer>
    </div>
  );
}

// ADMIN LOGIN
function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: email.trim(),
          password,
        }
      );

      if (response.data.success) {
        localStorage.setItem("adminToken", response.data.token);
        localStorage.setItem("adminDetails", JSON.stringify(response.data.admin));
        window.location.href = "/admin/dashboard";
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <img src="/cb-kare-logo.png" alt="Coding Blocks KARE" className="admin-login-logo" />
        <h1>Admin Login</h1>

        <p className="admin-login-subtitle">
          Welcome back! Sign in to manage recruitment.
        </p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <div className="admin-password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {error && <p className="admin-login-error">{error}</p>}

          <button type="submit" className="admin-login-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <a href="/" className="admin-back-home">← Back to Home</a>
      </div>
    </div>
  );
}


// ADMIN DASHBOARD
function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const isApplicationsPage =
    location.pathname === "/admin/applications";

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const token = localStorage.getItem("adminToken");

  const adminDetails = (() => {
    try {
      return JSON.parse(localStorage.getItem("adminDetails") || "{}");
    } catch {
      return {};
    }
  })();

  // FETCH APPLICATIONS
  const fetchApplications = useCallback(async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/applications",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications(response.data.applications || []);
      setError("");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminDetails");
        window.location.href = "/admin/login";
        return;
      }

      setError(
        err.response?.data?.message || "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
  if (!token) {
    navigate("/admin/login");
    return;
  }

  const timeoutId = window.setTimeout(() => {
    fetchApplications();
  }, 0);

  return () => window.clearTimeout(timeoutId);
}, [token, fetchApplications, navigate]);

  // UPDATE STATUS
  const updateStatus = async (id, status) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/applications/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications((previous) =>
        previous.map((application) =>
          application._id === id
            ? { ...application, status }
            : application
        )
      );

      setSelectedApplication((previous) =>
        previous?._id === id
          ? { ...previous, status }
          : previous
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update application status."
      );
    }
  };

  // SAVE ADMIN NOTES
  const saveNotes = async () => {
    if (!selectedApplication) return;

    try {
      setSavingNote(true);

      await axios.patch(
        `http://localhost:5000/api/applications/${selectedApplication._id}/notes`,
        { notes: note },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications((previous) =>
        previous.map((application) =>
          application._id === selectedApplication._id
            ? { ...application, notes: note }
            : application
        )
      );

      setSelectedApplication((previous) =>
        previous ? { ...previous, notes: note } : previous
      );

      alert("Admin note saved successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Unable to save note.");
    } finally {
      setSavingNote(false);
    }
  };

  // OPEN APPLICATION DETAILS
  const openDetails = (application) => {
    setSelectedApplication(application);
    setNote(application.notes || "");
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminDetails");
    window.location.href = "/admin/login";
  };

  // SEARCH AND FILTER
  const filteredApplications = applications.filter((application) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      application.fullName?.toLowerCase().includes(searchValue) ||
      application.registerNumber?.toLowerCase().includes(searchValue) ||
      application.institutionalEmail?.toLowerCase().includes(searchValue) ||
      application.department?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" ||
      application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // PAGINATION
  const itemsPerPage = 6;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / itemsPerPage)
  );

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;

  const paginatedApplications = filteredApplications.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // DASHBOARD COUNTS
  const total = applications.length;

  const pending = applications.filter(
    (app) => app.status === "Pending"
  ).length;

  const shortlisted = applications.filter(
    (app) => app.status === "Shortlisted"
  ).length;

  const rejected = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">

        <div className="admin-sidebar-brand">
          <img src="/cb-kare-logo.png" alt="CB KARE Logo" />
          <span>CB <b>KARE</b></span>
        </div>

        <p className="admin-menu-label">MAIN MENU</p>

        <nav className="admin-sidebar-menu">

          <a
            href="/admin/dashboard"
            className={`admin-nav-link ${
              !isApplicationsPage ? "active" : ""
            }`}
            onClick={(event) => {
              event.preventDefault();
              navigate("/admin/dashboard");
            }}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </a>

          <a
            href="/admin/applications"
            className={`admin-nav-link ${
              isApplicationsPage ? "active" : ""
            }`}
            onClick={(event) => {
              event.preventDefault();
              navigate("/admin/applications");
            }}
          >
            <FileText size={19} />
            <span>Applications</span>
          </a>

        </nav>

        <div className="admin-sidebar-bottom">

          <div className="admin-profile">
            <div className="admin-avatar">
              {(adminDetails.name || "A")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <strong>{adminDetails.name || "Admin"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="admin-logout-button"
            onClick={logout}
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-dashboard-main">

        {/* HEADER */}
        <header className="admin-dashboard-header">

          <div>
            <p className="admin-dashboard-label">
              {isApplicationsPage ? "RECRUITMENT" : "OVERVIEW"}
            </p>

            <h1>
              {isApplicationsPage
                ? "Student Applications"
                : "Admin Dashboard"}
            </h1>

            <p className="admin-welcome-text">
              {isApplicationsPage
                ? "Review and manage student applications."
                : `Welcome back, ${adminDetails.name || "Admin"}!`}
            </p>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              setError("");
              fetchApplications();
            }}
            className="refresh-button"
            disabled={loading}
          >
            <RefreshCw size={16} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>

        </header>

        {/* DASHBOARD STATISTICS */}


{/* DASHBOARD STATISTICS */}
{!isApplicationsPage && (
  <section className="dashboard-stats-grid">
    <div className="dashboard-stat-card">
      <div className="dashboard-stat-icon total-icon">📋</div>
      <div>
        <p>Total Applications</p>
        <h2>{total}</h2>
      </div>
    </div>

    <div className="dashboard-stat-card">
      <div className="dashboard-stat-icon pending-icon">⏳</div>
      <div>
        <p>Pending</p>
        <h2>{pending}</h2>
      </div>
    </div>

    <div className="dashboard-stat-card">
      <div className="dashboard-stat-icon shortlisted-icon">✓</div>
      <div>
        <p>Shortlisted</p>
        <h2>{shortlisted}</h2>
      </div>
    </div>

    <div className="dashboard-stat-card">
      <div className="dashboard-stat-icon rejected-icon">✕</div>
      <div>
        <p>Rejected</p>
        <h2>{rejected}</h2>
      </div>
    </div>
  </section>
)}

        
{/* RECENT APPLICATIONS - DASHBOARD ONLY */}
{!isApplicationsPage && (
  <section className="recent-applications-section">
    <div className="recent-applications-header">
      <div>
        <h2>Recent Applications</h2>
        <p>Latest student applications received</p>
      </div>

      <button
        className="view-all-btn"
        onClick={() => navigate("/admin/applications")}
      >
        View All <span>→</span>
      </button>
    </div>

    <div className="recent-applications-list">
      {loading ? (
        <p className="recent-empty">Loading applications...</p>
      ) : applications.length === 0 ? (
        <p className="recent-empty">No applications received yet.</p>
      ) : (
        applications.slice(0, 5).map((application) => (
          <div
            className="recent-application-row"
            key={application._id}
          >
            <div className="recent-student-info">
              <div className="recent-student-avatar">
                {application.fullName?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <div>
                <h3>{application.fullName}</h3>
                <p>{application.registerNumber}</p>
              </div>
            </div>

            <div className="recent-role-info">
              <span>{application.primaryRole || "Not specified"}</span>
              <small>
                {application.department} · {application.year}
              </small>
            </div>

            <span
              className={`recent-status ${
                application.status?.toLowerCase() || "pending"
              }`}
            >
              {application.status || "Pending"}
            </span>

            <button
              className="recent-view-btn"
              onClick={() => {
                navigate("/admin/applications");
              }}
            >
              View
            </button>
          </div>
        ))
      )}
    </div>
  </section>
)}


        {/* APPLICATIONS PAGE */}
        {isApplicationsPage && (
          <section className="admin-applications-section">

            <div className="admin-applications-heading">
              <div>
                <p className="admin-dashboard-label">RECRUITMENT</p>
                <h2>Student Applications</h2>
              </div>

              <span className="application-count">
                {filteredApplications.length} Applications
              </span>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="admin-table-controls">

              <div className="admin-search-box">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search name, register number or email..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <select
                className="admin-filter-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
              </select>

            </div>

            {/* APPLICATION DATA */}
            {loading ? (
              <div className="admin-loading">
                <RefreshCw size={22} />
                <p>Loading applications...</p>
              </div>
            ) : error ? (
              <p className="admin-error">{error}</p>
            ) : filteredApplications.length === 0 ? (
              <div className="admin-empty">
                <FileText size={35} />
                <h3>No applications found</h3>
                <p>
                  Applications matching your search will appear here.
                </p>
              </div>
            ) : (
              <>

                <div className="admin-table-wrapper">
                  <table className="admin-applications-table">

                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Student</th>
                        <th>Reg. Number</th>
                        <th>Year</th>
                        <th>Department</th>
                        <th>Primary Role</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {paginatedApplications.map((application, index) => (
                        <tr key={application._id}>

                          <td>{startIndex + index + 1}</td>

                          <td>
                            <div className="admin-student-cell">

                              <div className="admin-student-avatar">
                                {(application.fullName || "S")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <strong>{application.fullName}</strong>
                                <span>
                                  {application.institutionalEmail}
                                </span>
                              </div>

                            </div>
                          </td>

                          <td>{application.registerNumber}</td>
                          <td>{application.year}</td>
                          <td>{application.department}</td>
                          <td>{application.primaryRole}</td>

                          <td>
                            <select
                              className={`status-select ${application.status?.toLowerCase()}`}
                              value={application.status}
                              onChange={(e) =>
                                updateStatus(
                                  application._id,
                                  e.target.value
                                )
                              }
                            >
                              <option value="Pending">Pending</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>

                          <td>
                            <button
                              className="admin-view-button"
                              onClick={() => openDetails(application)}
                              title="View application details"
                            >
                              <Eye size={17} />
                            </button>
                          </td>

                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>

                {/* PAGINATION */}
                <div className="admin-pagination">

                  <p>
                    Showing {startIndex + 1}-
                    {Math.min(
                      startIndex + itemsPerPage,
                      filteredApplications.length
                    )}
                    {" "}of {filteredApplications.length} applications
                  </p>

                  <div className="admin-pagination-buttons">

                    <button
                      disabled={safePage === 1}
                      onClick={() => setCurrentPage(safePage - 1)}
                    >
                      <ChevronLeft size={17} />
                    </button>

                    <span>
                      {safePage} / {totalPages}
                    </span>

                    <button
                      disabled={safePage === totalPages}
                      onClick={() => setCurrentPage(safePage + 1)}
                    >
                      <ChevronRight size={17} />
                    </button>

                  </div>
                </div>

              </>
            )}

          </section>
        )}

      </main>

      {/* APPLICATION DETAILS MODAL */}
      {selectedApplication && (
        <div
          className="admin-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedApplication(null);
            }
          }}
        >

          <div className="admin-details-modal">

            {/* MODAL HEADER */}
            <div className="admin-modal-header">

              <div>
                <p className="admin-dashboard-label">
                  APPLICATION DETAILS
                </p>
                <h2>Student Profile</h2>
              </div>

              <button
                className="admin-modal-close"
                onClick={() => setSelectedApplication(null)}
                aria-label="Close application details"
              >
                <X size={21} />
              </button>

            </div>

            {/* STUDENT PROFILE */}
            <div className="admin-modal-student">

              <div className="admin-modal-avatar">
                {(selectedApplication.fullName || "S")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="admin-modal-student-info">
                <h3>{selectedApplication.fullName}</h3>
                <p>
                  Register No: {selectedApplication.registerNumber}
                </p>
              </div>

              <select
                className={`status-select ${selectedApplication.status?.toLowerCase()}`}
                value={selectedApplication.status}
                onChange={(e) =>
                  updateStatus(
                    selectedApplication._id,
                    e.target.value
                  )
                }
              >
                <option value="Pending">Pending</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
              </select>

            </div>

            {/* PERSONAL AND ACADEMIC DETAILS */}
            <div className="admin-details-grid">

              <div className="admin-detail-block">
                <span><Mail size={15} /> Email Address</span>
                <p>
                  {selectedApplication.institutionalEmail || "Not provided"}
                </p>
              </div>

              <div className="admin-detail-block">
                <span><Phone size={15} /> Phone Number</span>
                <p>
                  {selectedApplication.phoneNumber || "Not provided"}
                </p>
              </div>

              <div className="admin-detail-block">
                <span><GraduationCap size={15} /> Academic Year</span>
                <p>{selectedApplication.year || "Not provided"}</p>
              </div>

              <div className="admin-detail-block">
                <span><CalendarDays size={15} /> Applied On</span>
                <p>
                  {selectedApplication.createdAt
                    ? new Date(
                        selectedApplication.createdAt
                      ).toLocaleDateString("en-IN")
                    : "Not available"}
                </p>
              </div>

              <div className="admin-detail-block">
                <span>Department</span>
                <p>{selectedApplication.department || "Not provided"}</p>
              </div>

              <div className="admin-detail-block">
                <span>Section</span>
                <p>{selectedApplication.section || "Not provided"}</p>
              </div>

              <div className="admin-detail-block">
                <span>Primary Role</span>
                <p>{selectedApplication.primaryRole || "Not provided"}</p>
              </div>

              <div className="admin-detail-block">
                <span>Secondary Role</span>
                <p>{selectedApplication.secondaryRole || "Not selected"}</p>
              </div>

            </div>

            {/* SELECTED DOMAINS */}
            <div className="admin-detail-full admin-domains-section">
              <h4>Selected Domains</h4>

              <div className="admin-domain-list">
                {(selectedApplication.domains || []).map((domain) => (
                  <span key={domain}>{domain}</span>
                ))}
              </div>
            </div>

            {/* SKILLS */}
            <div className="admin-detail-full admin-skills-section">
              <h4>Skills / Tools</h4>
              <p>
                {selectedApplication.skills || "Not provided"}
              </p>
            </div>

            {/* PORTFOLIO */}
            <div className="admin-detail-full admin-portfolio-section">
              <h4>Projects / Portfolio Links</h4>

              {selectedApplication.portfolioUrl ? (
                <div className="admin-portfolio-links">
                  {selectedApplication.portfolioUrl
                    .split(/[,\n]+/)
                    .map((link) => {
                      const cleanLink = link.trim();

                      return cleanLink ? (
                        <a
                          key={cleanLink}
                          href={cleanLink}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {cleanLink}
                          <ExternalLink size={14} />
                        </a>
                      ) : null;
                    })}
                </div>
              ) : (
                <p>Not provided</p>
              )}
            </div>

            {/* REASON */}
            <div className="admin-detail-full admin-reason-section">
              <h4>
                Why do you want to join Coding Blocks KARE?
              </h4>
              <p>
                {selectedApplication.reason || "Not provided"}
              </p>
            </div>

            {/* ADMIN NOTES */}
            <div className="admin-notes-section">

              <div className="admin-notes-heading">
                <div>
                  <h4>Admin Notes</h4>
                  <p>Private notes for recruitment review</p>
                </div>

                <Save size={19} />
              </div>

              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add your internal notes about this applicant..."
                rows={4}
                maxLength={2000}
              />

              <button
                className="admin-save-note-button"
                onClick={saveNotes}
                disabled={savingNote}
              >
                <Save size={16} />
                {savingNote ? "Saving..." : "Save Note"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// MAIN APPLICATION ROUTES
function App() {
  return (
    <Routes>
      <Route path="/" element={<StudentPortal />} />

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route
        path="/admin/dashboard"
        element={<AdminDashboard />}
      />

      <Route
        path="/admin/applications"
        element={<AdminDashboard />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;
