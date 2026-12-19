import { useCallback, useEffect, useState } from "react";
import EditProfile from "./EditProfile";
import "./ClientDashboard.css";
import API_URL from "../api";
import ChangePassword from "./ChangePassword";
import CreateProjectRoom from "./CreateProjectRoom";
import ProjectRoomDetails from "./ProjectRoomDetails";




const activities = [
  {
    icon: "✓",
    title: "Payment Released",
    description: "₹40,000 released to Karthik S.",
    time: "2 hours ago",
    color: "green",
  },
  {
    icon: "↑",
    title: "Deliverable Submitted",
    description: "UI Design v2 uploaded by Meenakshi R.",
    time: "5 hours ago",
    color: "blue",
  },
  {
    icon: "₹",
    title: "Funds Locked",
    description: "₹1,20,000 locked for Mobile App.",
    time: "Yesterday",
    color: "orange",
  },
  {
    icon: "+",
    title: "Freelancer Joined",
    description: "Dinesh V. joined Project Room.",
    time: "Yesterday",
    color: "purple",
  },
];


function MilestonesPayments() {
  const summaryCards = [
    { icon: "◈", label: "Total Milestones", value: "—", tone: "purple", note: "Milestone data not connected" },
    { icon: "✓", label: "Completed", value: "—", tone: "green", note: "Awaiting milestone API" },
    { icon: "◷", label: "Awaiting Approval", value: "—", tone: "blue", note: "Awaiting milestone API" },
    { icon: "₹", label: "Pending Payment", value: "—", tone: "orange", note: "Payment data not connected" },
  ];
  return (
    <section className="milestones-page">
      <div className="milestones-page-heading"><div><h1>Milestones &amp; Payments</h1><p>Track milestone progress, approvals and payment releases across your projects.</p></div></div>
      <div className="milestones-stats-grid">
        {summaryCards.map((card) => (<article className="milestone-stat-card" key={card.label}><div className={`milestone-stat-icon ${card.tone}`}>{card.icon}</div><div className="milestone-stat-copy"><h2>{card.value}</h2><p>{card.label}</p><small>{card.note}</small></div></article>))}
      </div>
      <div className="dashboard-panel milestones-list-panel">
        <div className="panel-heading"><div><h2>Project Milestones</h2><p className="milestones-panel-subtitle">Milestones will be organized under their respective Project Rooms.</p></div></div>
        <div className="milestones-empty-state"><div className="milestones-empty-icon">◈</div><h3>Milestone management is not connected yet</h3><p>Your Project Rooms are available, but milestone creation, approval and payment tracking require the milestone and payment backend modules. No sample payment amounts or milestone statuses are being shown as real data.</p><span className="milestones-api-note">Waiting for backend integration</span></div>
      </div>
    </section>
  );
}

function ClientDashboard() {
    const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showCreateProjectRoom, setShowCreateProjectRoom] = useState(false);
  const [projects, setProjects] = useState([]);
const [projectsLoading, setProjectsLoading] = useState(true);
const [projectsError, setProjectsError] = useState("");
const [selectedProjectId, setSelectedProjectId] = useState(null);
const [activeSection, setActiveSection] = useState("dashboard");

