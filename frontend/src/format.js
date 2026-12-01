const dayFormat = new Intl.DateTimeFormat(undefined, {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

export function displayDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value ? "" : dayFormat.format(date);
}

export function displayRange(start, end) {
  const a = displayDate(start);
  const b = displayDate(end);
  return a && b ? (start === end ? a : `${a} – ${b}`) : "";
}

function amount(value) {
  if (typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value)) value = Number(value);
  return Number.isFinite(value) ? value : null;
}

function validCurrency(currency) {
  return typeof currency === "string" && /^[A-Z]{3}$/.test(currency);
}

export function money(value, currency, currencyDisplay = "code") {
  const number = amount(value);
  if (number === null || !validCurrency(currency)) return "—";
  const digits = currencyDisplay === "code" ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {};
  return new Intl.NumberFormat(undefined, { style: "currency", currency, currencyDisplay, ...digits }).format(number);
}
