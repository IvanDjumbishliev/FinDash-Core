export function categoryOptions(custom = []) {
  const builtIn = [
    "business services", "shopping", "entertainment", "groceries", "eating out",
    "bills", "transport", "health", "travel", "finance", "general",
  ];
  return [
    ...builtIn.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) })),
    ...custom.map(({ id, name }) => ({ value: `custom:${id}`, label: name })),
  ];
}

export function categoryLabel(value, custom) {
  return categoryOptions(custom).find((option) => option.value === value)?.label ?? "General";
}
