import { useState } from "react";
import API from "../api/axios";
import AIRecommendation from "./AIRecommendation";
import MatchChart from "./MatchChart";
import ShortlistedCandidates from "./ShortlistedCandidates";

const splitList = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export default function JobForm() {
  const [form, setForm] = useState({
    requiredSkills: "",
    minExperience: 0,
    preferredSkills: "",
  });
  const [results, setResults] = useState([]);
  const [aiResult, setAiResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");

  const buildPayload = () => ({
    requiredSkills: splitList(form.requiredSkills),
    minExperience: Number(form.minExperience),
    preferredSkills: splitList(form.preferredSkills),
  });

  const handleBasicMatch = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await API.post("/match", buildPayload());
      setResults(data);
      setActiveTab("results");
    } catch (err) {
      alert("Matching failed: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAIMatch = async () => {
    setAiLoading(true);
    setAiResult("");

    try {
      const { data } = await API.post("/ai/shortlist", buildPayload());
      setAiResult(data.result);
      setActiveTab("ai");
    } catch (err) {
      alert("AI failed: " + (err.response?.data?.message || err.message));
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="card-title">🎯 Job Requirements & Matching</h2>
      <form onSubmit={handleBasicMatch} className="grid-form">
        <div className="form-group form-group--full">
          <label>Required Skills *</label>
          <input
            placeholder="React, Node.js, MongoDB"
            value={form.requiredSkills}
            onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Preferred Skills</label>
          <input
            placeholder="AWS, Docker, TypeScript"
            value={form.preferredSkills}
            onChange={(e) => setForm({ ...form, preferredSkills: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Min Experience (years)</label>
          <input
            type="number"
            min="0"
            value={form.minExperience}
            onChange={(e) => setForm({ ...form, minExperience: e.target.value })}
          />
        </div>
        <div className="form-group form-group--full btn-row">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Matching..." : "⚡ Basic Match"}
          </button>
          <button type="button" className="btn btn-ai" onClick={handleAIMatch} disabled={aiLoading}>
            {aiLoading ? "AI Analyzing..." : "🤖 AI Shortlist"}
          </button>
        </div>
      </form>

      {(results.length > 0 || aiResult) && (
        <div className="tabs">
          <button
            className={`tab ${activeTab === "results" ? "tab--active" : ""}`}
            onClick={() => setActiveTab("results")}
          >
            📊 Results ({results.length})
          </button>
          <button
            className={`tab ${activeTab === "ai" ? "tab--active" : ""}`}
            onClick={() => setActiveTab("ai")}
          >
            🤖 AI Analysis
          </button>
          {results.length > 0 && (
            <button
              className={`tab ${activeTab === "chart" ? "tab--active" : ""}`}
              onClick={() => setActiveTab("chart")}
            >
              📈 Chart
            </button>
          )}
        </div>
      )}

      {activeTab === "results" && results.length > 0 && (
        <ShortlistedCandidates candidates={results} requiredSkills={splitList(form.requiredSkills)} />
      )}
      {activeTab === "ai" && aiResult && <AIRecommendation result={aiResult} />}
      {activeTab === "chart" && results.length > 0 && <MatchChart candidates={results} />}
    </div>
  );
}
