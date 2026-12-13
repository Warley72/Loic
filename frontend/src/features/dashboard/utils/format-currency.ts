// Display format used by the mock dashboard: "$ 1,234.00".
export function formatCurrency(value: number) {
  return `$ ${value.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
}
