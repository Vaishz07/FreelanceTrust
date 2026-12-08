
import '../App.css'

function Home() {
  return (
    <div className="website">

      {/* NAVBAR */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white py-3 sticky-top">
        <div className="container">

          <a className="navbar-brand brand-logo" href="#home">
            <i className="bi bi-briefcase-fill"></i>
            Freelance<span>Trust</span>
          </a>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavbar"
            aria-controls="mainNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="mainNavbar">
            <ul className="navbar-nav mx-auto gap-lg-4">
              <li className="nav-item">
                <a className="nav-link active" href="#home">Home</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#features">Features</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#how-it-works">How It Works</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#about">About</a>
              </li>
            </ul>

            <div className="d-flex gap-2">
              <a href="/login" className="btn login-btn">Login</a>
              <a href="/register" className="btn register-btn">
                <i className="bi bi-person-plus me-1"></i> Register
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <div className="container">
          <div className="row align-items-center g-5">

            <div className="col-lg-6 hero-content">

              <div className="hero-badge">
                <i className="bi bi-shield-check"></i>
                Secure Freelance Collaboration
              </div>

              <h1>
                Freelance Projects,
                Payments and Deliverables
                <span>All in One Place</span>
              </h1>

              <p>
                A secure, milestone-based platform that connects
                clients and freelancers, manages projects, handles
                payments and ensures hassle-free collaboration.
              </p>

              <div className="hero-buttons">
                <a href="/register" className="btn primary-btn">
                  Get Started <i className="bi bi-arrow-right"></i>
                </a>

                <a href="#how-it-works" className="btn secondary-btn">
                  <i className="bi bi-play-circle"></i> How It Works
                </a>
              </div>

              <div className="hero-highlights">
                <span>
                  <i className="bi bi-check-circle-fill"></i>
                  Secure Payments
                </span>
                <span>
                  <i className="bi bi-check-circle-fill"></i>
                  Project Collaboration
                </span>
                <span>
                  <i className="bi bi-check-circle-fill"></i>
                  File Protection
                </span>
              </div>
            </div>

            {/* DASHBOARD VISUAL */}
            <div className="col-lg-6">
              <div className="hero-dashboard-wrap">
                <div className="hero-orange-circle"></div>

                <div className="dashboard-preview">

                  <div className="dashboard-sidebar">
                    <h5>
                      <i className="bi bi-briefcase-fill"></i> FT
                    </h5>

                    <div className="sidebar-item active">
                      <i className="bi bi-grid"></i> Dashboard
                    </div>
                    <div className="sidebar-item">
                      <i className="bi bi-folder"></i> Projects
                    </div>
                    <div className="sidebar-item">
                      <i className="bi bi-layers"></i> Milestones
                    </div>
                    <div className="sidebar-item">
                      <i className="bi bi-receipt"></i> Invoices
                    </div>
                    <div className="sidebar-item">
                      <i className="bi bi-file-earmark-lock"></i> Files
                    </div>
                    <div className="sidebar-item">
                      <i className="bi bi-scale"></i> Disputes
                    </div>
                  </div>

                  <div className="dashboard-main">

                    <div className="dashboard-top">
                      <h5>Welcome Back, Alex! 👋</h5>
                      <i className="bi bi-bell"></i>
                    </div>

                    <p className="dashboard-subtitle">
                      Here's your project overview
                    </p>

                    <div className="row g-2">
                      <div className="col-4">
                        <div className="stat-card">
                          <i className="bi bi-folder-fill"></i>
                          <h4>05</h4>
                          <small>Projects</small>
                        </div>
                      </div>

                      <div className="col-4">
                        <div className="stat-card">
                          <i className="bi bi-wallet-fill"></i>
                          <h4>03</h4>
                          <small>Payments</small>
                        </div>
                      </div>

                      <div className="col-4">
                        <div className="stat-card">
                          <i className="bi bi-clock-fill"></i>
                          <h4>02</h4>
                          <small>Reviews</small>
                        </div>
                      </div>
                    </div>

                    <div className="project-progress">
                      <h6>Project Progress</h6>

                      <div className="d-flex justify-content-between">
                        <span>Website Redesign</span>
                        <strong>75%</strong>
                      </div>

                      <div className="progress mt-2">
                        <div
                          className="progress-bar"
                          style={{ width: '75%' }}
                        ></div>
                      </div>

                      <small>3 of 4 milestones completed</small>
                    </div>

                    <div className="payment-status">
                      <i className="bi bi-shield-check"></i>
                      Payments tracked securely
                    </div>

                  </div>
                </div>

                <div className="dashboard-floating-badge">
                  <i className="bi bi-shield-fill-check"></i>
                  Secure Collaboration
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">
        <div className="container">

          <div className="section-heading">
            <h2>Everything You Need in One Platform</h2>
            <p>
              Simplifying freelance projects from start to finish.
            </p>
          </div>

          <div className="row g-4">

            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <i className="bi bi-layers feature-icon"></i>
                <h5>Milestone Payments</h5>
                <p>
                  Release funds step by step as work gets completed
                  and approved.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <i className="bi bi-shield-lock feature-icon"></i>
                <h5>Secure File Vault</h5>
                <p>
                  Share and preview deliverables with watermark
                  protection.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <i className="bi bi-file-earmark-text feature-icon"></i>
                <h5>Digital Agreements</h5>
                <p>
                  Create and manage project agreements with clear
                  terms and deadlines.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <i className="bi bi-scale feature-icon"></i>
                <h5>Dispute Resolution</h5>
                <p>
                  Raise and resolve conflicts through a structured
                  review process.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section" id="how-it-works">
        <div className="container">

          <div className="section-heading">
            <h2>
              How <span>FreelanceTrust</span> Works
            </h2>
            <p>
              A simple process for both clients and freelancers.
            </p>
          </div>

          <div className="row g-4 text-center">

            <div className="col-6 col-lg-3">
              <div className="step-card">
                <div className="step-icon">
                  <i className="bi bi-person-plus"></i>
                </div>
                <span className="step-number">01</span>
                <h5>Create Project</h5>
                <p>
                  Clients create projects and invite freelancers
                  to collaborate.
                </p>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="step-card">
                <div className="step-icon">
                  <i className="bi bi-handshake"></i>
                </div>
                <span className="step-number">02</span>
                <h5>Agree & Plan</h5>
                <p>
                  Finalise terms, milestones and payment schedules.
                </p>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="step-card">
                <div className="step-icon">
                  <i className="bi bi-code-slash"></i>
                </div>
                <span className="step-number">03</span>
                <h5>Work & Submit</h5>
                <p>
                  Freelancers deliver work through the secure vault.
                </p>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="step-card">
                <div className="step-icon">
                  <i className="bi bi-check-circle"></i>
                </div>
                <span className="step-number">04</span>
                <h5>Review & Get Paid</h5>
                <p>
                  Clients review, approve and initiate payments.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ABOUT / CALL TO ACTION */}
      <section className="about-section" id="about">
        <div className="container">

          <div className="about-box">
            <div>
              <span className="about-label">BUILT FOR BETTER COLLABORATION</span>
              <h2>Better Collaboration. Clearer Payments.</h2>
              <p>
                Bringing clients and freelancers together with
                transparent project management and secure
                deliverable handling.
              </p>
            </div>

            <a href="/register" className="btn primary-btn">
              Join FreelanceTrust
              <i className="bi bi-arrow-right"></i>
            </a>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">

          <div className="row g-4">

            <div className="col-lg-5">
              <h4 className="footer-brand">
                <i className="bi bi-briefcase-fill"></i>
                Freelance<span>Trust</span>
              </h4>

              <p>
                A secure freelance project and payment management
                platform that makes collaboration easier for everyone.
              </p>
            </div>

            <div className="col-6 col-lg-3">
              <h6>Quick Links</h6>
              <a href="#home">Home</a>
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#about">About</a>
            </div>

            <div className="col-6 col-lg-4">
              <h6>Account & Support</h6>
              <a href="/login">Login</a>
              <a href="/register">Create Account</a>
              <a href="mailto:support@freelancetrust.example">
                Contact Support
              </a>
            </div>

          </div>

          <hr />

          <div className="footer-bottom">
            © 2026 FreelanceTrust. All rights reserved.
          </div>

        </div>
      </footer>

    </div>
  )
}

export default Home
