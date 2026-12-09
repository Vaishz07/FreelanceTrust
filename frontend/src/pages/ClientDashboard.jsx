import "./ClientDashboard.css";

const projects = [
  {
    id: "PR-1045",
    name: "E-Commerce Website",
    freelancer: "Karthik S.",
    progress: 50,
    amount: "₹80,000",
    status: "Review Deliverable",
    statusClass: "review",
  },
  {
    id: "PR-1044",
    name: "Brand Identity Package",
    freelancer: "Meenakshi R.",
    progress: 75,
    amount: "₹40,000",
    status: "Awaiting Submission",
    statusClass: "waiting",
  },
  {
    id: "PR-1043",
    name: "Mobile App (MVP)",
    freelancer: "Dinesh V.",
    progress: 25,
    amount: "₹1,20,000",
    status: "View Milestones",
    statusClass: "milestone",
  },
  {
    id: "PR-1042",
    name: "Product Promo Video",
    freelancer: "Sowmiya K.",
    progress: 100,
    amount: "₹50,000",
    status: "Completed",
    statusClass: "completed",
  },
];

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

function ClientDashboard() {
  return (
    <div className="client-dashboard">

      {/* SIDEBAR */}
      <aside className="client-sidebar">

        <div className="sidebar-brand">
          <h2>🛡 Freelance<span>Trust</span></h2>
          <p>Secure Work • Escrow Payment</p>
        </div>

        <div className="sidebar-user">
          <div className="user-avatar">C</div>
          <div>
            <h4>Client Account</h4>
            <p>Welcome Back!</p>
          </div>
        </div>

        <nav className="sidebar-menu">
          <a href="#dashboard" className="active">⌂ Dashboard</a>
          <a href="#projects">▣ Project Rooms</a>
          <a href="#create-project">＋ Create Project Room</a>
          <a href="#milestones">◈ Milestones & Payments</a>
          <a href="#deliverables">▤ Deliverables</a>
          <a href="#invoices">▧ Invoices</a>
          <a href="#disputes">⚠ Disputes</a>
          <a href="#transactions">◷ Transaction History</a>
          <a href="#messages">✉ Messages</a>
          <a href="#notifications">♧ Notifications</a>
          <a href="#profile">♙ Profile</a>
          <a href="#settings">⚙ Settings</a>
        </nav>

        <div className="sidebar-logout">
          <a href="#logout">↪ Logout</a>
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
            <div className="topbar-avatar">C</div>
          </div>

        </header>

        <div className="dashboard-content" id="dashboard">

          {/* WELCOME */}
          <section className="welcome-section">
            <div>
              <h1>Welcome Back, Client! 👋</h1>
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
                <h2>6</h2>
                <p>Active Project Rooms</p>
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
                  <h2>Active Project Rooms</h2>
                  <a href="#all-projects">View All →</a>
                </div>

                <div className="table-wrapper">
                  <table className="projects-table">

                    <thead>
                      <tr>
                        <th>Project Room</th>
                        <th>Freelancer</th>
                        <th>Progress</th>
                        <th>Locked Amount</th>
                        <th>Next Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {projects.map((project) => (
                        <tr key={project.id}>

                          <td>
                            <strong>{project.name}</strong>
                            <small>{project.id}</small>
                          </td>

                          <td>{project.freelancer}</td>

                          <td>
                            <div className="progress-info">
                              {project.progress}%
                            </div>

                            <div className="progress-bar">
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${project.progress}%`,
                                }}
                              />
                            </div>
                          </td>

                          <td>{project.amount}</td>

                          <td>
                            <span
                              className={`project-status ${project.statusClass}`}
                            >
                              {project.status}
                            </span>
                          </td>

                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>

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

              <a
                href="#create-project"
                className="create-project-button"
              >
                ＋ Create Project Room
              </a>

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

        </div>

      </main>

    </div>
  );
}

export default ClientDashboard;