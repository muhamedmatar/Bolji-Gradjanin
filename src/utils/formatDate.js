const months = ["januar", "februar", "mart", "april", "maj", "juni", "juli", "august", "septembar", "oktobar", "novembar", "decembar"];

export default function formatDate(date, language = "bos") {
  const [year, month, day] = date.split("-").map(Number);
  if (language === "eng") {
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
      .format(new Date(Date.UTC(year, month - 1, day)));
  }
  return `${day}. ${months[month - 1]} ${year}.`;
}
