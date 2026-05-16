import { useState } from "react";
import API from "../api/axios";

export default function CandidateForm({ onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    skills: "",
    experience: "",
    bio: "",
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      const skillsArray = form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      await API.post("/candidates", {
        ...form,
        skills: skillsArray,
        experience: Number(form.experience),
      });

      setMsg("✅ Candidate added successfully!");
      setForm({ name: "", email: "", skills: "", experience: "", bio: "" });
      onSuccess?.();
    } catch (err) {
      setMsg("❌ Error: " + (err.response?.data?.message || "Failed to add"));
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(""), 3000);
    }
  };

  return (
    <div className="card">
      <h2 className="card-title">➕ Add New Candidate</h2>
      {msg && (
        <div className={`alert ${msg.startsWith("✅") ? "alert-success" : "alert-error"}`}>
          {msg}
        </div>
      )}
      <form onSubmit={handleSubmit} className="grid-form">
        <div className="form-group">
          <label>Full Name *</label>
          <input
            placeholder="Rahul Sharma"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            placeholder="rahul@gmail.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Skills (comma separated) *</label>
          <input
            placeholder="React, Node.js, MongoDB"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Experience (years) *</label>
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
            placeholder="Brief description about the candidate..."
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </div>
        <div className="form-group form-group--full">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Adding..." : "Add Candidate"}
          </button>
        </div>
      </form>
    </div>
  );
}
