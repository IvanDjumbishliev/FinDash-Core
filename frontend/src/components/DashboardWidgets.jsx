import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  FiArrowDownLeft,
  FiArrowUpRight,
  FiCreditCard,
  FiShoppingBag,
  FiTag,
  FiTrendingUp,
} from "react-icons/fi";
import { displayDate, money } from "../format";

const monthFormat = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
const monthLabel = (month) => monthFormat.format(new Date(month));

export function AnimatedMoney({ value, currency }) {
  const target = Number(value);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!Number.isFinite(target)) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(target);
      return;
    }
    const start = performance.now();
    const duration = 520;
    let frame = 0;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 4;
      setDisplay(progress >= 1 ? target : target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  if (!Number.isFinite(target)) return money(value, currency);
  return money(display, currency);
}

AnimatedMoney.propTypes = {
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  currency: PropTypes.string.isRequired,
};

export function DashboardCard({ title, icon: Icon, route, link, children, wide, stagger }) {
  function trackPointer(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  return (
    <section
      className={`dash-panel dash-spotlight${wide ? " dash-wide" : ""}${stagger ? " stagger-item" : ""}`}
      style={stagger ? { "--stagger": stagger } : undefined}
      aria-label={title}
      onMouseMove={trackPointer}
    >
      <header className="dash-panel-header">
        <span className="dash-icon"><Icon aria-hidden="true" /></span>
        <h2>{title}</h2>
        {route && <Link className="dash-link" to={route}><span>{link}</span> <FiArrowUpRight aria-hidden="true" /></Link>}
      </header>
      {children}
    </section>
  );
}

function Empty({ children }) {
  return <p className="dash-empty">{children}</p>;
}

function Rows({ rows, variant = "activity" }) {
  return (
    <ul className="dash-rows">
      {rows.map(({ id, title, subtitle, value, tone }) => {
        const effectiveTone = tone || (variant === "deals" ? "deal" : "neutral");
        return (
          <li key={id} className="dash-row-item">
            <span className="dash-row-badge" data-tone={effectiveTone} aria-hidden="true">
              {variant === "deals"
                ? <FiTag />
                : effectiveTone === "positive"
                  ? <FiArrowDownLeft />
                  : <FiArrowUpRight />}
            </span>
            <div className="dash-row-text">
              <strong>{title}</strong>
              {subtitle && <small>{subtitle}</small>}
            </div>
            <strong className="dash-row-value tabular-nums" data-tone={effectiveTone}>
              {value}
            </strong>
          </li>
        );
      })}
    </ul>
  );
}

const retailerNames = { lidl: "Lidl", kaufland: "Kaufland", fantastico: "Фантастико" };
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export function DashboardDataCard({ type, data, stagger }) {
  const activity = data.activity || [];
  const activityLimit = "This month has too many records for a dashboard summary. Open Transactions for more detail.";
  switch (type) {
    case "monthly":
      return <DashboardCard title="Monthly cash flow" icon={FiTrendingUp} wide stagger={stagger}>
        <div className="dash-period-row">
          <p className="dash-note dash-period-chip">Month to date · {monthLabel(data.month)}</p>
        </div>
        {data.activity === null ? <Empty>{activityLimit}</Empty> : activity.length ? <div className="dash-monthly">{activity.map((row) => {
          const inc = Math.max(0, Number(row.income) || 0);
          const exp = Math.max(0, Number(row.expenses) || 0);
          const netNum = Number(row.net);
          const totalVolume = inc + exp;
          const inflowRatio = totalVolume > 0 ? Math.round((inc / totalVolume) * 100) : 50;
          const netTone = Number.isFinite(netNum) ? (netNum > 0 ? "positive" : netNum < 0 ? "negative" : "neutral") : "neutral";
          const retentionRate = inc > 0 && netNum > 0 ? Math.round((netNum / inc) * 100) : null;

          return (
            <div key={row.currency} className="dash-currency-block">
              <dl>
                <div className="dash-kpi" data-kpi="income">
                  <dt><span>Income</span><em className="dash-kpi-tag">{row.currency}</em></dt>
                  <dd className="tabular-nums"><AnimatedMoney value={row.income} currency={row.currency} /></dd>
                </div>
                <div className="dash-kpi" data-kpi="expenses">
                  <dt><span>Expenses after refunds</span><em className="dash-kpi-tag">OUT</em></dt>
                  <dd className="tabular-nums"><AnimatedMoney value={row.expenses} currency={row.currency} /></dd>
                </div>
                <div className="dash-kpi" data-kpi="net" data-net={netTone}>
                  <dt>
                    <span>Net cash flow</span>
                    {retentionRate !== null && <em className="dash-kpi-tag dash-kpi-tag-pos">{retentionRate}% retained</em>}
                  </dt>
                  <dd className="tabular-nums"><AnimatedMoney value={row.net} currency={row.currency} /></dd>
                </div>
              </dl>
              {totalVolume > 0 && (
                <div className="dash-flow-meter" aria-hidden="true">
                  <div className="dash-flow-track">
                    <span className="dash-flow-in" style={{ width: `${inflowRatio}%` }} />
                  </div>
                  <div className="dash-flow-captions">
                    <span>Inflow share {inflowRatio}%</span>
                    <span>Outflow share {100 - inflowRatio}%</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}</div> : <Empty>Record a transaction or import a statement to see this month’s cash flow.</Empty>}
      </DashboardCard>;

    case "overview":
      return <DashboardCard title="Financial overview" icon={FiCreditCard} route="/transactions" link="Transactions" wide stagger={stagger}>
        <div className="dash-overview">
          <div className="dash-subpanel">
            <h3>Spending by category</h3>
            {data.activity === null ? <Empty>{activityLimit}</Empty> : activity.some(({ categories }) => Object.values(categories).some((amount) => Number(amount) > 0))
              ? activity.map((row) => {
                const sorted = Object.entries(row.categories).filter(([, amount]) => Number(amount) > 0)
                  .sort((a, b) => Number(b[1]) - Number(a[1]));
                if (!sorted.length) return null;
                const totalSpend = sorted.reduce((sum, [, amount]) => sum + Number(amount), 0);
                return <ul className="dash-bars" key={row.currency} aria-label={`Recorded ${row.currency} expenses`}>
                  {sorted.map(([category, amount], index) => {
                    const share = totalSpend > 0 ? Math.round((Number(amount) / totalSpend) * 100) : 0;
                    return <li key={category}>
                      <span className="dash-bar-label">
                        <span>{category}</span>
                        <small className="dash-bar-share tabular-nums">{share}%</small>
                      </span>
                      <strong className="tabular-nums">{money(amount, row.currency)}</strong>
                      <span className="dash-bar" aria-hidden="true">
                        <i
                          data-rank={index === 0 ? "top" : index === 1 ? "second" : undefined}
                          style={{ width: `${Math.max(4, (Number(amount) / Number(sorted[0][1])) * 100)}%` }}
                        />
                      </span>
                    </li>;
                  })}
                </ul>;
              }) : <Empty>No net expenses recorded this month.</Empty>}
          </div>
          <div className="dash-subpanel">
            <h3>Recent activity</h3>
            {data.recent.length ? <Rows rows={data.recent.map((row) => ({
              id: row.id,
              title: row.particulars || row.category_label,
              subtitle: `${row.category_label || "General"} · ${dateTime.format(new Date(row.timestamp))}`,
              value: money(row.amount, row.currency),
              tone: Number(row.amount) > 0 ? "positive" : "neutral",
            }))} /> : <Empty>No recent transactions.</Empty>}
          </div>
        </div>
      </DashboardCard>;

    case "deals":
      return <DashboardCard title="Shopping deal highlights" icon={FiShoppingBag} route="/promotions" link="All deals" stagger={stagger}>
        {data.deals.length ? <Rows variant="deals" rows={data.deals.map((row) => ({
          id: row.id,
          title: row.product_name,
          subtitle: `${retailerNames[row.retailer] || row.retailer} · ${row.expires_on ? `Ends ${displayDate(row.expires_on)}` : "Cached advertised offer"}`,
          value: row.display_price || money(row.price, row.currency),
        }))} /> : <Empty>No current catalog offers. Browse the retailer deals page for advertised promotions.</Empty>}
      </DashboardCard>;
    default:
      return null;
  }
}

DashboardCard.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  route: PropTypes.string,
  link: PropTypes.string,
  children: PropTypes.node.isRequired,
  wide: PropTypes.bool,
  stagger: PropTypes.number,
};
Empty.propTypes = { children: PropTypes.node.isRequired };
Rows.propTypes = { rows: PropTypes.arrayOf(PropTypes.object).isRequired, variant: PropTypes.string };
DashboardDataCard.propTypes = { type: PropTypes.string.isRequired, data: PropTypes.object.isRequired, stagger: PropTypes.number };
