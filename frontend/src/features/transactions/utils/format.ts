// "-1200.5" => "− $ 1,200.50". Works on the decimal string directly, so the
// amount never goes through a floating-point number.
export function formatAmount(amount: string) {
  const isNegative = amount.startsWith("-");
  const [integer, fraction = ""] = amount.replace("-", "").split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return `${isNegative ? "−" : "+"} $ ${grouped}.${fraction.padEnd(2, "0")}`;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

// "2025-05-23" => "May 23, 2025". The date has no time, so it is read as UTC
// to keep the day from shifting with the viewer's timezone.
export function formatDate(isoDate: string) {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}
