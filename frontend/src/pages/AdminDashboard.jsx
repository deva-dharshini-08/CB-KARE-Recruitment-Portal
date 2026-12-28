import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  Eye,
  FileText,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import ApplicationDetailsModal from "../components/ApplicationDetailsModal";
import { API_BASE_URL } from "../constants/recruitment";

const ITEMS_PER_PAGE = 6;

const CSV_HEADERS = [
  "Full Name",
  "Register Number",
  "Year",
  "Institutional Email",
  "Phone Number",
  "Department",
  "Section",
  "Primary Role",
  "Secondary Role",
  "Domains",
  "Skills",
  "Portfolio URL",
  "Reason for Applying",
  "Application Status",
  "Submission Date",
];

function escapeCsvCell(value) {
  const text = String(value ?? "").replace(/\r\n|\r|\n/g, " ");
  return `"${text.replace(/"/g, '""')}"`;
}

function buildApplicationsCsv(records) {
  const rows = records.map((app) => [
    app.fullName,
    app.registerNumber,
    app.year,
    app.institutionalEmail,
    app.phoneNumber,
    app.department,
    app.section,
    app.primaryRole,
    app.secondaryRole || "",
    Array.isArray(app.domains) ? app.domains.join(", ") : "",
    app.skills,
    app.portfolioUrl || "",
    app.reason,
    app.status || "Pending",
    app.createdAt ? new Date(app.createdAt).toLocaleString("en-IN") : "",
  ]);

  const lines = [
    CSV_HEADERS.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];

  return `\uFEFF${lines.join("\r\n")}`;
}

