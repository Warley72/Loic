const CATEGORY_ICONS: Record<string, string> = {
  Income: "▣",
  Food: "⌑",
  Housing: "⌂",
  Transport: "↔",
  Health: "✚",
};

export function getCategoryIcon(category: string) {
  return CATEGORY_ICONS[category] ?? "•";
}
