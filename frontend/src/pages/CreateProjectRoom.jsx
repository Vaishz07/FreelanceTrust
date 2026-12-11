
import { useState } from "react";
import API_URL from "../api";
import "./CreateProjectRoom.css";

function CreateProjectRoom({ onCancel, onCreated }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    maxFreelancers: "1",
    budget: "",
    deadline: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCopyCode = async () => {
  try {
    await navigator.clipboard.writeText(invitationCode);
    setCopied(true);
  } catch (error) {
    setMessage("Unable to copy the invitation code. Please copy it manually.");
    setMessageType("error");
  }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    if (!form.title.trim() || !form.description.trim()) {
      setMessage("Please enter the project name and description.");
      setMessageType("error");
      return;
    }

    if (Number(form.budget) <= 0 || !form.budget) {
      setMessage("Please enter a valid project budget.");
      setMessageType("error");
      return;
    }

    if (
      Number(form.maxFreelancers) < 1 ||
      Number(form.maxFreelancers) > 10
    ) {
      setMessage("Maximum freelancer capacity must be between 1 and 10.");
      setMessageType("error");
      return;
    }

    if (!form.deadline) {
      setMessage("Please select a project deadline.");
      setMessageType("error");
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      setMessage("Your session has expired. Please log in again.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          maxFreelancers: Number(form.maxFreelancers),
          budget: Number(form.budget),
          currency: "INR",
          deadline: form.deadline,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to create Project Room.");
      }

      const generatedCode = data.project?.invitationCode;

if (!generatedCode) {
  throw new Error(
    "Project Room was created, but the invitation code was missing from the response."
  );
}

setInvitationCode(generatedCode);
setCopied(false);
setMessage(data.message || "Project Room created successfully!");
setMessageType("success");
onCreated?.();

    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-room-page">
      <div className="create-room-heading">
        <div>
          <span className="create-room-breadcrumb">
            Dashboard / Project Rooms / Create
          </span>
          <h1>Create Project Room</h1>
          <p>
            Set up your project and invite freelancers to collaborate securely.
          </p>
        </div>
      </div>

      <div className="create-room-layout">
        <section className="create-room-card">
          <div className="create-room-card-heading">
            <div className="create-room-heading-icon">＋</div>
            <div>
              <h2>Project Information</h2>
              <p>Enter the details of your new project.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="create-room-field">
              <label htmlFor="project-title">Project Name</label>
              <input
                id="project-title"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. E-Commerce Website Development"
                required
              />
            </div>

            <div className="create-room-field">
              <label htmlFor="project-description">Project Description</label>
              <textarea
                id="project-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the project requirements and expected work..."
                rows="5"
                required
              />
            </div>

            <div className="create-room-form-grid">
              <div className="create-room-field">
                <label htmlFor="max-freelancers">
                  Maximum Freelancers
                </label>
                <select
                  id="max-freelancers"
                  name="maxFreelancers"
                  value={form.maxFreelancers}
                  onChange={handleChange}
                >
                  {Array.from({ length: 10 }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {index + 1} {index === 0 ? "Freelancer" : "Freelancers"}
                    </option>
                  ))}
                </select>
                <small>You can add up to 10 freelancers.</small>
              </div>

              <div className="create-room-field">
                <label htmlFor="project-budget">Total Project Budget</label>
                <div className="create-room-budget-input">
                  <span>₹</span>
                  <input
                    id="project-budget"
                    type="number"
                    name="budget"
                    min="1"
                    step="0.01"
                    value={form.budget}
                    onChange={handleChange}
                    placeholder="Enter total budget"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="create-room-field">
              <label htmlFor="project-deadline">Project Deadline</label>
              <input
                id="project-deadline"
                type="date"
                name="deadline"
                min={new Date().toLocaleDateString("en-CA")}
                value={form.deadline}
                onChange={handleChange}
                required
              />
            </div>

            <div className="create-room-currency">
              <span>Payment Currency</span>
              <strong>INR – Indian Rupee (₹)</strong>
            </div>

            {message && (
  <div className={`create-room-message ${messageType}`}>
    {message}
  </div>
)}

{invitationCode && (
  <div className="invitation-code-card">
    <div>
      <span className="invitation-code-label">
        YOUR PROJECT INVITATION CODE
      </span>

      <h2>{invitationCode}</h2>

      <p>Share this code with freelancers so they can request to join.</p>
    </div>

    <button type="button" onClick={handleCopyCode}>
      {copied ? "✓ Copied!" : "Copy Code"}
    </button>
  </div>
)}

            <div className="create-room-actions">
              <button
                type="button"
                className="create-room-cancel"
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="create-room-submit"
                disabled={loading}
              >
                {loading ? "Creating Project..." : "＋ Create Project Room"}
              </button>
            </div>
          </form>
        </section>

        <aside className="create-room-info">
          <div className="create-room-info-icon">🛡</div>
          <h2>Secure Project Collaboration</h2>
          <p>
            FreelanceTrust helps clients and freelancers collaborate through
            dedicated Project Rooms.
          </p>

          <div className="create-room-info-item">
            <span>01</span>
            <div>
              <h3>Create your Project Room</h3>
              <p>Enter your project details and total budget.</p>
            </div>
          </div>

          <div className="create-room-info-item">
            <span>02</span>
            <div>
              <h3>Share your invitation code</h3>
              <p>The backend automatically generates a unique code.</p>
            </div>
          </div>

          <div className="create-room-info-item">
            <span>03</span>
            <div>
              <h3>Approve freelancers</h3>
              <p>Review incoming join requests before granting access.</p>
            </div>
          </div>

          <div className="create-room-info-note">
            <strong>Important</strong>
            <p>
              Your budget represents the total project budget. Individual
              freelancer compensation and milestone payments will be configured
              in a later stage.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CreateProjectRoom;