const fetchProjects = useCallback(async () => {
  setProjectsLoading(true);
  setProjectsError("");

  try {
    const token = sessionStorage.getItem("token");

    if (!token) {
      throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(`${API_URL}/projects/my-projects`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch Project Rooms.");
    }

    setProjects(data.projects || []);
  } catch (err) {
    setProjectsError(err.message || "Something went wrong.");
  } finally {
    setProjectsLoading(false);
  }
}, []);

const handleNavigation = (section) => {
  setActiveSection(section);

  // Close any currently opened page
  setSelectedProjectId(null);
  setShowEditProfile(false);
  setShowCreateProjectRoom(false);
};

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(`${API_URL}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch profile");
        }

        setUser(data.user);
        sessionStorage.setItem("user", JSON.stringify(data.user));

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
  const timeoutId = window.setTimeout(fetchProjects, 0);

  return () => window.clearTimeout(timeoutId);
}, [fetchProjects]);

    if (loading) {
    return <div className="client-dashboard">Loading your dashboard...</div>;
  }

  if (error) {
    return <div className="client-dashboard">Error: {error}</div>;
  }

  

  return (
    <div className="client-dashboard">

      {/* SIDEBAR */}
      <aside className="client-sidebar">

        <div className="sidebar-brand">
          <h2>🛡 Freelance<span>Trust</span></h2>
          <p>Secure Work • Escrow Payment</p>
        </div>

        <div className="sidebar-user">
          <div className="user-avatar">
               {user?.fullName?.charAt(0).toUpperCase() || "C"}
            </div>
          <div>
            <h4>{user?.fullName || "Client Account"}</h4>
              <p>{user?.email || "Loading profile..."}</p>
          </div>
        </div>

        <nav className="sidebar-menu">

  <a
    href="#dashboard"
    className={activeSection === "dashboard" ? "active" : ""}
    onClick={(e) => {
      e.preventDefault();
      handleNavigation("dashboard");
    }}
  >
    ⌂ Dashboard
  </a>

  <a
    href="#projects"
    className={activeSection === "projects" ? "active" : ""}
    onClick={(e) => {
      e.preventDefault();
      handleNavigation("projects");
    }}
  >
    ▣ Project Rooms
  </a>

  <a
    href="#create-project"
    className={activeSection === "create" ? "active" : ""}
    onClick={(e) => {
      e.preventDefault();
      handleNavigation("create");
      setShowCreateProjectRoom(true);
    }}
  >
    ＋ Create Project Room
  </a>

  {[
    ["milestones", "◈ Milestones & Payments"],
    ["deliverables", "▤ Deliverables"],
    ["invoices", "▧ Invoices"],
    ["disputes", "⚠ Disputes"],
    ["transactions", "◷ Transaction History"],
    ["messages", "✉ Messages"],
    ["notifications", "♧ Notifications"],
    ["settings", "⚙ Settings"],
  ].map(([section, label]) => (
    <a
      key={section}
      href={`#${section}`}
      className={activeSection === section ? "active" : ""}
      onClick={(e) => {
        e.preventDefault();
        handleNavigation(section);
      }}
    >
      {label}
    </a>
  ))}

  <a
    href="#profile"
    className={activeSection === "profile" ? "active" : ""}
    onClick={(e) => {
      e.preventDefault();
      handleNavigation("profile");
      setShowEditProfile(true);
    }}
  >
    ♙ Profile
  </a>

</nav>

        <div className="sidebar-logout">
  <button
    type="button"
    onClick={() => {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      window.location.href = "/login";
    }}
  >
    ↪ Logout
  </button>
