
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FreelancerDashboard.css";

function FreelancerDashboard() {
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [invitationCode, setInvitationCode] = useState("");
const [joinMessage, setJoinMessage] = useState("");

const [myProjectRooms] = useState([
  {
    id: 1,
    name: "E-Commerce Website",
    client: "Client A",
    status: "Approved",
  },
  {
    id: 2,
    name: "Brand Identity Design",
    client: "Client B",
    status: "Pending",
  },
  {
    id: 3,
    name: "Mobile App UI Design",
    client: "Client C",
    status: "Rejected",
  },
]);

const handleJoinProject = (e) => {
  e.preventDefault();

  if (!invitationCode.trim()) {
    setJoinMessage("Please enter an invitation code.");
    return;
  }

  setJoinMessage(
    "Demo only: Your join request would be submitted to the project owner."
  );

  setInvitationCode("");
};

  const user = JSON.parse(sessionStorage.getItem("user") || "{}");

  const menuItems = [
    "Dashboard",
    "Project Rooms",
    "Milestones & Payments",
    "Deliverables",
    "Invoices",
    "Disputes",
    "Transaction History",
    "Messages",
    "Notifications",
    "Profile",
    "Settings",
  ];

  const projects = [
    {
      name: "E-Commerce Website",
      client: "Client A",
      progress: 50,
      amount: "₹80,000",
      status: "In Progress",
    },
    {
      name: "Brand Identity Design",
      client: "Client B",
      progress: 75,
      amount: "₹40,000",
      status: "Awaiting Approval",
    },
    {
      name: "Mobile App UI Design",
      client: "Client C",
      progress: 100,
      amount: "₹50,000",
      status: "Completed",
    },
  ];

  const activities = [
    {
      title: "Milestone submitted for approval",
      time: "Recently",
    },
    {
      title: "Payment released successfully",
      time: "Yesterday",
    },
    {
      title: "New project room assigned",
      time: "2 days ago",
    },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  const handleMenuClick = (item) => {
    setActiveMenu(item);

    if (item === "Profile") {
      navigate("/edit-profile");
    } else if (item === "Logout") {
      handleLogout();
    }
  };

  return (
    <div className="freelancer-dashboard">
      {activeMenu === "Project Rooms" ? (
  <div className="freelancer-project-rooms">

    <div className="freelancer-welcome">
      <h1>Project Rooms</h1>
      <p>Join projects using an invitation code and track your requests.</p>
    </div>

    <section className="freelancer-panel">
      <div className="freelancer-panel-heading">
        <div>
          <h2>Join a Project Room</h2>
          <p>Enter the invitation code shared by your client.</p>
        </div>
      </div>

      <form onSubmit={handleJoinProject} className="join-project-form">
        <input
          type="text"
          placeholder="Enter invitation code"
          value={invitationCode}
          onChange={(e) => setInvitationCode(e.target.value)}
        />

        <button type="submit">Join Project Room</button>
      </form>

      {joinMessage && (
        <p className="join-project-message">{joinMessage}</p>
      )}
    </section>

    <section className="freelancer-panel">
      <div className="freelancer-panel-heading">
        <div>
          <h2>My Project Rooms</h2>
          <p>View your project membership and join request status.</p>
        </div>
      </div>

      <div className="freelancer-room-list">
        {myProjectRooms.map((room) => (
          <div className="freelancer-room-card" key={room.id}>
            <div>
              <h3>{room.name}</h3>
              <p>Client: {room.client}</p>
            </div>

            <span
              className={`freelancer-room-status ${room.status.toLowerCase()}`}
            >
              {room.status}
            </span>
          </div>
        ))}
      </div>
    </section>

  </div>
) : (
  <>

      {/* SIDEBAR */}
      <aside className="freelancer-sidebar">
        <div className="freelancer-brand">
          <h2>FreelanceTrust</h2>
          <p>Secure Work • Escrow Payment</p>
        </div>

        <div className="freelancer-user">
          <div className="freelancer-avatar">
            {(user.fullName || "F").charAt(0).toUpperCase()}
          </div>

          <div>
            <h4>{user.fullName || "Freelancer"}</h4>
            <p>{user.email || "freelancer@email.com"}</p>
          </div>
        </div>

        <nav className="freelancer-nav">
          {menuItems.map((item) => (
            <button
              key={item}
              className={activeMenu === item ? "active" : ""}
              onClick={() => handleMenuClick(item)}
            >
              {item === "Dashboard" && "▦"}
              {item === "Project Rooms" && "▣"}
              {item === "Milestones & Payments" && "₹"}
              {item === "Deliverables" && "▤"}
              {item === "Invoices" && "▧"}
              {item === "Disputes" && "⚖"}
              {item === "Transaction History" && "↔"}
              {item === "Messages" && "✉"}
              {item === "Notifications" && "♧"}
              {item === "Profile" && "♙"}
              {item === "Settings" && "⚙"}
              {" "}{item}
            </button>
          ))}
        </nav>

       <div className="freelancer-logout">
  <button type="button" onClick={handleLogout}>
    ↪ Logout
  </button>
</div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="freelancer-main">

        {/* TOPBAR */}
        <header className="freelancer-topbar">
          <div className="freelancer-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search project rooms, clients, milestones..."
            />
          </div>

          <div className="freelancer-top-actions">
            <button aria-label="Messages">✉</button>
            <button aria-label="Notifications">♧</button>
            <div className="freelancer-small-avatar">
              {(user.fullName || "F").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="freelancer-content">

          <div className="freelancer-welcome">
            <h1>
              Welcome Back, {user.fullName || "Freelancer"}! 👋
            </h1>
            <p>
              Manage your projects, submit milestones and track your
              earnings securely.
            </p>
          </div>

          {/* STAT CARDS */}
          <div className="freelancer-stats">

            <div className="freelancer-stat-card">
              <div className="stat-icon orange">▣</div>
              <div>
                <h2>4</h2>
                <p>Active Project Rooms</p>
              </div>
            </div>

            <div className="freelancer-stat-card">
              <div className="stat-icon blue">₹</div>
              <div>
                <h2>₹2,40,000</h2>
                <p>Total Earnings</p>
              </div>
            </div>

            <div className="freelancer-stat-card">
              <div className="stat-icon purple">◷</div>
              <div>
                <h2>3</h2>
                <p>Pending Approvals</p>
              </div>
            </div>

            <div className="freelancer-stat-card">
              <div className="stat-icon green">✓</div>
              <div>
                <h2>₹1,15,000</h2>
                <p>Released Payments</p>
              </div>
            </div>

          </div>

          {/* ACTIVE PROJECTS */}
          <section className="freelancer-panel">
            <div className="freelancer-panel-heading">
              <div>
                <h2>My Active Project Rooms</h2>
                <p>Track your ongoing freelance projects.</p>
              </div>

              <button className="freelancer-view-btn">
                View All →
              </button>
            </div>

            <div className="freelancer-table-wrapper">
              <table className="freelancer-table">
                <thead>
                  <tr>
                    <th>Project Name</th>
                    <th>Client</th>
                    <th>Progress</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {projects.map((project, index) => (
                    <tr key={index}>
                      <td className="project-name">
                        {project.name}
                      </td>
                      <td>{project.client}</td>
                      <td>
                        <div className="freelancer-progress">
                          <div>
                            <span
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                          <small>{project.progress}%</small>
                        </div>
                      </td>
                      <td>{project.amount}</td>
                      <td>
                        <span
                          className={`freelancer-status ${
                            project.status === "Completed"
                              ? "completed"
                              : project.status === "Awaiting Approval"
                              ? "pending"
                              : "progress"
                          }`}
                        >
                          {project.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* QUICK ACTIONS */}
          <section className="freelancer-panel">
            <div className="freelancer-panel-heading">
              <div>
                <h2>Quick Actions</h2>
                <p>Manage your freelance activities.</p>
              </div>
            </div>

            <div className="freelancer-quick-actions">
              <button onClick={() => setActiveMenu("Deliverables")}>
                <span>↑</span>
                Submit Deliverable
              </button>

              <button onClick={() => setActiveMenu("Milestones & Payments")}>
                <span>▤</span>
                View Milestones
              </button>

              <button onClick={() => setActiveMenu("Invoices")}>
                <span>₹</span>
                View Invoices
              </button>

              <button onClick={() => setActiveMenu("Disputes")}>
                <span>⚖</span>
                Raise Dispute
              </button>
            </div>
          </section>

          {/* RECENT ACTIVITY */}
          <section className="freelancer-panel">
            <div className="freelancer-panel-heading">
              <div>
                <h2>Recent Activity</h2>
                <p>Your latest project updates.</p>
              </div>
            </div>

            <div className="freelancer-activity-list">
              {activities.map((activity, index) => (
                <div className="freelancer-activity" key={index}>
                  <div className="activity-dot" />
                  <div>
                    <h4>{activity.title}</h4>
                    <p>{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>

      </>
    )}
    </div>
  );
}

export default FreelancerDashboard;
