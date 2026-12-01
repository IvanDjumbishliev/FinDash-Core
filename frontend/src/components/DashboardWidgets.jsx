import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiCreditCard, FiShoppingBag, FiTrendingUp } from "react-icons/fi";
import { displayDate, money } from "../format";
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
const monthLabel = (month) => monthFormat.format(new Date(month));

export function DashboardCard({ title, icon: Icon, route, link, children, wide }) {
  return <section className={`dash-panel${wide ? " dash-wide" : ""}`} aria-label={title}>
    <header className="dash-panel-header">
      <span className="dash-icon"><Icon aria-hidden="true" /></span>
      <h2>{title}</h2>
      {route && <Link className="dash-link" to={route}>{link} <FiArrowUpRight aria-hidden="true" /></Link>}
    </header>
    {children}
  </section>;
}

function Empty({ children }) {
  return <p className="dash-empty">{children}</p>;
}

function Rows({ rows }) {
  return <ul className="dash-rows">{rows.map(({ id, title, subtitle, value }) => <li key={id}>
    <span><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</span>
    <strong>{value}</strong>
  </li>)}</ul>;
}

const retailerNames = { lidl: "Lidl", kaufland: "Kaufland", fantastico: "Фантастико" };
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export function DashboardDataCard({ type, data }) {
  const activity = data.activity || [];
  const activityLimit = "This month has too many records for a dashboard summary. Open Transactions for more detail.";
  switch (type) {
    case "monthly":
      return <DashboardCard title="Monthly cash flow" icon={FiTrendingUp} wide>
        <p className="dash-note">Month to date · {monthLabel(data.month)}</p>
        {data.activity === null ? <Empty>{activityLimit}</Empty> : activity.length ? <div className="dash-monthly">{activity.map((row) => <dl key={row.currency}>
          <div><dt>Income</dt><dd>{money(row.income, row.currency)}</dd></div>
          <div><dt>Expenses after refunds</dt><dd>{money(row.expenses, row.currency)}</dd></div>
          <div><dt>Net cash flow</dt><dd>{money(row.net, row.currency)}</dd></div>
        </dl>)}</div> : <Empty>Record a transaction or import a statement to see this month’s cash flow.</Empty>}
      </DashboardCard>;
    case "overview":
      return <DashboardCard title="Financial overview" icon={FiCreditCard} route="/transactions" link="Transactions" wide>
        <div className="dash-overview">
          <div><h3>Spending by category</h3>
            {data.activity === null ? <Empty>{activityLimit}</Empty> : activity.some(({ categories }) => Object.values(categories).some((amount) => Number(amount) > 0))
              ? activity.map((row) => {
                const sorted = Object.entries(row.categories).filter(([, amount]) => Number(amount) > 0)
                  .sort((a, b) => Number(b[1]) - Number(a[1]));
                if (!sorted.length) return null;
                return <ul className="dash-bars" key={row.currency} aria-label={`Recorded ${row.currency} expenses`}>
                  {sorted.map(([category, amount]) => <li key={category}>
                    <span>{category}</span><strong>{money(amount, row.currency)}</strong>
                    <span className="dash-bar" aria-hidden="true"><i style={{ width: `${Number(amount) / Number(sorted[0][1]) * 100}%` }}/></span>
                  </li>)}
                </ul>;
              }) : <Empty>No net expenses recorded this month.</Empty>}
          </div>
          <div><h3>Recent activity</h3>
            {data.recent.length ? <Rows rows={data.recent.map((row) => ({
              id: row.id, title: row.particulars || row.category_label,
              subtitle: dateTime.format(new Date(row.timestamp)), value: money(row.amount, row.currency),
            }))} /> : <Empty>No recent transactions.</Empty>}
          </div>
        </div>
      </DashboardCard>;
    case "deals":
      return <DashboardCard title="Shopping deal highlights" icon={FiShoppingBag} route="/promotions" link="All deals">
        {data.deals.length ? <Rows rows={data.deals.map((row) => ({
          id: row.id, title: row.product_name,
          subtitle: `${retailerNames[row.retailer] || row.retailer} · ${row.expires_on ? `Ends ${displayDate(row.expires_on)}` : "Cached advertised offer"}`,
          value: row.display_price || money(row.price, row.currency),
        }))} /> : <Empty>No current catalog offers. Browse the retailer deals page for advertised promotions.</Empty>}
      </DashboardCard>;
    default:
      return null;
  }
}

DashboardCard.propTypes = {
  title: PropTypes.string.isRequired, icon: PropTypes.elementType.isRequired, route: PropTypes.string,
  link: PropTypes.string, children: PropTypes.node.isRequired, wide: PropTypes.bool,
};
Empty.propTypes = { children: PropTypes.node.isRequired };
Rows.propTypes = { rows: PropTypes.arrayOf(PropTypes.object).isRequired };
DashboardDataCard.propTypes = { type: PropTypes.string.isRequired, data: PropTypes.object.isRequired };