</div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="client-main">

        {/* TOPBAR */}
        <header className="client-topbar">

          <div className="dashboard-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search project rooms, freelancers, milestones..."
            />
          </div>

          <div className="topbar-actions">
            <button>✉</button>
            <button>♧</button>
            <div className="topbar-avatar">
               {user?.fullName?.charAt(0).toUpperCase() || "C"}
              </div>
          </div>

        </header>

        <div className="dashboard-content" id="dashboard">

          {selectedProjectId ? (
  <ProjectRoomDetails
  projectId={selectedProjectId}
  onBack={() => handleNavigation("dashboard")}
  onCancelled={() => {
    setSelectedProjectId(null);
    setActiveSection("dashboard");
    fetchProjects();
  }}
/>
) : showEditProfile ? (
  <>
    <EditProfile
      fullName={user?.fullName || ""}
      email={user?.email || ""}
      onSave={(updatedProfile) => {
        const updatedUser = {
          ...user,
          ...updatedProfile,
        };

        setUser(updatedUser);
        sessionStorage.setItem("user", JSON.stringify(updatedUser));
      }}
      onCancel={() => setShowEditProfile(false)}
    />

    <ChangePassword />
  </>
) : showCreateProjectRoom ? (
  <CreateProjectRoom
  onCancel={() => setShowCreateProjectRoom(false)}
  onCreated={fetchProjects}
/>
) : activeSection === "milestones" ? (
  <MilestonesPayments />
) : (
  
  <>
          {/* WELCOME */}
          <section className="welcome-section">
            <div>
              <h1>
                  Welcome Back, {user?.fullName || "Client"}! 👋
                  </h1>
              <p>
                Manage your project rooms, track milestones and approve
                deliverables securely.
              </p>
            </div>
          </section>

          {/* STATISTICS */}
          <section className="stats-grid">

            <div className="stat-card purple-card">
              <div className="stat-icon">▣</div>
              <div>
                <h2>
  {projects.filter((project) => project.status === "open").length}
</h2>
<p>Active Project Rooms</p>
<small>Based on your actual Project Rooms</small>
                <small>+2 from last month</small>
              </div>
            </div>

            <div className="stat-card orange-card">
              <div className="stat-icon">🔒</div>
              <div>
                <h2>₹2,40,000</h2>
                <p>Locked Funds</p>
                <small>Across 4 projects</small>
              </div>
            </div>

            <div className="stat-card blue-card">
              <div className="stat-icon">◷</div>
              <div>
                <h2>3</h2>
                <p>Pending Approvals</p>
                <small>Deliverables to review</small>
              </div>
            </div>

            <div className="stat-card green-card">
              <div className="stat-icon">₹</div>
              <div>
                <h2>₹1,15,000</h2>
                <p>Released Payments</p>
                <small>Across 5 milestones</small>
              </div>
            </div>

          </section>

          {/* PROJECTS AND QUICK ACTIONS */}
          <section className="dashboard-columns">

            <div className="dashboard-left">

              {/* ACTIVE PROJECT ROOMS */}
              
<div className="dashboard-panel" id="projects">
  <div className="panel-heading">
    <h2>My Project Rooms</h2>
    <button
      type="button"
      onClick={fetchProjects}
      className="refresh-projects-button"
      disabled={projectsLoading}
    >
      {projectsLoading ? "Refreshing..." : "↻ Refresh"}
    </button>
  </div>

  {projectsLoading ? (
    <div className="projects-feedback">
      Loading your Project Rooms...
    </div>
  ) : projectsError ? (
    <div className="projects-feedback projects-error">
      <p>{projectsError}</p>
      <button type="button" onClick={fetchProjects}>
        Try Again
      </button>
    </div>
  ) : projects.length === 0 ? (
    <div className="projects-feedback">
      <h3>No Project Rooms yet</h3>
      <p>Create your first Project Room to get started.</p>
    </div>
  ) : (
    <div className="table-wrapper">
      <table className="projects-table">
        <thead>
          <tr>
            <th>Project Room</th>
            <th>Freelancers</th>
            <th>Capacity</th>
            <th>Total Budget</th>
            <th>Deadline</th>
            <th>Status</th>
            <th>Invitation Code</th>
          </tr>
        </thead>

        <tbody>
          {projects.map((project) => (
            <tr key={project._id}>
              <td>
  <button
    type="button"
    className="project-title-button"
    onClick={() => {
  setActiveSection("details");
  setShowEditProfile(false);
  setShowCreateProjectRoom(false);
  setSelectedProjectId(project._id);
}}
  >
    {project.title}
  </button>
  <small>{project._id}</small>
</td>

              <td>
                {project.members?.length > 0
                  ? project.members
                      .map(
                        (member) =>
                          member.freelancer?.fullName || "Freelancer"
                      )
                      .join(", ")
                  : "No freelancers yet"}
              </td>

              <td>
                {project.members?.length || 0}/{project.maxFreelancers}
              </td>

              <td>
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: project.currency || "INR",
                  maximumFractionDigits: 2,
                }).format(project.budget || 0)}
              </td>

              <td>
                {project.deadline
                  ? new Date(project.deadline).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "Not specified"}
              </td>

              <td>
                <span
                  className={`project-status ${
                    project.status === "open" ? "open" : "cancelled"
                  }`}
                >
                  {project.status}
                </span>
              </td>

              <td>
                <code className="project-invitation-code">
                  {project.invitationCode || "—"}
                </code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>


                
{/* ACTIVE PROJECT ROOMS */}
<div className="dashboard-panel">
  <div className="panel-heading">
    <h2>Active Project Rooms</h2>
    <a href="#projects">View All →</a>
  </div>

  {projectsLoading ? (
    <div className="projects-feedback">
      Loading active projects...
    </div>
  ) : projectsError ? (
    <div className="projects-feedback projects-error">
      Unable to load active projects.
    </div>
  ) : projects.filter((project) => project.status === "open").length === 0 ? (
    <div className="projects-feedback">
      <p>No active Project Rooms available.</p>
    </div>
  ) : (
    <div className="table-wrapper">
      <table className="projects-table">
        <thead>
          <tr>
            <th>Project Room</th>
            <th>Freelancer</th>
            <th>Capacity</th>
            <th>Total Budget</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {projects
            .filter((project) => project.status === "open")
            .map((project) => (
              <tr key={project._id}>
                <td>
                  <strong>{project.title}</strong>
                  <small>{project._id}</small>
                </td>

                <td>
                  {project.members?.length > 0
                    ? project.members
                        .map(
                          (member) =>
                            member.freelancer?.fullName || "Freelancer"
                        )
                        .join(", ")
                    : "Awaiting freelancers"}
                </td>

                <td>
                  {project.members?.length || 0}/{project.maxFreelancers}
                </td>

                <td>
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: project.currency || "INR",
                    maximumFractionDigits: 2,
                  }).format(project.budget || 0)}
                </td>

                <td>
                  <span className="project-status open">
                    Open
                  </span>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )}
</div>


              {/* APPROVAL REQUESTS */}
              <div className="dashboard-panel approval-panel" id="milestones">

                <div className="panel-heading">
                  <h2>Milestone Approval Requests (3)</h2>
                  <a href="#all-approvals">View All →</a>
                </div>

                <div className="approval-content">

                  <div className="preview-box">
                    <div className="preview-placeholder">
                      <span>🔒</span>
                      <h3>PREVIEW</h3>
                      <p>Watermarked Deliverable</p>
                    </div>
                  </div>

                  <div className="approval-details">
                    <h3>Milestone 2 – Dashboard UI & Frontend</h3>

                    <p>PR-1045 | E-Commerce Website</p>
                    <p>Submitted by: Karthik S.</p>
                    <p>Amount: <strong>₹40,000</strong></p>

                    <button className="preview-button">
                      ◉ Preview Watermarked File
                    </button>
                  </div>

                  <div className="approval-buttons">
                    <button className="approve-button">
                      ✓ Approve & Release
                    </button>

                    <button className="revision-button">
                      ↻ Request Revision
                    </button>
                  </div>

                </div>

              </div>

            </div>

            {/* RIGHT COLUMN */}
            <div className="dashboard-right">

              <button
  type="button"
  className="create-project-button"
  onClick={() => {
    setShowEditProfile(false);
    setShowCreateProjectRoom(true);
  }}
>
  ＋ Create Project Room
</button>

              {/* QUICK ACTIONS */}
              <div className="dashboard-panel quick-actions">

                <h2>Quick Actions</h2>

                <div className="quick-action-grid">
                  <a href="#invite">
                    🔗
                    <span>Invite Freelancer</span>
                  </a>

                  <a href="#lock-funds">
                    🔒
                    <span>Lock Funds</span>
                  </a>

                  <a href="#invoice">
                    ▤
                    <span>Create Invoice</span>
                  </a>

                  <a href="#dispute">
                    ⚠
                    <span>Raise Dispute</span>
                  </a>
                </div>

              </div>

              {/* RECENT ACTIVITY */}
              <div className="dashboard-panel activity-panel">

                <div className="panel-heading">
                  <h2>Recent Activity</h2>
                  <a href="#activity">View All →</a>
                </div>

                <div className="activity-list">

                  {activities.map((activity, index) => (
                    <div className="activity-item" key={index}>

                      <div className={`activity-icon ${activity.color}`}>
                        {activity.icon}
                      </div>

                      <div className="activity-details">
                        <h4>{activity.title}</h4>
                        <p>{activity.description}</p>
                        <small>{activity.time}</small>
                      </div>

                    </div>
                  ))}

                </div>

              </div>

            </div>

          </section>

        </>
      )}

        </div>

      </main>   

    </div>
  );
}

export default ClientDashboard;