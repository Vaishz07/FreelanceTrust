
import { useCallback, useEffect, useState } from "react";
import API_URL from "../api";
import "./ProjectRoomDetails.css";

function ProjectRoomDetails({ projectId, onBack, onCancelled }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchProjectDetails = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("token");

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(`${API_URL}/projects/${projectId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load Project Room.");
      }

      setProject(data.project || data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchProjectDetails();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [fetchProjectDetails]);

  const handleRequest = async (freelancerId, status) => {
    setActionLoading(freelancerId);
    setMessage("");
    setError("");

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/projects/${projectId}/requests/${freelancerId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Unable to ${status} request.`);
      }

      setMessage(
        data.message ||
          `Freelancer request ${status} successfully.`
      );

      await fetchProjectDetails();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionLoading("");
    }
  };

  const handleCancelProject = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this Project Room? This action may not be reversible."
    );

    if (!confirmed) return;

    setActionLoading("cancel");
    setMessage("");
    setError("");

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/projects/${projectId}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel Project Room.");
      }

      if (onCancelled) {
        onCancelled();
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionLoading("");
    }
  };

  const handleCopyCode = async () => {
    if (!project?.invitationCode) return;

    try {
      await navigator.clipboard.writeText(project.invitationCode);
      setMessage("Invitation code copied successfully!");
      setError("");
    } catch {
      setError("Unable to copy the invitation code. Please copy it manually.");
    }
  };

  const formatBudget = (amount, currency) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : "Not specified";

  if (loading) {
    return (
      <div className="project-details-page">
        <div className="project-details-feedback">
          Loading Project Room details...
        </div>
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="project-details-page">
        <button className="project-back-button" onClick={onBack}>
          ← Back to Dashboard
        </button>

        <div className="project-details-feedback project-details-error">
          {error}
          <button onClick={fetchProjectDetails}>Try Again</button>
        </div>
      </div>
    );
  }

  if (!project) return null;

  const members = project.members || [];
  const requests = project.joinRequests || [];
  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  );

  const isOpen = project.status === "open";

  return (
    <div className="project-details-page">
      <button className="project-back-button" onClick={onBack}>
        ← Back to Dashboard
      </button>

      <div className="project-details-heading">
        <div>
          <span className="project-details-eyebrow">PROJECT ROOM</span>
          <h1>{project.title}</h1>
          <p>Project ID: {project._id}</p>
        </div>

        <span
          className={`project-details-status ${
            isOpen ? "status-open" : "status-cancelled"
          }`}
        >
          {project.status}
        </span>
      </div>

      {message && (
        <div className="project-details-message success">
          {message}
        </div>
      )}

      {error && (
        <div className="project-details-message error">
          {error}
        </div>
      )}

      <section className="project-details-card">
        <h2>Project Overview</h2>
        <p className="project-description">
          {project.description || "No project description provided."}
        </p>

        <div className="project-overview-grid">
          <div className="project-overview-item">
            <span>Total Project Budget</span>
            <strong>
              {formatBudget(project.budget, project.currency)}
            </strong>
          </div>

          <div className="project-overview-item">
            <span>Freelancer Capacity</span>
            <strong>
              {members.length}/{project.maxFreelancers}
            </strong>
          </div>

          <div className="project-overview-item">
            <span>Project Deadline</span>
            <strong>{formatDate(project.deadline)}</strong>
          </div>

          <div className="project-overview-item">
            <span>Created On</span>
            <strong>{formatDate(project.createdAt)}</strong>
          </div>
        </div>
      </section>

      <section className="project-invitation-card">
        <div>
          <span>YOUR PROJECT INVITATION CODE</span>
          <h2>{project.invitationCode || "Not available"}</h2>
          <p>Share this code with freelancers so they can request to join.</p>
        </div>

        {project.invitationCode && (
          <button onClick={handleCopyCode}>
            Copy Code
          </button>
        )}
      </section>

      <section className="project-details-card">
        <div className="project-section-heading">
          <div>
            <h2>Freelancer Join Requests</h2>
            <p>Review freelancers who want to join this Project Room.</p>
          </div>
          <span className="project-count">
            {pendingRequests.length} Pending
          </span>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="project-empty-state">
            <span>♧</span>
            <h3>No pending requests</h3>
            <p>New freelancer requests will appear here.</p>
          </div>
        ) : (
          <div className="project-request-list">
            {pendingRequests.map((request) => {
              const freelancer = request.freelancer;
              const freelancerId =
                typeof freelancer === "object"
                  ? freelancer?._id
                  : freelancer;

              const freelancerName =
                typeof freelancer === "object"
                  ? freelancer?.fullName || "Freelancer"
                  : "Freelancer";

              const freelancerEmail =
                typeof freelancer === "object"
                  ? freelancer?.email || ""
                  : "";

              return (
                <div
                  className="project-request-item"
                  key={request._id || freelancerId}
                >
                  <div className="project-request-avatar">
                    {freelancerName.charAt(0).toUpperCase()}
                  </div>

                  <div className="project-request-info">
                    <h3>{freelancerName}</h3>
                    <p>{freelancerEmail || `Freelancer ID: ${freelancerId}`}</p>
                    <small>
                      Requested: {formatDate(request.requestedAt)}
                    </small>
                  </div>

                  <div className="project-request-actions">
                    <button
                      className="request-approve-button"
                      disabled={!isOpen || actionLoading !== ""}
                      onClick={() =>
                        handleRequest(freelancerId, "approved")
                      }
                    >
                      {actionLoading === freelancerId
                        ? "Please wait..."
                        : "Approve"}
                    </button>

                    <button
                      className="request-reject-button"
                      disabled={!isOpen || actionLoading !== ""}
                      onClick={() =>
                        handleRequest(freelancerId, "rejected")
                      }
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="project-details-card">
        <div className="project-section-heading">
          <div>
            <h2>Project Members</h2>
            <p>Freelancers approved to work on this Project Room.</p>
          </div>
          <span className="project-count">
            {members.length} / {project.maxFreelancers}
          </span>
        </div>

        {members.length === 0 ? (
          <div className="project-empty-state">
            <span>♙</span>
            <h3>No members yet</h3>
            <p>Approved freelancers will appear here.</p>
          </div>
        ) : (
          <div className="project-member-list">
            {members.map((member) => {
              const freelancer = member.freelancer || {};

              return (
                <div
                  className="project-member-item"
                  key={member._id || freelancer._id}
                >
                  <div className="project-request-avatar">
                    {(freelancer.fullName || "F")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <h3>{freelancer.fullName || "Freelancer"}</h3>
                    <p>{freelancer.email || "Email not available"}</p>
                  </div>

                  <span className="project-member-badge">
                    Approved
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {isOpen && (
        <section className="project-danger-zone">
          <div>
            <h2>Cancel Project Room</h2>
            <p>
              Cancelling this room will prevent further project participation.
            </p>
          </div>

          <button
            disabled={actionLoading !== ""}
            onClick={handleCancelProject}
          >
            {actionLoading === "cancel"
              ? "Cancelling..."
              : "Cancel Project Room"}
          </button>
        </section>
      )}
    </div>
  );
}

export default ProjectRoomDetails;
