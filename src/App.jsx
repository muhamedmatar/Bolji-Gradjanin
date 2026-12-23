import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import homeData from "../data/home.json";
import educationData from "../data/education.json";
import promiseData from "../data/promises.json";
import quizData from "../data/quiz.json";
import Header from "./components/Header.jsx";
import HomePage from "./pages/HomePage.jsx";
import EducationPage from "./pages/EducationPage.jsx";
import PromiseTrackerPage from "./pages/PromiseTrackerPage.jsx";
import PoliticalCompassPage from "./pages/PoliticalCompassPage.jsx";
import AiAssistantPage from "./pages/AiAssistantPage.jsx";
import { LanguageContext, localizeData, translate } from "./i18n/language.jsx";

const pages = [
  { id: "home", path: "/", label: "Početna" },
  { id: "education", path: "/education", label: "Izborno obrazovanje" },
  { id: "quiz", path: "/political-compass", label: "Politički kompas" },
  { id: "tracker", path: "/promise-tracker", label: "Praćenje obećanja" },
  { id: "assistant", path: "/ai-assistant", label: "AI asistent" },
];

function savedLanguage() {
  try {
    return localStorage.getItem("better-citizen-language") === "eng" ? "eng" : "bos";
  } catch {
    return "bos";
  }
}

export default function App() {
  const location = useLocation();
  const isAssistantPage = location.pathname === "/ai-assistant";
  const [menuOpen, setMenuOpen] = useState(false);
  const [language, setLanguage] = useState(savedLanguage);
  const t = (text, values) => translate(text, language, values);

  const data = useMemo(() => ({
    home: localizeData(homeData, language),
    education: localizeData(educationData, language),
    promises: localizeData(promiseData, language),
    quiz: localizeData(quizData, language),
  }), [language]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.lang = language === "eng" ? "en" : "bs";
    document.title = language === "eng"
      ? "Better Citizen — learn, compare, decide independently"
      : "Bolji Građanin — razumij, uporedi, odluči samostalno";
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = language === "eng"
      ? "A student guide to elections, public promises and political positions in Bosnia and Herzegovina."
      : "Studentski projekat za upoznavanje izbora, javnih obećanja i političkih stavova u Bosni i Hercegovini.";
    try {
      localStorage.setItem("better-citizen-language", language);
    } catch {
      // The switch still works when browser storage is unavailable.
    }
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div
        className={
          isAssistantPage
            ? "flex h-dvh flex-col overflow-hidden bg-[#f7f6f1] text-[#162230]"
            : "flex min-h-screen flex-col bg-[#f7f6f1] text-[#162230]"
        }
      >
        <a className="skip-link" href="#main-content">{t("Preskoči na sadržaj")}</a>
        <Header pages={pages} menuOpen={menuOpen} onMenuChange={setMenuOpen} />
        <main
          id="main-content"
          className={isAssistantPage ? "flex min-h-0 flex-1 flex-col overflow-hidden" : "flex-1"}
        >
          <Routes>
            <Route path="/" element={<section aria-labelledby="home-title"><HomePage data={data.home} /></section>} />
            <Route path="/education" element={<section aria-labelledby="education-title"><EducationPage data={data.education} /></section>} />
            <Route path="/political-compass" element={<section aria-labelledby="quiz-title"><PoliticalCompassPage data={data.quiz} /></section>} />
            <Route path="/promise-tracker" element={<section aria-labelledby="tracker-title"><PromiseTrackerPage data={data.promises} /></section>} />
            <Route
              path="/ai-assistant"
              element={
                <section aria-labelledby="assistant-title" className="flex min-h-0 flex-1 flex-col overflow-hidden">
                  <AiAssistantPage />
                </section>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        {!isAssistantPage && (
          <footer className="border-t border-[#d6d3c9] bg-[#f7f6f1]">
            <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-2 px-4 py-7 text-sm text-[#465464] sm:flex-row sm:items-center sm:justify-between sm:px-[6vw]">
              <span className="font-medium text-[#162230]">{t("Za učenje i informisano odlučivanje.")}</span>
              <span className="font-mono text-xs text-[#465464]">{t("Nezavisan studentski projekat · nije izborni organ")}</span>
            </div>
          </footer>
        )}
      </div>
    </LanguageContext.Provider>
  );
}
