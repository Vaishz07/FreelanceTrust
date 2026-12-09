import "./FreelancerDashboard.css";

const projects = [
  {
    name: "E-Commerce Website",
    client: "Arun V.",
    progress: 75,
    deadline: "Dec 10, 2026",
    icon: "💻",
  },
  {
    name: "Mobile App UI",
    client: "Priya M.",
    progress: 100,
    deadline: "Nov 28, 2026",
    icon: "📱",
  },
  {
    name: "Brand Identity Design",
    client: "Dinesh R.",
    progress: 40,
    deadline: "Dec 15, 2026",
    icon: "🎨",
  },
];

const milestones = [
  {
    name: "UI Design – Mobile App",
    project: "Mobile App UI",
    date: "Dec 05, 2026",
    due: "Due in 3 Days",
  },
  {
    name: "Homepage Development",
    project: "E-Commerce Website",
    date: "Dec 08, 2026",
    due: "Due in 6 Days",
  },
  {
    name: "Logo Concepts (Final)",
    project: "Brand Identity Design",
    date: "Dec 12, 2026",
    due: "Due in 10 Days",
  },
];

const messages = [
  {
    initials: "A",
    name: "Arun V.",
    message: "Can you share the updated files?",
    time: "10:24 AM",
    color: "blue",
  },
  {
    initials: "P",
    name: "Priya M.",
    message: "The design looks great! Just one...",
    time: "Yesterday",
    color: "yellow",
  },
  {
    initials: "D",
    name: "Dinesh R.",
    message: "When can you deliver the next...",
    time: "Nov 29",
    color: "purple",
  },
];

const notifications = [
  {
    icon: "✓",
    title: "Milestone Approved",
    message: "Mobile App UI – Final Design has been approved.",
    time: "2 hours ago",
    color: "green",
  },
  {
    icon: "▤",
    title: "Payment Received",
    message: "₹25,000 has been released to your account.",
    time: "5 hours ago",
    color: "blue",
  },
  {
    icon: "▣",
    title: "New Project Invitation",
    message: "You've been invited to bid on Portfolio Website.",
    time: "Yesterday",
    color: "purple",
  },
];

