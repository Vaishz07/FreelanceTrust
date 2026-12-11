import { useState } from "react";
import "./ChangePassword.css";
import API_URL from "../api";

function ChangePassword({ onCancel }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  
const handleSubmit = async (e) => {
  e.preventDefault();

  setMessage("");
  setMessageType("");

  // Frontend validation
  if (!currentPassword || !newPassword || !confirmPassword) {
    setMessage("Please fill in all password fields.");
    setMessageType("error");
    return;
  }

  if (newPassword.length < 8) {
    setMessage("New password must contain at least 8 characters.");
    setMessageType("error");
    return;
  }

  if (newPassword !== confirmPassword) {
    setMessage("New passwords do not match.");
    setMessageType("error");
    return;
  }
setLoading(true);
  try {
    const token = sessionStorage.getItem("token");

    if (!token) {
      setMessage("Your session has expired. Please log in again.");
      setMessageType("error");
      return;
    }

    const response = await fetch(
      `${API_URL}/auth/change-password`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmNewPassword: confirmPassword,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to change password.");
    }

    setMessage(data.message || "Password changed successfully!");
    setMessageType("success");

    // Clear fields after successful password change
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

  } catch (error) {
    setMessage(error.message || "Something went wrong.");
    setMessageType("error");
  }
  finally {
  setLoading(false);
}
};


  return (
    <div className="change-password-page">
      <div className="change-password-heading">
        <h2>Change Password</h2>
        <p>Update your password to keep your account secure.</p>
      </div>

      <div className="change-password-card">
        <div className="password-icon">🔒</div>

        <h3>Account Security</h3>
        <p className="password-description">
          Create a strong password that you don't use elsewhere.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="password-field">
            <label>Current Password</label>
            <div className="password-input-wrapper">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
              >
                {showCurrent ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="password-field">
            <label>New Password</label>
            <div className="password-input-wrapper">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
              >
                {showNew ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="password-field">
            <label>Confirm New Password</label>
            <div className="password-input-wrapper">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {message && (
            <div className={`password-message ${messageType}`}>
              {message}
            </div>
          )}

          <button
  type="submit"
  className="update-password-btn"
  disabled={loading}
>
  {loading ? "Updating..." : "Update Password"}
</button>

          {onCancel && (
            <button
              type="button"
              className="cancel-password-btn"
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default ChangePassword;