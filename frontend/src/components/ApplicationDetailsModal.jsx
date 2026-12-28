import {
  CalendarDays,
  ExternalLink,
  GraduationCap,
  Mail,
  Phone,
  Save,
  X,
} from "lucide-react";

export default function ApplicationDetailsModal({
  application,
  note,
  onNoteChange,
  onSaveNotes,
  savingNote,
  noteFeedback,
  onStatusChange,
  onClose,
}) {
  if (!application) return null;

  const portfolioLinks = application.portfolioUrl
    ? application.portfolioUrl
        .split(/[,\n]+/)
        .map((link) => link.trim())
        .filter(Boolean)
    : [];

  return (
    <div
      className="admin-modal-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="admin-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-student-profile-title"
      >
        <div className="admin-modal-header">
          <div>
            <p className="admin-dashboard-label">APPLICATION DETAILS</p>
            <h2 id="modal-student-profile-title">Student Profile</h2>
          </div>

          <button
            type="button"
            className="admin-modal-close"
            onClick={onClose}
            aria-label="Close application details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-modal-student">
          <div className="admin-modal-avatar">
            {(application.fullName || "S").charAt(0).toUpperCase()}
          </div>

          <div className="admin-modal-student-info">
            <h3>{application.fullName}</h3>
            <p>Register No: {application.registerNumber}</p>
          </div>

          <select
            className={`status-select ${application.status?.toLowerCase()}`}
            value={application.status}
            onChange={(e) => onStatusChange(application._id, e.target.value)}
            aria-label="Application status"
          >
            <option value="Pending">Pending</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="admin-details-grid">
          <div className="admin-detail-block">
            <span>
              <Mail size={14} /> Email Address
            </span>
            <p>{application.institutionalEmail || "Not provided"}</p>
          </div>

          <div className="admin-detail-block">
            <span>
              <Phone size={14} /> Phone Number
            </span>
            <p>{application.phoneNumber || "Not provided"}</p>
          </div>

          <div className="admin-detail-block">
            <span>
              <GraduationCap size={14} /> Academic Year
            </span>
            <p>{application.year || "Not provided"}</p>
          </div>

          <div className="admin-detail-block">
            <span>
              <CalendarDays size={14} /> Applied On
            </span>
            <p>
              {application.createdAt
                ? new Date(application.createdAt).toLocaleDateString("en-IN")
                : "Not available"}
            </p>
          </div>

          <div className="admin-detail-block">
            <span>Department</span>
            <p>{application.department || "Not provided"}</p>
          </div>

          <div className="admin-detail-block">
            <span>Section</span>
            <p>{application.section || "Not provided"}</p>
          </div>

          <div className="admin-detail-block">
            <span>Primary Role</span>
            <p>{application.primaryRole || "Not provided"}</p>
          </div>

          <div className="admin-detail-block">
            <span>Secondary Role</span>
            <p>{application.secondaryRole || "Not selected"}</p>
          </div>
        </div>

        <div className="admin-detail-full">
          <h4>Selected Domains</h4>
          <div className="admin-domain-list">
            {(application.domains || []).map((domain) => (
              <span key={domain}>{domain}</span>
            ))}
          </div>
        </div>

        <div className="admin-detail-full">
          <h4>Skills / Tools</h4>
          <p>{application.skills || "Not provided"}</p>
        </div>

        <div className="admin-detail-full">
          <h4>Projects / Portfolio Links</h4>
          {portfolioLinks.length > 0 ? (
            <div className="admin-portfolio-links">
              {portfolioLinks.map((link) => (
                <a key={link} href={link} target="_blank" rel="noreferrer">
                  {link}
                  <ExternalLink size={14} />
                </a>
              ))}
            </div>
          ) : (
            <p>Not provided</p>
          )}
        </div>

        <div className="admin-detail-full">
          <h4>Why do you want to join Coding Blocks KARE?</h4>
          <p>{application.reason || "Not provided"}</p>
        </div>

        <div className="admin-notes-section">
          <div className="admin-notes-heading">
            <div>
              <h4>Admin Notes</h4>
              <p>Private notes for recruitment review</p>
            </div>
            <Save size={18} />
          </div>

          <textarea
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="Add your internal notes about this applicant..."
            rows={4}
            maxLength={2000}
          />

          <div className="admin-notes-actions">
            <button
              type="button"
              className="admin-save-note-button"
              onClick={onSaveNotes}
              disabled={savingNote}
            >
              <Save size={15} />
              {savingNote ? "Saving..." : "Save Note"}
            </button>

            {noteFeedback?.text && (
              <span
                className={`admin-note-feedback ${noteFeedback.type}`}
                role="status"
              >
                {noteFeedback.text}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
