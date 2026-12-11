
import { useEffect, useMemo, useState } from "react";
import "./App.css";

import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from "./services/applicationService";

// Get today's date using local time
function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Return an empty form
function getEmptyForm() {
  return {
    company: "",
    role: "",
    location: "",
    status: "Applied",
    date: getTodayDate(),
  };
}

function App() {
  // Applications retrieved from MongoDB
  const [applications, setApplications] = useState([]);

  // Loading and API error states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Search and filter
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Add and edit form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(getEmptyForm);

  // Load applications from MongoDB when component starts
  useEffect(() => {
    let cancelled = false;

    const loadApplications = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getApplications();

        if (!cancelled) {
          setApplications(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load applications.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadApplications();

    return () => {
      cancelled = true;
    };
  }, []);

  // Search and filter applications
  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        application.company.toLowerCase().includes(search) ||
        application.role.toLowerCase().includes(search) ||
        application.location.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  // Dashboard statistics
  const total = applications.length;

  const applied = applications.filter(
    (app) => app.status === "Applied"
  ).length;

  const interviews = applications.filter(
    (app) => app.status === "Interview"
  ).length;

  const selected = applications.filter(
    (app) => app.status === "Selected"
  ).length;

  const rejected = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  // Handle form input changes
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setFormError("");
    setError("");
  };

  // Open form for a new application
  const handleOpenAddForm = () => {
    setEditingId(null);
    setFormData(getEmptyForm());
    setFormError("");
    setError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Open form for editing an application
  const handleEditApplication = (application) => {
    setFormData({
      company: application.company,
      role: application.role,
      location: application.location,
      status: application.status,
      date: application.date,
    });

    setEditingId(application._id);
    setFormError("");
    setError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Create or update an application in MongoDB
  const handleSaveApplication = async (event) => {
    event.preventDefault();

    const company = formData.company.trim();
    const role = formData.role.trim();
    const location = formData.location.trim();

    if (!company || !role || !location || !formData.date) {
      setFormError("Please complete all required fields.");
      return;
    }

    const applicationData = {
      company,
      role,
      location,
      status: formData.status,
      date: formData.date,
    };

    try {
      setSaving(true);
      setFormError("");
      setError("");
      setSuccessMessage("");

      if (editingId !== null) {
        // Update existing MongoDB document
        const updatedApplication = await updateApplication(
          editingId,
          applicationData
        );

        setApplications((currentApplications) =>
          currentApplications.map((application) =>
            application._id === editingId
              ? updatedApplication
              : application
          )
        );

        setSuccessMessage("Application updated successfully.");
      } else {
        // Create a new MongoDB document
        const newApplication = await createApplication(
          applicationData
        );

        setApplications((currentApplications) => [
          newApplication,
          ...currentApplications,
        ]);

        setSuccessMessage("Application added successfully.");
      }

      setFormData(getEmptyForm());
      setEditingId(null);
      setSearchTerm("");
      setStatusFilter("All");
      setShowForm(false);
    } catch (err) {
      setFormError(
        err.message || "Unable to save application."
      );
    } finally {
      setSaving(false);
    }
  };

  // Cancel the add/edit form
  const handleCancelForm = () => {
    setFormData(getEmptyForm());
    setEditingId(null);
    setFormError("");
    setShowForm(false);
  };

  // Delete an application from MongoDB
  const handleDeleteApplication = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccessMessage("");

      await deleteApplication(id);

      setApplications((currentApplications) =>
        currentApplications.filter(
          (application) => application._id !== id
        )
      );

      if (editingId === id) {
        handleCancelForm();
      }

      setSuccessMessage("Application deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete application.");
    }
  };

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">J</span>
          <h2>JobTrack</h2>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="navigation">
          <a href="#overview" className="nav-link active">
            ▦ Dashboard
          </a>

          <a href="#applications" className="nav-link">
            ▤ Applications
          </a>
        </nav>

        <div className="sidebar-footer">
          <div className="profile-avatar">U</div>

          <div>
            <strong>Job Seeker</strong>
            <p>Personal Workspace</p>
          </div>
        </div>
      </aside>

      {/* Main dashboard */}
      <main className="main-content" id="overview">

        {/* Header */}
        <header className="top-header">
          <div>
            <p className="breadcrumb">
              Workspace / Dashboard
            </p>

            <h1>Dashboard</h1>
          </div>

          <div className="header-date">
            Job Application Overview
          </div>
        </header>

        {/* Welcome section */}
        <section className="welcome-section">
          <div>
            <p className="welcome-label">
              YOUR CAREER JOURNEY
            </p>

            <h2>Welcome to JobTrack!</h2>

            <p>
              Keep track of your job applications and career progress.
            </p>
          </div>
        </section>

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <p>Total Applications</p>
            <h2>{total}</h2>
            <span className="stat-note">
              All tracked applications
            </span>
          </div>

          <div className="stat-card">
            <p>Applied</p>
            <h2>{applied}</h2>
            <span className="stat-note">
              Applications submitted
            </span>
          </div>

          <div className="stat-card">
            <p>Interviews</p>
            <h2>{interviews}</h2>
            <span className="stat-note">
              Interview opportunities
            </span>
          </div>

          <div className="stat-card">
            <p>Selected</p>
            <h2>{selected}</h2>
            <span className="stat-note">
              Successful applications
            </span>
          </div>

          <div className="stat-card">
            <p>Rejected</p>
            <h2>{rejected}</h2>
            <span className="stat-note">
              Unsuccessful applications
            </span>
          </div>
        </section>

        {/* Applications section */}
        <section
          className="applications-section"
          id="applications"
        >

          {/* Section heading */}
          <div className="section-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>
                Review and track your job applications.
              </p>
            </div>

            <button
              className="primary-button"
              type="button"
              onClick={handleOpenAddForm}
              disabled={loading}
            >
              + Add Application
            </button>
          </div>

          {/* API success and error messages */}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {successMessage && (
            <p className="success-message" role="status">
              {successMessage}
            </p>
          )}

          {/* Add/Edit form */}
          {showForm && (
            <form
              className="application-form"
              onSubmit={handleSaveApplication}
            >
              <h3>
                {editingId !== null
                  ? "Edit Application"
                  : "Add New Application"}
              </h3>

              <div className="form-grid">

                <label>
                  Company Name

                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleFormChange}
                    placeholder="Enter company name"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Job Role

                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleFormChange}
                    placeholder="Enter job role"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Location

                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleFormChange}
                    placeholder="Enter location"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Application Status

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </label>

                <label>
                  Applied Date

                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleFormChange}
                    required
                  />
                </label>

              </div>

              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="form-actions">
                <button
                  className="primary-button"
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Save Application"}
                </button>

                <button
                  className="secondary-button"
                  type="button"
                  onClick={handleCancelForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Search and filter */}
          <div className="table-controls">
            <input
              type="text"
              placeholder="Search company, role or location..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              aria-label="Search applications"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filter by application status"
            >
              <option value="All">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Applications table */}
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      Loading applications...
                    </td>
                  </tr>
                ) : filteredApplications.length > 0 ? (
                  filteredApplications.map((application) => (
                    <tr key={application._id}>
                      <td className="company-name">
                        {application.company}
                      </td>

                      <td>{application.role}</td>

                      <td>{application.location}</td>

                      <td>
                        <span
                          className={`status-badge ${application.status.toLowerCase()}`}
                        >
                          {application.status}
                        </span>
                      </td>

                      <td>{application.date}</td>

                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="table-action edit-button"
                            onClick={() =>
                              handleEditApplication(application)
                            }
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="table-action delete-button"
                            onClick={() =>
                              handleDeleteApplication(application._id)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      {applications.length === 0
                        ? "No applications yet. Add your first application!"
                        : "No matching applications found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </section>
      </main>
    </div>
  );
}

export default App;
