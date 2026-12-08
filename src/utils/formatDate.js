const months = ["januar", "februar", "mart", "april", "maj", "juni", "juli", "august", "septembar", "oktobar", "novembar", "decembar"];

export default function formatDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return `${day}. ${months[month - 1]} ${year}.`;
}
