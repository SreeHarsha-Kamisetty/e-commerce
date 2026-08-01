export const formatMoney = (cent_amount, currency = "INR", fraction = 100) => {
  if (cent_amount == null || fraction == null || Number(fraction) === 0) return "—";
  const amount = Number(cent_amount) / Number(fraction);
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
};