function FreelancerDashboard() {
  return (
    <div className="freelancer-dashboard">

      {/* SIDEBAR */}
      <aside className="freelancer-sidebar">

        <h2 className="freelancer-logo">
          Freelance<span>Trust</span>
        </h2>

        <div className="freelancer-profile">
          <div className="profile-avatar">K</div>
          <h3>Karthik S.</h3>
          <p>Freelancer</p>
        </div>

        <nav className="freelancer-nav">
          <a className="active" href="/freelancer-dashboard">
            ⌂ <span>Dashboard</span>
          </a>

          <a href="#available">
            ⌕ <span>Available Projects</span>
          </a>

          <a href="#projects">
            ▢ <span>My Projects</span>
          </a>

          <a href="#milestones">
            ⚑ <span>Milestones</span>
          </a>

          <a href="#earnings">
            ▤ <span>Earnings</span>
          </a>

          <a href="#invoices">
            ▧ <span>Invoices</span>
          </a>

          <a href="#vault">
            ▣ <span>File Vault</span>
          </a>

          <a href="#messages">
            ▱ <span>Messages</span>
            <b>3</b>
          </a>

          <a href="#notifications">
            ♧ <span>Notifications</span>
            <b>5</b>
          </a>

          <a href="#profile">
            ♙ <span>Profile</span>
          </a>

          <a href="#settings">
            ⚙ <span>Settings</span>
          </a>
        </nav>

        <a className="logout-link" href="/">
          ⇥ <span>Logout</span>
        </a>

      </aside>

      {/* MAIN CONTENT */}
      <main className="freelancer-main">

        {/* TOPBAR */}
        <header className="freelancer-topbar">

          <input
            type="search"
            placeholder="Search projects, clients, skills..."
            aria-label="Search projects, clients and skills"
          />

          <div className="topbar-actions">
            <button aria-label="Notifications">♧</button>
            <button aria-label="Messages">▱</button>
            <span>Freelancer</span>
            <div className="small-avatar">K</div>
          </div>

        </header>

        {/* WELCOME SECTION */}
        <section className="freelancer-welcome">

          <div>
            <h1>Welcome Back, Karthik! 👋</h1>
            <p>
              Find new opportunities, manage your projects and grow your earnings.
            </p>
          </div>

          <button className="find-projects-button">
            ⌕ &nbsp; Find New Projects
          </button>

        </section>

        {/* STATISTICS */}
        <section className="freelancer-stats">

          <div className="stat-card orange-stat">
            <div className="stat-icon">▣</div>
            <div>
              <h2>08</h2>
              <p>Active Projects</p>
            </div>
          </div>

          <div className="stat-card green-stat">
            <div className="stat-icon">✓</div>
            <div>
              <h2>03</h2>
              <p>Completed Projects</p>
            </div>
          </div>

          <div className="stat-card blue-stat">
            <div className="stat-icon">▤</div>
            <div>
              <h2>₹72,500</h2>
              <p>Total Earnings</p>
            </div>
          </div>

          <div className="stat-card purple-stat">
            <div className="stat-icon">▦</div>
            <div>
              <h2>02</h2>
              <p>Pending Milestones</p>
            </div>
          </div>

        </section>

        {/* PROJECTS AND MILESTONES */}
        <section className="freelancer-middle-grid">

          {/* ACTIVE PROJECTS */}
          <div className="dashboard-card" id="projects">

            <div className="card-heading">
              <h2>📁 My Active Projects</h2>
              <a href="#projects">View All →</a>
            </div>

            <div className="project-table-wrap">

              <table className="project-table">

                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Client</th>
                    <th>Progress</th>
                    <th>Deadline</th>
                  </tr>
                </thead>

                <tbody>
                  {projects.map((project) => (
                    <tr key={project.name}>

                      <td>
                        {project.icon} &nbsp;
                        {project.name}
                      </td>

                      <td>{project.client}</td>

                      <td>
                        <div className="progress-cell">

                          <div className="progress-track">
                            <div
                              style={{
                                width: `${project.progress}%`,
                              }}
                            />
                          </div>

                          <span>{project.progress}%</span>

                        </div>
                      </td>

                      <td>{project.deadline}</td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>

          </div>

          {/* UPCOMING MILESTONES */}
          <div className="dashboard-card" id="milestones">

            <div className="card-heading">
              <h2>⚑ Upcoming Milestones</h2>
              <a href="#milestones">View All →</a>
            </div>

            <div className="milestone-list">

              {milestones.map((milestone) => (
                <div className="milestone-item" key={milestone.name}>

                  <div className="milestone-circle"></div>

                  <div className="milestone-info">
                    <strong>{milestone.name}</strong>
                    <span>{milestone.project}</span>
                  </div>

                  <span className="milestone-date">
                    {milestone.date}
                  </span>

                  <span className="due-badge">
                    {milestone.due}
                  </span>

                </div>
              ))}

            </div>

          </div>

        </section>

        {/* EARNINGS, MESSAGES AND NOTIFICATIONS */}
        <section className="freelancer-bottom-grid">

          {/* EARNINGS */}
          <div className="dashboard-card earnings-card" id="earnings">

            <div className="card-heading">
              <h2>📈 Earnings Overview</h2>

              <select defaultValue="6" aria-label="Earnings period">
                <option value="6">Last 6 Months</option>
                <option value="3">Last 3 Months</option>
              </select>
            </div>

            <div className="earnings-total">
              ₹72,500
            </div>

            <div className="earnings-chart">

              {[30, 40, 55, 68, 80, 90].map((height, index) => (
                <div className="chart-column" key={index}>

                  <div
                    className="chart-bar"
                    style={{ height: `${height}%` }}
                  />

                  <span>
                    {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index]}
                  </span>

                </div>
              ))}

            </div>

          </div>

          {/* RECENT MESSAGES */}
          <div className="dashboard-card" id="messages">

            <div className="card-heading">
              <h2>💬 Recent Messages</h2>
              <a href="#messages">View All →</a>
            </div>

            <div className="message-list">

              {messages.map((message) => (
                <div className="message-item" key={message.name}>

                  <div className={`message-avatar ${message.color}`}>
                    {message.initials}
                  </div>

                  <div className="message-content">
                    <strong>{message.name}</strong>
                    <p>{message.message}</p>
                  </div>

                  <span className="message-time">
                    {message.time}
                  </span>

                </div>
              ))}

            </div>

          </div>

          {/* NOTIFICATIONS */}
          <div className="dashboard-card" id="notifications">

            <div className="card-heading">
              <h2>♧ Notifications</h2>
              <a href="#notifications">View All →</a>
            </div>

            <div className="notification-list">

              {notifications.map((notification) => (
                <div
                  className="notification-item"
                  key={notification.title}
                >

                  <div className={`notification-icon ${notification.color}`}>
                    {notification.icon}
                  </div>

                  <div className="notification-content">
                    <strong>{notification.title}</strong>
                    <p>{notification.message}</p>
                  </div>

                  <span>{notification.time}</span>

                </div>
              ))}

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default FreelancerDashboard;