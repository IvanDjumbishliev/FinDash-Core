import PropTypes from "prop-types";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { money } from "../format";
import Chart from "./Chart";
import { useTheme } from "../theme";

ChartJS.register(ArcElement, Tooltip, Legend);

const EXECUTIVE_PALETTE_LIGHT = [
  "#059669", // Signal Emerald
  "#090d16", // Obsidian
  "#0284c7", // Telemetry Cyan
  "#10b981", // Mint
  "#334155", // Slate
  "#0d9488", // Deep Teal
  "#d97706", // Warm Amber
  "#64748b", // Steel
  "#34d399", // Bright Mint
  "#94a3b8", // Silver
];

const EXECUTIVE_PALETTE_DARK = [
  "#10b981", // Signal Emerald
  "#22d3ee", // Telemetry Cyan
  "#f4f6fb", // Ivory
  "#34d399", // Mint
  "#fbbf24", // Amber
  "#38bdf8", // Sky
  "#94a3b8", // Silver
  "#059669", // Forest
  "#6ee7b7", // Pale Mint
  "#475569", // Carbon Slate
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
  const totalSpend = transactions.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

  const styles = getComputedStyle(document.documentElement);
  const labelColor = styles.getPropertyValue("--ink").trim() || "#090d16";
  const surfaceColor = styles.getPropertyValue("--surface").trim() || "#ffffff";
  const fontFamily = styles.getPropertyValue("--font-family").trim() || "system-ui, sans-serif";

  const chartData = {
    labels: transactions.map((t) => t.category),
    datasets: [
      {
        data: transactions.map((t) => t.amount),
        backgroundColor: segmentColors,
        borderColor: surfaceColor,
        borderWidth: 2.5,
        hoverOffset: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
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
        padding: 11,
        cornerRadius: 10,
        callbacks: {
          label(context) {
            return ` ${context.label}: ${money(context.raw, currency)}`;
          },
        },
      },
    },
  };

  return (
    <Chart
      chartData={chartData}
      options={options}
      subtitle={currency ? `${currency} allocation · ${categories.length} categories` : undefined}
      totalLabel={currency ? `${money(totalSpend, currency)} total` : undefined}
    />
  );
};

export default PieChart;

PieChart.propTypes = {
  currency: PropTypes.string.isRequired,
  transactions: PropTypes.arrayOf(PropTypes.shape({
    category: PropTypes.string.isRequired,
    amount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  })),
};
