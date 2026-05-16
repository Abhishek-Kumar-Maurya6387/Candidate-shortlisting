import { useState } from "react";
import API from "../api/axios";

export default function ShortlistedCandidates({ candidates, requiredSkills = [] }) {
  const [questions, setQuestions] = useState({});
  const [qLoading, setQLoading] = useState({});

  const getLevelColor = (level) => {
    if (level === "High") return "badge--high";
    if (level === "Medium") return "badge--medium";
    return "badge--low";
  };

  const generateQuestions = async (candidateId) => {
    setQLoading((prev) => ({ ...prev, [candidateId]: true }));

    try {
      const { data } = await API.post("/ai/interview-questions", {
        candidateId,
        jobRole: "Software Developer",
        requiredSkills,
      });

      setQuestions((prev) => ({ ...prev, [candidateId]: data.questions }));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to generate questions");
    } finally {
      setQLoading((prev) => ({ ...prev, [candidateId]: false }));
    }
  };

  return (
    <div className="shortlisted-list">
      {candidates.map((candidate, idx) => (
        <div
          key={candidate._id}
          className={`result-card result-card--${candidate.matchLevel?.toLowerCase()}`}
        >
          <div className="result-rank">#{idx + 1}</div>
          <div className="result-body">
            <div className="result-header">
              <div>
                <h3>{candidate.name}</h3>
                <p className="candidate-email">{candidate.email}</p>
              </div>
              <div className="result-scores">
                <div className="score-circle">
                  <span className="score-number">{candidate.matchScore}%</span>
                  <span className="score-label">Match</span>
                </div>
                <span className={`match-badge ${getLevelColor(candidate.matchLevel)}`}>
                  {candidate.matchLevel}
                </span>
              </div>
            </div>

            <div className="result-skills">
              <div>
                <p className="skills-label">✅ Matched Skills</p>
                <div className="skills-list">
                  {candidate.matchedRequired?.map((skill) => (
                    <span key={skill} className="skill-tag skill-tag--matched">
                      {skill}
                    </span>
                  ))}
                  {candidate.matchedPreferred?.map((skill) => (
                    <span key={skill} className="skill-tag skill-tag--preferred">
                      {skill}
                    </span>
                  ))}
                  {!candidate.matchedRequired?.length && !candidate.matchedPreferred?.length && (
                    <span className="skill-tag skill-tag--none">None</span>
                  )}
                </div>
              </div>
              <div>
                <p className="skills-label">📋 All Skills</p>
                <div className="skills-list">
                  {candidate.skills.map((skill) => (
                    <span key={skill} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="result-meta">
              <span>💼 {candidate.experience} years exp</span>
              {candidate.bio && <span>📝 {candidate.bio.substring(0, 80)}...</span>}
            </div>

            <button
              className="btn btn-sm btn-ai"
              onClick={() => generateQuestions(candidate._id)}
              disabled={qLoading[candidate._id]}
            >
              {qLoading[candidate._id] ? "Generating..." : "🤖 Generate Interview Questions"}
            </button>

            {questions[candidate._id] && (
              <div className="interview-questions">
                <h4>📋 Interview Questions for {candidate.name}</h4>
                <pre className="questions-text">{questions[candidate._id]}</pre>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
