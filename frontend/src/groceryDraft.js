export const maxDraftItems = 40;
export const defaultGroceryItem = { quantity: "1", unit: "", preferred_brand: "", allow_substitutions: true };

export function groceryDraft(account, storage = sessionStorage) {
  try {
    const draft = account == null ? null : JSON.parse(storage.getItem(`findash-core:grocery-draft:${account}`));
    return draft && Array.isArray(draft.items) && draft.items.length <= maxDraftItems ? draft : null;
  } catch {
    return null;
  }
}

export function storeGroceryDraft(account, draft, storage = sessionStorage) {
  if (account == null) return false;
  try {
    storage.setItem(`findash-core:grocery-draft:${account}`, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function latestRecommendation(account, storage = sessionStorage) {
  if (account == null) return null;
  try {
    return JSON.parse(storage.getItem(`findash-core:recommendation:${account}`));
  } catch {
    return null;
  }
}

export function storeRecommendation(account, result, storage = sessionStorage) {
  if (account == null) return;
  try {
    storage.setItem(`findash-core:recommendation:${account}`, JSON.stringify({
      currency: result.currency,
      asOf: result.as_of,
      total: result.best_basket?.estimated_total,
      explanation: result.explanation,
    }));
  } catch {
    // The result remains available in the optimizer if session storage is disabled.
  }
}
