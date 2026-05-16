import { useEffect, useState } from "react";
import API from "../api/axios";

export default function CandidateList({ refresh, onSave }) {
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState("");
  const [minExp, setMinExp] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchCandidates = async () => {
    setLoading(true);

    try {
      const params = {};
      if (search) params.search = search;
      if (minExp) params.minExp = minExp;

      const { data } = await API.get("/candidates", { params });
      setCandidates(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, [refresh]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this candidate?")) return;

    try {
      await API.delete(`/candidates/${id}`);
      fetchCandidates();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const handleSave = async (id) => {
    try {
      const { data } = await API.post(`/candidates/${id}/save`);
      alert(data.saved ? "⭐ Candidate saved!" : "Candidate unsaved");
      onSave?.();
      fetchCandidates();
    } catch (err) {
      alert(err.response?.data?.message || "Save failed");
    }
  };

  return (
    <div className="card">
      <h2 className="card-title">👥 All Candidates</h2>
      <div className="search-bar">
        <input
          placeholder="🔍 Search by name or skill..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="number"
          placeholder="Min Exp (yrs)"
          value={minExp}
          onChange={(e) => setMinExp(e.target.value)}
        />
        <button className="btn btn-secondary" onClick={fetchCandidates}>
          Search
        </button>
      </div>

      {loading ? (
        <div className="loading-state">Loading candidates...</div>
      ) : candidates.length === 0 ? (
        <div className="empty-state">No candidates found</div>
      ) : (
        <div className="candidate-grid">
          {candidates.map((candidate) => (
            <div key={candidate._id} className="candidate-card">
              <div className="candidate-header">
                <div className="candidate-avatar">{candidate.name?.[0]?.toUpperCase()}</div>
                <div>
                  <h3>{candidate.name}</h3>
                  <p className="candidate-email">{candidate.email}</p>
                </div>
              </div>
              <div className="exp-badge">
                💼 {candidate.experience} {candidate.experience === 1 ? "year" : "years"}
              </div>
              <div className="skills-list">
                {candidate.skills.map((skill) => (
                  <span key={skill} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
              {candidate.bio && <p className="candidate-bio">{candidate.bio}</p>}
              <div className="candidate-actions">
                <button className="btn btn-sm btn-ghost" onClick={() => handleSave(candidate._id)}>
                  ⭐ Save
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(candidate._id)}>
                  🗑 Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
