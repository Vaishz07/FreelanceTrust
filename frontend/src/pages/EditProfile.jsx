import API_URL from "../api";
import { useState } from "react";
import "./EditProfile.css";

function EditProfile({ fullName, email, onSave, onCancel }) {
  const [name, setName] = useState(fullName || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

 

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setMessage("Please enter your full name.");
      setMessageType("error");
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      setMessage("Authentication token not found. Please log in again.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`${API_URL}/api/auth/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: name.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      const updatedUser =
        data.user || data.data?.user || data.data || data;

      onSave({
        fullName: updatedUser.fullName || name.trim(),
        email: updatedUser.email || email,
      });

      setMessage("Profile updated successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <section className="edit-profile-page">
      <div className="profile-heading">
        <div>
          <h2>Edit Profile</h2>
          <p>Update your profile information.</p>
        </div>

        <div className="profile-breadcrumb">
          Dashboard <span>›</span> Profile <span>›</span> Edit Profile
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-preview">
          <div className="large-profile-avatar">
            {initials || "C"}
          </div>

          <h3>{name || "Client Name"}</h3>
          <p>Client Account</p>
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fullName">
              Full Name <span>*</span>
            </label>

            <input
              id="fullName"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email (Read Only)</label>

            <input
              id="email"
              type="email"
              value={email || ""}
              readOnly
              disabled
            />

            <small className="email-info">
              🔒 Your email cannot be changed after registration.
            </small>
          </div>

          {message && (
            <div className={`profile-message ${messageType}`}>
              {message}
            </div>
          )}

          <div className="profile-buttons">
            <button
              type="submit"
              className="save-profile-btn"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="cancel-profile-btn"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default EditProfile;