import { createContext, useContext } from "react";
import interfaceEnglish from "./interface.en.json";
import contentEnglish from "./content.en.json";

export const LanguageContext = createContext(null);

export function translate(text, language, values = {}) {
  const translated = language === "eng" ? interfaceEnglish[text] ?? contentEnglish[text] ?? text : text;
  return translated.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

// Translate values only. IDs, URLs, counts and party coordinates stay unchanged.
export function localizeData(value, language) {
  if (language !== "eng") return value;
  if (Array.isArray(value)) return value.map((item) => localizeData(item, language));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localizeData(item, language)]));
  }
  if (typeof value !== "string") return value;
  if (contentEnglish[value]) return contentEnglish[value];
  // Preserve the original document title while translating the review label.
  return value
    .replace(/^maj 2024\.$/, "May 2024.")
    .replace(/^Izvještaj za 2024\.$/, "Report for 2024.")
    .replace(/^Zajednički program 2018; pregled /, "Joint program 2018; reviewed ")
    .replace(/^Sporazum 2022; pregled /, "Agreement 2022; reviewed ")
    .replace(/^Platforma 2026; pregled /, "Platform 2026; reviewed ")
    .replace(/^Pregled izvora /, "Source reviewed ")
    .replace(/^Pregled stranice /, "Page reviewed ")
    .replace(/^Dokument (\d{4}); pregled /, "Document $1; reviewed ")
    .replace(/^Program (\d{4}); pregled /, "Program $1; reviewed ")
    .replace(/^Objava (\d{4}); pregled /, "Published $1; reviewed ")
    .replace(/^Programska stranica za izbore 2026; pregled /, "2026 election program page; reviewed ");
}

export function useLanguage() {
  return useContext(LanguageContext);
}
