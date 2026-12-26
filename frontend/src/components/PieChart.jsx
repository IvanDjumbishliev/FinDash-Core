import PropTypes from "prop-types";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { money } from "../format";
import Chart from "./Chart";
import { useTheme } from "../theme";

ChartJS.register(ArcElement, Tooltip, Legend);

const EXECUTIVE_PALETTE_LIGHT = [
  "#0a0a0c", // Obsidian
  "#059669", // Signal Emerald
  "#3f3f46", // Graphite
  "#10b981", // Mint
  "#71717a", // Zinc
  "#0f766e", // Deep Teal
  "#a1a1aa", // Stone
  "#34d399", // Bright Mint
  "#52525b", // Iron
  "#d4d4d8", // Silver
];

const EXECUTIVE_PALETTE_DARK = [
  "#10b981", // Signal Emerald
  "#f4f4f6", // Ivory
  "#34d399", // Mint
  "#a1a1aa", // Silver
  "#059669", // Forest
  "#71717a", // Zinc
  "#6ee7b7", // Pale Mint
  "#52525b", // Graphite
  "#d4d4d8", // Chalk
  "#3f3f46", // Carbon
];

const PieChart = ({ transactions, currency }) => {
  const { theme } = useTheme() || {};
  if (!transactions || transactions.length === 0) {
    return (
      <div className="chart-container dash-panel">
        <h2 className="chart-title">Expense Overview</h2>
        <div className="chart-wrapper chart-empty-wrap">
          <p className="dash-empty text-center">
            No expense data available yet. Add some transactions to see your
            spending breakdown.
          </p>
        </div>
      </div>
    );
  }

  const activePalette = theme === "dark" ? EXECUTIVE_PALETTE_DARK : EXECUTIVE_PALETTE_LIGHT;
  const categories = Array.from(new Set(transactions.map((t) => t.category)));
  const colorMap = Object.fromEntries(
    categories.map((cat, idx) => [cat, activePalette[idx % activePalette.length]])
  );
  const segmentColors = transactions.map((t) => colorMap[t.category]);

  const styles = getComputedStyle(document.documentElement);
  const labelColor = styles.getPropertyValue("--ink").trim() || "#0a0a0c";
  const surfaceColor = styles.getPropertyValue("--surface").trim() || "#ffffff";
  const fontFamily = styles.getPropertyValue("--font-family").trim() || "system-ui, sans-serif";

  const chartData = {
    labels: transactions.map((t) => t.category),
    datasets: [
      {
        data: transactions.map((t) => t.amount),
        backgroundColor: segmentColors,
        borderColor: surfaceColor,
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: {
      legend: {
        position: "right",
        labels: {
          font: {
            size: 12,
            weight: "500",
            family: fontFamily,
          },
          color: labelColor,
          padding: 14,
          usePointStyle: true,
          pointStyle: "rectRounded",
          generateLabels(chart) {
            const { data } = chart;
            const seen = new Set();
            const items = [];
            if (data.labels.length && data.datasets.length) {
              data.labels.forEach((label, i) => {
                if (!seen.has(label)) {
                  seen.add(label);
                  items.push({
                    text: `${label} · ${money(data.datasets[0].data[i], currency)}`,
                    fontColor: labelColor,
                    fillStyle: data.datasets[0].backgroundColor[i],
                    hidden: false,
                    lineWidth: 0,
                    strokeStyle: data.datasets[0].backgroundColor[i],
                    pointStyle: "rectRounded",
                    index: i,
                  });
                }
              });
            }
            return items;
          },
        },
      },
      tooltip: {
        backgroundColor: surfaceColor,
        titleColor: labelColor,
        bodyColor: labelColor,
        borderColor: "rgba(128, 128, 128, 0.25)",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label(context) {
            return ` ${context.label}: ${money(context.raw, currency)}`;
          },
        },
      },
    },
  };

  return <Chart chartData={chartData} options={options} subtitle={currency ? `${currency} allocation` : undefined} />;
};

export default PieChart;

PieChart.propTypes = {
  currency: PropTypes.string.isRequired,
  transactions: PropTypes.arrayOf(PropTypes.shape({
    category: PropTypes.string.isRequired,
    amount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  })),
};
