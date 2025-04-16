export function formatMoney(amount) {
  const numberAmount = typeof amount === "string" ? parseFloat(amount) : amount;
  return numberAmount.toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  });
}