export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const isApplicationsPage = location.pathname === "/admin/applications";

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [noteFeedback, setNoteFeedback] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const token = localStorage.getItem("adminToken");

  const adminDetails = (() => {
    try {
      return JSON.parse(localStorage.getItem("adminDetails") || "{}");
    } catch {
      return {};
    }
  })();

  const clearSessionAndRedirect = useCallback(() => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminDetails");
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const fetchApplications = useCallback(async () => {
    if (!token) return;

    try {
      const response = await axios.get(`${API_BASE_URL}/api/applications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setApplications(response.data.applications || []);
      setError("");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        clearSessionAndRedirect();
        return;
      }

      setError(
        err.response?.data?.message || "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  }, [token, clearSessionAndRedirect]);

  useEffect(() => {
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }

    const timeoutId = window.setTimeout(() => {
      fetchApplications();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [token, fetchApplications, navigate]);

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/api/applications/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications((previous) =>
        previous.map((app) => (app._id === id ? { ...app, status } : app))
      );

      setSelectedApplication((previous) =>
        previous?._id === id ? { ...previous, status } : previous
      );
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        clearSessionAndRedirect();
        return;
      }

      setError(
        err.response?.data?.message || "Unable to update application status."
      );
    }
  };

  const saveNotes = async () => {
    if (!selectedApplication) return;

    try {
      setSavingNote(true);
      setNoteFeedback(null);

      await axios.patch(
        `${API_BASE_URL}/api/applications/${selectedApplication._id}/notes`,
        { notes: note },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications((previous) =>
        previous.map((app) =>
          app._id === selectedApplication._id ? { ...app, notes: note } : app
        )
      );

      setSelectedApplication((previous) =>
        previous ? { ...previous, notes: note } : previous
      );

      setNoteFeedback({
        type: "success",
        text: "Admin note saved successfully.",
      });
    } catch (err) {
      setNoteFeedback({
        type: "error",
        text: err.response?.data?.message || "Unable to save note.",
      });
    } finally {
      setSavingNote(false);
    }
  };

  const openDetails = (application) => {
    setSelectedApplication(application);
    setNote(application.notes || "");
    setNoteFeedback(null);
  };

  const handleExportCsv = async () => {
    if (!token) {
      clearSessionAndRedirect();
      return;
    }

    try {
      setExporting(true);
      setExportFeedback(null);

      const response = await axios.get(`${API_BASE_URL}/api/applications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const latestApplications = response.data.applications || [];
      setApplications(latestApplications);

      if (latestApplications.length === 0) {
        setExportFeedback({
          type: "error",
          text: "No applications available to export.",
        });
        return;
      }

      const csvContent = buildApplicationsCsv(latestApplications);
      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "CB-KARE-Student-Applications.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportFeedback({
        type: "success",
        text: `Exported ${latestApplications.length} application${
          latestApplications.length === 1 ? "" : "s"
        }.`,
      });
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        clearSessionAndRedirect();
        return;
      }

      setExportFeedback({
        type: "error",
        text:
          err.response?.data?.message ||
          "Unable to export applications. Please try again.",
      });
    } finally {
      setExporting(false);
    }
  };

  const filteredApplications = applications.filter((application) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      application.fullName?.toLowerCase().includes(searchValue) ||
      application.registerNumber?.toLowerCase().includes(searchValue) ||
      application.institutionalEmail?.toLowerCase().includes(searchValue) ||
      application.department?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedApplications = filteredApplications.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const total = applications.length;
  const pending = applications.filter((app) => app.status === "Pending").length;
  const shortlisted = applications.filter(
    (app) => app.status === "Shortlisted"
  ).length;
  const rejected = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <img src="/cb-kare-logo.png" alt="CB KARE Logo" />
          <span>
            CB <b>KARE</b>
          </span>
        </div>

        <p className="admin-menu-label">MAIN MENU</p>

        <nav className="admin-sidebar-menu" aria-label="Admin navigation">
          <a
            href="/admin/dashboard"
            className={`admin-nav-link ${!isApplicationsPage ? "active" : ""}`}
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
            className={`admin-nav-link ${isApplicationsPage ? "active" : ""}`}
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
              {(adminDetails.name || "A").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{adminDetails.name || "Admin"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout-button"
            onClick={clearSessionAndRedirect}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-dashboard-main">
        <header className="admin-dashboard-header">
          <div>
            <p className="admin-dashboard-label">
              {isApplicationsPage ? "RECRUITMENT" : "OVERVIEW"}
            </p>

            <h1>
              {isApplicationsPage ? "Student Applications" : "Admin Dashboard"}
            </h1>

            <p className="admin-welcome-text">
              {isApplicationsPage
                ? "Review and manage student applications."
                : `Welcome back, ${adminDetails.name || "Admin"}!`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              fetchApplications();
            }}
            className="refresh-button"
            disabled={loading}
          >
            <RefreshCw size={15} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {!isApplicationsPage && (
          <>
            <section className="dashboard-stats-grid">
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon" aria-hidden="true">
                  <ClipboardList size={21} strokeWidth={1.85} />
                </div>
                <div>
                  <p>Total Applications</p>
                  <h2>{total}</h2>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div
                  className="dashboard-stat-icon pending-icon"
                  aria-hidden="true"
                >
                  <Clock size={21} strokeWidth={1.85} />
                </div>
                <div>
                  <p>Pending</p>
                  <h2>{pending}</h2>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div
                  className="dashboard-stat-icon shortlisted-icon"
                  aria-hidden="true"
                >
                  <CheckCircle2 size={21} strokeWidth={1.85} />
                </div>
                <div>
                  <p>Shortlisted</p>
                  <h2>{shortlisted}</h2>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div
                  className="dashboard-stat-icon rejected-icon"
                  aria-hidden="true"
                >
                  <XCircle size={21} strokeWidth={1.85} />
                </div>
                <div>
                  <p>Rejected</p>
                  <h2>{rejected}</h2>
                </div>
              </div>
            </section>

            <section className="recent-applications-section">
              <div className="recent-applications-header">
                <div>
                  <h2>Recent Applications</h2>
                  <p>Latest student applications received</p>
                </div>

                <button
                  type="button"
                  className="view-all-btn"
                  onClick={() => navigate("/admin/applications")}
                >
                  View All <ArrowRight size={15} strokeWidth={2} />
                </button>
              </div>

              <div className="recent-applications-list">
                {loading ? (
                  <p className="recent-empty">Loading applications...</p>
                ) : error ? (
                  <p className="admin-error">{error}</p>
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
                        type="button"
                        className="recent-view-btn"
                        onClick={() => openDetails(application)}
                      >
                        View
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        {isApplicationsPage && (
          <section className="admin-applications-section">
            <div className="admin-applications-heading">
              <div>
                <p className="admin-dashboard-label">RECRUITMENT</p>
                <h2>Student Applications</h2>
              </div>

              <div className="admin-applications-actions">
                <span className="application-count">
                  {filteredApplications.length} Applications
                </span>

                <button
                  type="button"
                  className="export-button"
                  onClick={handleExportCsv}
                  disabled={exporting}
                >
                  <Download size={15} />
                  {exporting ? "Exporting..." : "Export Data"}
                </button>
              </div>
            </div>

            {exportFeedback?.text && (
              <p
                className={`admin-export-feedback ${exportFeedback.type}`}
                role="status"
              >
                {exportFeedback.text}
              </p>
            )}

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
                aria-label="Filter by status"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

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
                <h3>
                  {applications.length === 0
                    ? "No applications received yet."
                    : "No applications found"}
                </h3>
                <p>
                  {applications.length === 0
                    ? "Submitted student applications from the portal will appear here."
                    : "Applications matching your search will appear here."}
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
                                <span>{application.institutionalEmail}</span>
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
                                updateStatus(application._id, e.target.value)
                              }
                              aria-label={`Status for ${application.fullName}`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="admin-view-button"
                              onClick={() => openDetails(application)}
                              title="View application details"
                              aria-label={`View details for ${application.fullName}`}
                            >
                              <Eye size={17} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="admin-pagination">
                  <p>
                    Showing {startIndex + 1}-
                    {Math.min(
                      startIndex + ITEMS_PER_PAGE,
                      filteredApplications.length
                    )}{" "}
                    of {filteredApplications.length} applications
                  </p>

                  <div className="admin-pagination-buttons">
                    <button
                      type="button"
                      disabled={safePage === 1}
                      onClick={() => setCurrentPage(safePage - 1)}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={17} />
                    </button>

                    <span>
                      {safePage} / {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={safePage === totalPages}
                      onClick={() => setCurrentPage(safePage + 1)}
                      aria-label="Next page"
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

      <ApplicationDetailsModal
        application={selectedApplication}
        note={note}
        onNoteChange={setNote}
        onSaveNotes={saveNotes}
        savingNote={savingNote}
        noteFeedback={noteFeedback}
        onStatusChange={updateStatus}
        onClose={() => setSelectedApplication(null)}
      />
    </div>
  );
}
