import { useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [form, setForm] = useState({ skills: "", experience: "", bio: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const skillsArray = form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      await API.post("/candidates", {
        name: user.name,
        email: user.email,
        skills: skillsArray,
        experience: Number(form.experience),
        bio: form.bio,
      });

      setMsg("✅ Profile submitted successfully! Recruiters can now find you.");
      setSubmitted(true);
    } catch (err) {
      setMsg("❌ Error: " + (err.response?.data?.message || "Failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-hero">
        <h1>Hello, {user.name} 👋</h1>
        <p>Complete your profile to get discovered by top recruiters</p>
      </div>

      <div className="dashboard-content">
        <div className="card">
          <h2 className="card-title">📝 Your Profile</h2>
          {msg && (
            <div className={`alert ${msg.startsWith("✅") ? "alert-success" : "alert-error"}`}>
              {msg}
            </div>
          )}

          {!submitted ? (
            <form onSubmit={handleSubmit} className="grid-form">
              <div className="form-group form-group--full">
                <label>Your Skills (comma separated) *</label>
                <input
                  placeholder="React, Node.js, Python..."
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Years of Experience *</label>
                <input
                  type="number"
                  min="0"
                  placeholder="2"
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  required
                />
              </div>
              <div className="form-group form-group--full">
                <label>Bio / Projects</label>
                <textarea
                  rows={4}
                  placeholder="Tell recruiters about yourself, your projects, achievements..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>
              <div className="form-group form-group--full">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Profile"}
                </button>
              </div>
            </form>
          ) : (
            <div className="success-state">
              <div className="success-icon">🎉</div>
              <h3>Profile Submitted!</h3>
              <p>Your profile is now visible to recruiters using TalentAI.</p>
              <div className="profile-summary">
                <p>
                  <strong>Name:</strong> {user.name}
                </p>
                <p>
                  <strong>Email:</strong> {user.email}
                </p>
                <p>
                  <strong>Skills:</strong> {form.skills}
                </p>
                <p>
                  <strong>Experience:</strong> {form.experience} years
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
