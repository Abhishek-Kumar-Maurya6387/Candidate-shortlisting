import { useState } from "react";
import CandidateForm from "../components/CandidateForm";
import CandidateList from "../components/CandidateList";
import JobForm from "../components/JobForm";
import { useAuth } from "../context/AuthContext";

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [refresh, setRefresh] = useState(0);
  const [activeSection, setActiveSection] = useState("match");

  return (
    <div className="dashboard">
      <div className="dashboard-hero">
        <h1>Welcome, {user.name} 👋</h1>
        <p>Find and shortlist the best talent with AI assistance</p>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab ${activeSection === "match" ? "tab--active" : ""}`}
          onClick={() => setActiveSection("match")}
        >
          🎯 Match Candidates
        </button>
        <button
          className={`tab ${activeSection === "add" ? "tab--active" : ""}`}
          onClick={() => setActiveSection("add")}
        >
          ➕ Add Candidate
        </button>
        <button
          className={`tab ${activeSection === "list" ? "tab--active" : ""}`}
          onClick={() => setActiveSection("list")}
        >
          👥 All Candidates
        </button>
      </div>

      <div className="dashboard-content">
        {activeSection === "match" && <JobForm />}
        {activeSection === "add" && <CandidateForm onSuccess={() => setRefresh((r) => r + 1)} />}
        {activeSection === "list" && (
          <CandidateList refresh={refresh} onSave={() => setRefresh((r) => r + 1)} />
        )}
      </div>
    </div>
  );
}
