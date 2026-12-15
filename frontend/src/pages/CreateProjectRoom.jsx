
import { useState } from "react";
import "./CreateProjectRoom.css";
import API_URL from "../api";

function CreateProjectRoom({ onCancel, onCreated }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    maxFreelancers: "1",
    budget: "",
    deadline: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [invitationCode, setInvitationCode] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setInvitationCode("");

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.budget ||
      !formData.deadline
    ) {
      setError("Please fill in all the fields.");
      return;
    }

    if (Number(formData.budget) <= 0) {
      setError("Please enter a valid project budget.");
      return;
    }

    try {
      setLoading(true);

      const token = sessionStorage.getItem("token");

      if (!token) {
        throw new Error("Session expired. Please log in again.");
      }

      const response = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          description: formData.description.trim(),
          maxFreelancers: Number(formData.maxFreelancers),
          budget: Number(formData.budget),
          currency: "INR",
          deadline: formData.deadline,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create Project Room.");
      }

      const project = data.project;

      if (!project) {
        throw new Error("Project was created, but its details were not returned.");
      }

      setInvitationCode(project.invitationCode || "");
      setSuccess(data.message || "Project Room created successfully!");

      if (onCreated) {
        onCreated(project);
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(invitationCode);
      setSuccess("Invitation code copied successfully!");
    } catch {
      setError("Unable to copy the code. Please copy it manually.");
    }
  };

  return (
    <div className="create-project-page">
      <div className="create-project-heading">
        <h2>Create Project Room</h2>
        <p>
          Create a secure workspace and invite freelancers to collaborate.
        </p>
      </div>

      <div className="create-project-card">
        <form onSubmit={handleSubmit}>
          <div className="create-project-field">
            <label>Project Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter project title"
              required
            />
          </div>

          <div className="create-project-field">
            <label>Project Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your project requirements..."
              rows="4"
              required
            />
          </div>

          <div className="create-project-row">
            <div className="create-project-field">
              <label>Maximum Freelancers</label>
              <select
                name="maxFreelancers"
                value={formData.maxFreelancers}
                onChange={handleChange}
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? "Freelancer" : "Freelancers"}
                  </option>
                ))}
              </select>
            </div>

            <div className="create-project-field">
              <label>Total Project Budget (₹)</label>
              <input
                type="number"
                name="budget"
                min="1"
                step="0.01"
                value={formData.budget}
                onChange={handleChange}
                placeholder="Enter total budget"
                required
              />
            </div>
          </div>

          <div className="create-project-field">
            <label>Project Deadline</label>
            <input
              type="date"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              min={new Date().toISOString().split("T")[0]}
              required
            />
          </div>

          <div className="create-project-currency">
            <span>Payment Currency</span>
            <strong>INR – Indian Rupee (₹)</strong>
          </div>

          {error && (
            <div className="create-project-error">{error}</div>
          )}

          {success && (
            <div className="create-project-success">{success}</div>
          )}

          {invitationCode && (
            <div className="invitation-code-card">
              <div>
                <label>YOUR PROJECT INVITATION CODE</label>
                <h2>{invitationCode}</h2>
                <p>
                  Share this code with freelancers so they can request to join.
                </p>
              </div>

              <button type="button" onClick={copyCode}>
                Copy Code
              </button>
            </div>
          )}

          <div className="create-project-actions">
            {onCancel && (
              <button
                type="button"
                className="create-project-cancel"
                onClick={onCancel}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="create-project-submit"
              disabled={loading}
            >
              {loading ? "Creating..." : "+ Create Project Room"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateProjectRoom;
