import { useEffect, useRef, useState } from "react";
import { FiCreditCard } from "react-icons/fi";
import { currentAccount } from "../api";
import "../styles/components/LoyaltyWallet.css";

const programs = [
  { id: "lidl", name: "Lidl Plus", url: "https://www.lidl.bg/c/lidl-plus/s10021179", offers: "https://www.lidl.bg/c/lidl-plus-promotsii/a10039565" },
  { id: "fantastico", name: "Fantastico F Club", url: "https://www.fantastico.bg/fclub", offers: "https://www.fantastico.bg/special-offers" },
  { id: "dm", name: "My dm", url: "https://www.dm-drogeriemarkt.bg/services/klientski-programi-i-uslugi/moyat-dm-app/", offers: "https://www.dm-drogeriemarkt.bg/aktualen-dm-zhurnal-1632118" },
  { id: "billa", name: "BILLA Card", url: "https://www.billa.bg/billa-card", offers: "https://www.billa.bg/promocii", physical: true },
  { id: "kaufland", name: "Kaufland Card XTRA", url: "https://www.kaufland.bg/kaufland-card-xtra.html", offers: "https://www.kaufland.bg/aktualni-predlozheniya/oferti.html", physical: true },
];
const physicalPrograms = programs.filter(({ physical }) => physical);
const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const storedPhotoPrefix = "data:image/jpeg;base64,";
const cardKey = (account) => `findash-core:loyalty-cards:${account}`;

function readCards(account) {
  if (account == null) return [];
  const cards = JSON.parse(localStorage.getItem(cardKey(account)));
  if (!Array.isArray(cards)) return [];
  return cards.filter((card) => typeof card?.id === "string" && typeof card.name === "string" &&
    typeof card.photo === "string" && card.photo.startsWith(storedPhotoPrefix));
}

function readWallet() {
  const account = currentAccount();
  try {
    return { account, cards: readCards(account), unavailable: false };
  } catch {
    return { account, cards: [], unavailable: true };
  }
}

async function preparePhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.92);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function LoyaltyWallet() {
  const [wallet, setWallet] = useState(readWallet);
  const [program, setProgram] = useState("billa");
  const [showCard, setShowCard] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const addCard = useRef(null);

  useEffect(() => {
    function syncWallet(event) {
      if (event.storageArea !== localStorage) return;
      const account = currentAccount();
      if (account !== wallet.account) {
        setShowCard(null);
        setMessage(null);
        setProgram("billa");
        setSaving(false);
      }
      if (account !== wallet.account || event.key === cardKey(account) || event.key === null) {
        setWallet(readWallet());
      }
    }

    window.addEventListener("storage", syncWallet);
    return () => window.removeEventListener("storage", syncWallet);
  }, [wallet.account]);

  function updateCards(update) {
    if (wallet.account == null || wallet.account !== currentAccount()) return false;
    try {
      const cards = update(readCards(wallet.account));
      localStorage.setItem(cardKey(wallet.account), JSON.stringify(cards));
      setWallet({ account: wallet.account, cards, unavailable: false });
      return true;
    } catch {
      return false;
    }
  }

  async function saveCard(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = program === "other"
      ? data.get("retailer").trim()
      : physicalPrograms.find(({ id }) => id === program).name;
    const file = data.get("photo");
    if (!name || !photoTypes.includes(file?.type) || !file.size || file.size > 12 * 1024 * 1024) {
      setMessage({ error: true, text: "Enter a store name and choose a JPEG, PNG or WebP up to 12 MB." });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const photo = await preparePhoto(file);
      if (!form.isConnected || wallet.account !== currentAccount()) return;
      const id = program === "other" ? `other:${name.toLowerCase()}` : program;
      if (!updateCards((cards) => [...cards.filter((card) => card.id !== id), { id, name, photo }])) {
        setMessage({ error: true, text: "Could not save this card. Check browser storage or remove a saved card and retry." });
        return;
      }
      form.reset();
      setProgram("billa");
      addCard.current.open = false;
      addCard.current.querySelector("summary").focus();
      setMessage({ text: `${name} saved on this browser.` });
    } catch {
      if (form.isConnected && wallet.account === currentAccount()) {
        setMessage({ error: true, text: "Could not read this photo. Try a different image." });
      }
    } finally {
      if (form.isConnected) setSaving(false);
    }
  }

  function removeCard(id) {
    if (updateCards((cards) => cards.filter((card) => card.id !== id))) {
      setShowCard(null);
      addCard.current.querySelector("summary").focus();
      setMessage({ text: "Card removed." });
    } else {
      setMessage({ error: true, text: "Could not remove this card. Check browser storage and retry." });
    }
  }

  return (
    <section className="dash-panel loyalty-wallet" aria-labelledby="loyalty-wallet-title">
      <header className="dash-panel-header">
        <span className="dash-icon" data-tone="amber"><FiCreditCard aria-hidden="true" /></span>
        <div>
          <h2 id="loyalty-wallet-title">Loyalty wallet</h2>
          <p className="dash-note">Keep physical loyalty cards in this browser. Use retailer apps for live codes and personal coupons.</p>
        </div>
      </header>

      <ul className="loyalty-wallet-programs" aria-label="Retailer programs">
        {programs.map(({ id, name, url, offers }) => (
          <li key={id}>
            <a href={url} target="_blank" rel="noreferrer">{name}</a>
            <a href={offers} target="_blank" rel="noreferrer" aria-label={`Public offers from ${name}`}>Public offers</a>
          </li>
        ))}
      </ul>

      {!!wallet.cards.length && (
        <ul className="loyalty-wallet-cards" aria-label="Saved cards">
          {wallet.cards.map(({ id, name, photo }) => (
            <li key={id}>
              <button type="button" className="dash-button" aria-expanded={showCard === id}
                onClick={() => setShowCard(showCard === id ? null : id)}>
                {showCard === id ? "Hide" : "Show"} {name}
              </button>
              {showCard === id && (
                <div className="loyalty-wallet-card">
                  <img src={photo} alt={`${name} physical loyalty card code`} />
                  <button type="button" className="dash-button" onClick={() => removeCard(id)}>Remove {name}</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {wallet.unavailable && <p role="status">Saved cards are unavailable in this browser.</p>}
      {wallet.account != null && !wallet.unavailable && (
        <details key={wallet.account} ref={addCard} className="loyalty-wallet-add">
          <summary>Add a physical card</summary>
          <form onSubmit={saveCard}>
            <fieldset disabled={saving}>
              <label>
                Retailer
                <select value={program} onChange={(event) => setProgram(event.target.value)}>
                  {physicalPrograms.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  <option value="other">Other physical card</option>
                </select>
              </label>
              {program === "other" && <label>Store name<input name="retailer" maxLength={60} required /></label>}
              <label>
                Card photo
                <input type="file" name="photo" accept={photoTypes.join(",")} aria-describedby="loyalty-wallet-photo-help" required />
              </label>
              <p className="dash-note" id="loyalty-wallet-photo-help">
                Crop the photo around the printed code. Save another photo for the same store to replace it. Bring the physical card if the checkout scanner cannot read the photo.
              </p>
              <button type="submit" className="dash-button dash-primary">{saving ? "Saving…" : "Save card"}</button>
            </fieldset>
          </form>
        </details>
      )}
      {message && <p role={message.error ? "alert" : "status"}>{message.text}</p>}
    </section>
  );
}
