import PropTypes from "prop-types";
import { FiPieChart } from "react-icons/fi";
import { Pie } from "react-chartjs-2";
import "../styles/components/Chart.css";

export default function Chart({ chartData, options, subtitle, totalLabel }) {
  return (
    <div className="chart-container dash-panel">
      <header className="dash-panel-header">
        <span className="dash-icon"><FiPieChart aria-hidden="true" /></span>
        <div>
          <h2 className="chart-title">Expense Overview</h2>
          {subtitle && <p className="dash-note">{subtitle}</p>}
        </div>
        {totalLabel && <span className="chart-total-pill tabular-nums">{totalLabel}</span>}
      </header>
      <div className="chart-wrapper">
        <Pie data={chartData} options={options} />
      </div>
    </div>
  );
}

Chart.propTypes = {
  chartData: PropTypes.shape({ labels: PropTypes.array, datasets: PropTypes.array.isRequired }).isRequired,
  options: PropTypes.object,
  subtitle: PropTypes.string,
  totalLabel: PropTypes.string,
};
