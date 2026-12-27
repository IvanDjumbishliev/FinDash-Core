import { useState } from "react";
import { FiTag } from "react-icons/fi";
import { dealItems, dealResults, storeList } from "./dealProps";
import "../styles/components/Deals.css";

export const StoreItemGrid = ({ items }) => (
  <div className="deal-items-grid">
    {items.map((item, index) => (
      <article className="deal-item deal-card stagger-item" style={{ "--stagger": Math.min(index, 11) }}
        key={`${item.name}-${item.price}-${index}`}>
        <div className="deal-card-media">
          {item.discount_percent > 0 && (
            <span className="deal-savings tabular-nums">−{item.discount_percent}%</span>
          )}
          {item.image_url ? (
            <img
              className="deal-card-image"
              key={item.image_url}
              src={item.image_url}
              alt=""
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
          ) : (
            <span className="deal-card-placeholder" aria-hidden="true"><FiTag /></span>
          )}
        </div>
        <div className="deal-card-copy">
          {item.storeName && <span className="deal-store-pill">{item.storeName}</span>}
          <span className="deal-name">{item.name}</span>
          <div className="deal-card-prices">
            {item.price && <span className="deal-value tabular-nums">{item.price}</span>}
            {item.price_note && <span className="deal-store">{item.price_note}</span>}
          </div>
        </div>
      </article>
    ))}
  </div>
);

const Deals = ({ stores, results }) => {
  const [activeStore, setActiveStore] = useState(stores[0]);
  const result = results[activeStore.id];

  return (
    <section className="deals-container dash-panel" aria-labelledby="deals-title">
      <header className="dash-panel-header deals-header">
        <span className="dash-icon" data-tone="amber"><FiTag aria-hidden="true" /></span>
        <div>
          <h2 id="deals-title">Best deals right now</h2>
          <p className="dash-note">Select a supermarket chain to inspect active offers</p>
        </div>
      </header>

      <div className="deal-store-picker" role="group" aria-label="Choose a store">
        {stores.map((store) => {
          const count = results[store.id]?.items?.length;
          return (
            <button
              key={store.id}
              type="button"
              className={`button ${activeStore.id === store.id ? "active" : ""}`}
              aria-label={store.name}
              aria-pressed={activeStore.id === store.id}
              onClick={() => setActiveStore(store)}
            >
              <span className="deal-logo"><img src={store.image} alt="" /></span>
              {typeof count === "number" && count > 0 && (
                <small className="deal-store-count tabular-nums">{count}</small>
              )}
            </button>
          );
        })}
      </div>

      <div
        key={activeStore.id}
        className="deals-content"
        role="region"
        aria-label={`${activeStore.name} offers`}
        aria-busy={!result}
        tabIndex={0}
      >
        {!result || !result.items?.length ? (
          <p className="deal-empty-state" role="status">
            {!result
              ? `Loading deals from ${activeStore.name}…`
              : result.error
                ? `Could not load deals from ${activeStore.name}.`
                : `No current offers could be loaded for ${activeStore.name}.`}
            {result && activeStore.offerUrl && <> <a href={activeStore.offerUrl} target="_blank" rel="noreferrer">View official offers</a></>}
          </p>
        ) : (
          <StoreItemGrid items={result.items} />
        )}
      </div>
    </section>
  );
};

export default Deals;

Deals.propTypes = { stores: storeList.isRequired, results: dealResults.isRequired };
StoreItemGrid.propTypes = { items: dealItems.isRequired };
