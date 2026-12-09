
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './AuthPages.css'
import { useNavigate } from "react-router-dom";
import API_URL from "../api";

function AuthLayout({ children, title, subtitle, variant = 'default' }) {
  return (
    <div className={`auth-page ${variant}`}>
      <Link to="/" className="auth-brand">
        <i className="bi bi-briefcase-fill"></i>
        Freelance<span>Trust</span>
      </Link>

      <div className="auth-card">
        {children}
      </div>

      <p className="auth-copyright">
        © 2026 FreelanceTrust. All rights reserved.
      </p>
    </div>
  )
}


export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = e.currentTarget;

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: form.email.value,
          password: form.password.value
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // Store login session for this browser tab
      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "client") {
        navigate("/client-dashboard");
      } else if (data.user.role === "freelancer") {
        navigate("/freelancer-dashboard");
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h2>Welcome Back 👋</h2>
        <p>Sign in to your FreelanceTrust account</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="auth-input">
          <i className="bi bi-envelope"></i>
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="auth-input">
          <i className="bi bi-lock"></i>
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
          >
            <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
          </button>
        </div>

        {error && <p className="auth-error">{error}</p>}

        <div className="auth-options">
          <label>
            <input type="checkbox" />
            Remember me
          </label>
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
          <i className="bi bi-arrow-right"></i>
        </button>
      </form>

      <div className="auth-bottom">
        Don't have an account? <Link to="/register">Register Now</Link>
      </div>
    </AuthLayout>
  );
}



export function Register() {
  const [role, setRole] = useState("client");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            fullName: form.fullName.value,
            email: form.email.value,
            password: password,
            role: role
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      alert("Account created successfully! Please login.");

      window.location.href = "/login";

    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <AuthLayout variant="register-page">
      <div className="auth-heading">
        <h2>Create Your Account</h2>
        <p>Join FreelanceTrust and start collaborating securely</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="role-selector">
          <button
            type="button"
            className={role === "client" ? "role-option selected" : "role-option"}
            onClick={() => setRole("client")}
          >
            <i className="bi bi-person"></i> I'm a Client
          </button>

          <button
            type="button"
            className={role === "freelancer" ? "role-option selected" : "role-option"}
            onClick={() => setRole("freelancer")}
          >
            <i className="bi bi-briefcase"></i> I'm a Freelancer
          </button>
        </div>

        <div className="auth-input">
          <i className="bi bi-person"></i>
          <input
            name="fullName"
            type="text"
            placeholder="Full Name"
            required
          />
        </div>

        <div className="auth-input">
          <i className="bi bi-envelope"></i>
          <input
            name="email"
            type="email"
            placeholder="Email Address"
            required
          />
        </div>

        <div className="auth-input">
          <i className="bi bi-lock"></i>
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            minLength="8"
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label="Toggle password visibility"
          >
            <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
          </button>
        </div>

        <div className="auth-input">
          <i className="bi bi-lock"></i>
          <input
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Confirm Password"
            minLength="8"
            required
          />
        </div>

        <label className="terms-check">
          <input type="checkbox" required />
          <span>
            I agree to the <Link to="/terms">Terms of Service</Link> and{" "}
            <Link to="/privacy">Privacy Policy</Link>
          </span>
        </label>

        <button className="auth-submit" type="submit">
          Create Account <i className="bi bi-arrow-right"></i>
        </button>
      </form>

      <div className="auth-bottom">
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </AuthLayout>
  );
}


export function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <AuthLayout>
      <div className="auth-illustration">
        <i className="bi bi-envelope-lock"></i>
      </div>

      <div className="auth-heading">
        <h2>Forgot Password?</h2>
        <p>No worries! Enter your email to request a password reset link.</p>
      </div>

      {submitted ? (
        <div className="auth-success">
          <i className="bi bi-check-circle-fill"></i>
          <h5>Request received</h5>
          <p>Password recovery will be enabled when the backend is connected.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="auth-input">
            <i className="bi bi-envelope"></i>
            <input type="email" placeholder="Enter your registered email" required />
          </div>

          <button className="auth-submit" type="submit">
            Send Reset Link <i className="bi bi-arrow-right"></i>
          </button>
        </form>
      )}

      <div className="auth-bottom">
        <Link to="/login">
          <i className="bi bi-arrow-left"></i> Back to Login
        </Link>
      </div>
    </AuthLayout>
  )
}

export function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()

    const form = e.currentTarget

    if (form.newPassword.value !== form.confirmPassword.value) {
      alert('Passwords do not match.')
      return
    }

    alert('Reset password interface ready. Secure reset-token verification will be connected next.')
  }

  return (
    <AuthLayout>
      <div className="auth-illustration">
        <i className="bi bi-shield-lock"></i>
      </div>

      <div className="auth-heading">
        <h2>Reset Your Password</h2>
        <p>Create a new password for your account.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="auth-input">
          <i className="bi bi-lock"></i>
          <input
            name="newPassword"
            type={showPassword ? 'text' : 'password'}
            placeholder="New Password"
            minLength="8"
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label="Toggle password visibility"
          >
            <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
          </button>
        </div>

        <div className="auth-input">
          <i className="bi bi-lock"></i>
          <input
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            placeholder="Confirm New Password"
            minLength="8"
            required
          />
        </div>

        <button className="auth-submit" type="submit">
          Reset Password <i className="bi bi-arrow-right"></i>
        </button>
      </form>

      <div className="auth-bottom">
        <Link to="/login">
          <i className="bi bi-arrow-left"></i> Back to Login
        </Link>
      </div>
    </AuthLayout>
  )
}
