import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function MatchChart({ candidates }) {
  const top10 = candidates.slice(0, 10);

  const getColor = (score) => {
    if (score >= 70) return "rgba(34, 197, 94, 0.8)";
    if (score >= 40) return "rgba(251, 191, 36, 0.8)";
    return "rgba(239, 68, 68, 0.8)";
  };

  const data = {
    labels: top10.map((candidate) => candidate.name),
    datasets: [
      {
        label: "Match Score (%)",
        data: top10.map((candidate) => candidate.matchScore),
        backgroundColor: top10.map((candidate) => getColor(candidate.matchScore)),
        borderColor: top10.map((candidate) => getColor(candidate.matchScore).replace("0.8", "1")),
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: "Candidate Match Scores",
        color: "#e2e8f0",
        font: { size: 16 },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => ` Match: ${ctx.raw}%`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { color: "#94a3b8", callback: (value) => value + "%" },
        grid: { color: "rgba(148, 163, 184, 0.1)" },
      },
      x: {
        ticks: { color: "#94a3b8" },
        grid: { display: false },
      },
    },
  };

  return (
    <div className="chart-container">
      <Bar data={data} options={options} />
      <div className="chart-legend">
        <span className="legend-item">
          <span className="legend-dot legend-dot--high" /> High (70%+)
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--medium" /> Medium (40-70%)
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--low" /> Low (0-40%)
        </span>
      </div>
    </div>
  );
}
