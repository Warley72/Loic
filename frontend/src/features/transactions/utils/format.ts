import { formatMoney } from "@/utils/format-money";

// "-1200.5" => "− $ 1,200.50", "3250.00" => "+ $ 3,250.00".
export function formatAmount(amount: string) {
  return formatMoney(amount, { showPlus: true });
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
