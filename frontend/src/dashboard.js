export const widgets = [
  { id: "monthly", label: "Monthly cash flow", default: true },
  { id: "overview", label: "Financial overview", default: true },
  { id: "deals", label: "Shopping deals" },
  { id: "recommendation", label: "Shopping recommendations", default: true, separate: true },
];

export const defaultWidgets = widgets.filter((widget) => widget.default).map(({ id }) => id);

export function readWidgets(storage, account) {
  try {
    const saved = JSON.parse(storage.getItem(`findash-dashboard:${account}`));
    if (Array.isArray(saved)) return widgets.filter(({ id }) => saved.includes(id)).map(({ id }) => id);
  } catch {
    // Preferences remain usable when browser storage is blocked.
  }
  return defaultWidgets;
}

export function saveWidgets(storage, account, visible) {
  storage.setItem(`findash-dashboard:${account}`, JSON.stringify(visible));
}

export function dashboardSections(visible) {
  return widgets.filter(({ id, separate }) => visible.includes(id) && !separate).map(({ id }) => id).join(",");
}
