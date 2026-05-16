export default function AIRecommendation({ result }) {
  return (
    <div className="ai-result">
      <div className="ai-header">
        <span className="ai-icon">🤖</span>
        <h3>AI Analysis & Recommendations</h3>
      </div>
      <div className="ai-content">
        {result.split("\n").map((line, i) => (
          <p
            key={`${line}-${i}`}
            className={line.startsWith("#") || line.match(/^\d+\./) ? "ai-heading" : "ai-line"}
          >
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
