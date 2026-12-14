type FormatMoneyOptions = {
  // Prefix positive amounts with "+", as in a list of movements.
  showPlus?: boolean;
};

// "-1200.5" => "− $ 1,200.50". Works on the decimal string directly, so the
// amount never goes through a floating-point number.
export function formatMoney(
  amount: string,
  { showPlus = false }: FormatMoneyOptions = {},
) {
  const isNegative = amount.startsWith("-");
  const [integer, fraction = ""] = amount.replace("-", "").split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = isNegative ? "− " : showPlus ? "+ " : "";

  return `${sign}$ ${grouped}.${fraction.padEnd(2, "0")}`;
}
