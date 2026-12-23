import { useEffect, useMemo, useState } from "react";
import homeData from "../data/home.json";
import educationData from "../data/education.json";
import promiseData from "../data/promises.json";
import quizData from "../data/quiz.json";
import Header from "./components/Header.jsx";
import HomePage from "./pages/HomePage.jsx";
import EducationPage from "./pages/EducationPage.jsx";
import PromiseTrackerPage from "./pages/PromiseTrackerPage.jsx";
import PoliticalCompassPage from "./pages/PoliticalCompassPage.jsx";
import { LanguageContext, localizeData, translate } from "./i18n/language.jsx";

const pages = [
  { id: "home", label: "Početna" },
  { id: "education", label: "Izborno obrazovanje" },
  { id: "quiz", label: "Politički kompas" },
  { id: "tracker", label: "Praćenje obećanja" },
];

function savedLanguage() {
  try {
    return localStorage.getItem("better-citizen-language") === "eng" ? "eng" : "bos";
  } catch {
    return "bos";
  }
}

export default function App() {
  const [activePage, setActivePage] = useState("home");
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
      <div className="flex min-h-screen flex-col bg-[#f7f6f1] text-[#162230]">
        <a className="skip-link" href="#main-content">{t("Preskoči na sadržaj")}</a>
        <Header pages={pages} activePage={activePage} onNavigate={setActivePage} menuOpen={menuOpen} onMenuChange={setMenuOpen} />
        <main id="main-content" className="flex-1">
          <section hidden={activePage !== "home"} aria-labelledby="home-title">
            <HomePage data={data.home} onNavigate={setActivePage} />
          </section>
          <section hidden={activePage !== "education"} aria-labelledby="education-title">
            <EducationPage data={data.education} />
          </section>
          <section hidden={activePage !== "quiz"} aria-labelledby="quiz-title">
            <PoliticalCompassPage data={data.quiz} />
          </section>
          <section hidden={activePage !== "tracker"} aria-labelledby="tracker-title">
            <PromiseTrackerPage data={data.promises} />
          </section>
        </main>
        <footer className="border-t border-[#d6d3c9] bg-[#f7f6f1]">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-2 px-4 py-7 text-sm text-[#465464] sm:flex-row sm:items-center sm:justify-between sm:px-[6vw]">
            <span className="font-medium text-[#162230]">{t("Za učenje i informisano odlučivanje.")}</span>
            <span className="font-mono text-xs text-[#465464]">{t("Nezavisan studentski projekat · nije izborni organ")}</span>
          </div>
        </footer>
      </div>
    </LanguageContext.Provider>
  );
}
