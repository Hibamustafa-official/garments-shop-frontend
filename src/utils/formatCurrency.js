export function formatPKR(amount) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? Math.round(num) : 0;
  const formatted = Math.abs(safe).toLocaleString("en-US");
  return safe < 0 ? `-PKR ${formatted}` : `PKR ${formatted}`;
}