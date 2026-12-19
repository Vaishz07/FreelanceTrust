import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_URL from "../api";
import "./FreelancerDashboard.css";

function FreelancerDashboard() {
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState("Dashboard");

  // Project Room states
  const [invitationCode, setInvitationCode] = useState("");
  const [joinMessage, setJoinMessage] = useState("");
  const [joinMessageType, setJoinMessageType] = useState("");
  const [joinLoading, setJoinLoading] = useState(false);

  const [myProjectRooms, setMyProjectRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState("");

  // Logged-in user
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");

  // Sidebar menu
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

  // Existing dashboard sample data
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

  // GET: Fetch freelancer's Project Rooms
  const fetchMyProjectRooms = async () => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      setRoomsError("Your session has expired. Please log in again.");
      setMyProjectRooms([]);
      return;
    }

    try {
      setRoomsLoading(true);
      setRoomsError("");

      const response = await fetch(
        `${API_URL}/projects/my-projects`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load your Project Rooms."
        );
      }

      const rooms = Array.isArray(data)
        ? data
        : data.projects || [];

      // Only show rooms where the freelancer is an applicant or member.
      // Do not show rooms owned by the client.
      const freelancerRooms = rooms.filter(
        (room) => room.relationship !== "client"
      );

      setMyProjectRooms(freelancerRooms);
    } catch (error) {
      setRoomsError(
        error.message || "Unable to load Project Rooms."
      );
    } finally {
      setRoomsLoading(false);
    }
  };

  // Fetch rooms whenever the Project Rooms section is opened
  useEffect(() => {
    if (activeMenu === "Project Rooms") {
      const timeoutId = setTimeout(() => {
        fetchMyProjectRooms();
      }, 0);

      return () => clearTimeout(timeoutId);
    }
  }, [activeMenu]);

  // POST: Join a Project Room
  const handleJoinProject = async (e) => {
    e.preventDefault();

    const token = sessionStorage.getItem("token");

    if (!token) {
      setJoinMessage("Please log in again to continue.");
      setJoinMessageType("error");
      return;
    }

    if (!invitationCode.trim()) {
      setJoinMessage("Please enter an invitation code.");
      setJoinMessageType("error");
      return;
    }

    try {
      setJoinLoading(true);
      setJoinMessage("");
      setJoinMessageType("");

      const response = await fetch(
        `${API_URL}/projects/join`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            invitationCode: invitationCode.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to join Project Room."
        );
      }

      setJoinMessage(
        data.message || "Join request submitted successfully."
      );
      setJoinMessageType("success");
      setInvitationCode("");

      // Refresh the actual project list
      await fetchMyProjectRooms();
    } catch (error) {
      setJoinMessage(
        error.message || "Something went wrong."
      );
      setJoinMessageType("error");
    } finally {
      setJoinLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  // Sidebar navigation
  const handleMenuClick = (item) => {
    if (item === "Profile") {
      navigate("/edit-profile");
      return;
    }

    if (item === "Logout") {
      handleLogout();
      return;
    }

    setActiveMenu(item);
  };

  // Format relationship into a readable status
  const getRoomStatus = (relationship) => {
    switch (relationship) {
      case "member":
        return "Approved";

      case "pending":
        return "Pending";

      case "rejected":
        return "Rejected";

      default:
        return "Unknown";
    }
  };

  return (
    <div className="freelancer-dashboard">

      {/* SIDEBAR */}
      <aside className="freelancer-sidebar">

        <div className="freelancer-brand">
          <h2>FreelanceTrust</h2>
          <p>Secure Work • Escrow Payment</p>
        </div>

        <div className="freelancer-user">
          <div className="freelancer-avatar">
            {(user.fullName || "F")
              .charAt(0)
              .toUpperCase()}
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
              type="button"
              className={
                activeMenu === item ? "active" : ""
              }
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
          <button
            type="button"
            onClick={handleLogout}
          >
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
              {(user.fullName || "F")
                .charAt(0)
                .toUpperCase()}
            </div>
          </div>

        </header>

        {/* PAGE CONTENT */}
        <div className="freelancer-content">

          {/* =================================
              PROJECT ROOMS PAGE
          ================================== */}

          {activeMenu === "Project Rooms" ? (

            <div className="freelancer-project-rooms">

              <div className="freelancer-welcome">
                <h1>Project Rooms</h1>
                <p>
                  Join projects and manage your membership requests.
                </p>
              </div>

              {/* JOIN PROJECT ROOM */}
              <section className="freelancer-panel join-room-panel">

                <div className="freelancer-panel-heading">
                  <div>
                    <h2>Join a Project Room</h2>
                    <p>
                      Enter the invitation code shared by your client.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleJoinProject}
                  className="join-project-form"
                >
                  <input
                    type="text"
                    placeholder="Enter invitation code"
                    value={invitationCode}
                    onChange={(e) => {
                      setInvitationCode(e.target.value);
                      setJoinMessage("");
                      setJoinMessageType("");
                    }}
                    disabled={joinLoading}
                  />

                  <button
                    type="submit"
                    disabled={joinLoading}
                  >
                    {joinLoading
                      ? "Submitting..."
                      : "＋ Join Project Room"}
                  </button>
                </form>

                {joinMessage && (
                  <p
                    className={`join-project-message ${joinMessageType}`}
                    role="status"
                  >
                    {joinMessage}
                  </p>
                )}

              </section>

              {/* MY PROJECT ROOMS */}
              <section className="freelancer-panel">

                <div className="freelancer-panel-heading">
                  <div>
                    <h2>My Project Rooms</h2>
                    <p>
                      View your project membership and join request status.
                    </p>
                  </div>

                  <div className="room-heading-actions">
                    <span className="room-total-count">
                      {myProjectRooms.length} Rooms
                    </span>
                    <button
                      type="button"
                      className="freelancer-view-btn"
                      onClick={fetchMyProjectRooms}
                      disabled={roomsLoading}
                    >
                      {roomsLoading ? "Loading..." : "Refresh ↻"}
                    </button>
                  </div>
                </div>

                {/* Loading */}
                {roomsLoading ? (

                  <div className="freelancer-room-empty">
                    <p>Loading your Project Rooms...</p>
                  </div>

                ) : roomsError ? (

                  /* Error */
                  <div className="freelancer-room-empty room-error">
                    <h3>Unable to load Project Rooms</h3>
                    <p>{roomsError}</p>
                    <button
                      type="button"
                      className="room-retry-button"
                      onClick={fetchMyProjectRooms}
                    >
                      Try Again
                    </button>
                  </div>

                ) : myProjectRooms.length === 0 ? (

                  /* Empty state */
                  <div className="freelancer-room-empty">
                    <h3>No Project Rooms Yet</h3>
                    <p>
                      Enter an invitation code above to request
                      access to a Project Room.
                    </p>
                  </div>

                ) : (

                  /* Actual backend project data */
                  <div className="freelancer-room-list">

                    {myProjectRooms.map((room) => {
                      const status = getRoomStatus(room.relationship);
                      const roomTitle = room.title || room.name || "Project Room";

                      return (
                        <div
                          className="freelancer-room-card"
                          key={room._id || room.id}
                        >
                          <div className="room-card-icon">
                            {roomTitle.charAt(0).toUpperCase()}
                          </div>

                          <div className="room-card-details">
                            <h3>{roomTitle}</h3>
                            <p>
                              {room.description ||
                                "No project description available."}
                            </p>
                          </div>

                          <span
                            className={`freelancer-room-status ${status.toLowerCase()}`}
                          >
                            {status}
                          </span>
                        </div>
                      );
                    })}

                  </div>

                )}

              </section>

            </div>

          ) : (

            /* =================================
               EXISTING DASHBOARD PAGE
            ================================== */

            <>

              <div className="freelancer-welcome">
                <h1>
                  Welcome Back, {user.fullName || "Freelancer"}! 👋
                </h1>

                <p>
                  Manage your projects, submit milestones
                  and track your earnings securely.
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
                    <p>
                      Track your ongoing freelance projects.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="freelancer-view-btn"
                    onClick={() => setActiveMenu("Project Rooms")}
                  >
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
                                  style={{
                                    width: `${project.progress}%`,
                                  }}
                                />
                              </div>

                              <small>
                                {project.progress}%
                              </small>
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
                    <p>
                      Manage your freelance activities.
                    </p>
                  </div>
                </div>

                <div className="freelancer-quick-actions">

                  <button
                    onClick={() => setActiveMenu("Deliverables")}
                  >
                    <span>↑</span>
                    Submit Deliverable
                  </button>

                  <button
                    onClick={() =>
                      setActiveMenu("Milestones & Payments")
                    }
                  >
                    <span>▤</span>
                    View Milestones
                  </button>

                  <button
                    onClick={() => setActiveMenu("Invoices")}
                  >
                    <span>₹</span>
                    View Invoices
                  </button>

                  <button
                    onClick={() => setActiveMenu("Disputes")}
                  >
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
                    <div
                      className="freelancer-activity"
                      key={index}
                    >
                      <div className="activity-dot" />

                      <div>
                        <h4>{activity.title}</h4>
                        <p>{activity.time}</p>
                      </div>
                    </div>
                  ))}

                </div>

              </section>

            </>

          )}

        </div>
      </main>S
    </div>
  );
}

export default FreelancerDashboard;
