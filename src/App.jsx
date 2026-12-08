import { useState } from "react";
import homeData from "../data/home.json";
import educationData from "../data/education.json";
import promiseData from "../data/promises.json";
import quizData from "../data/quiz.json";
import Header from "./components/Header.jsx";
import HomePage from "./pages/HomePage.jsx";
import EducationPage from "./pages/EducationPage.jsx";
import PromiseTrackerPage from "./pages/PromiseTrackerPage.jsx";
import PoliticalCompassPage from "./pages/PoliticalCompassPage.jsx";

const pages = [
  { id: "home", label: "Početna" },
  { id: "education", label: "Izborno obrazovanje" },
  { id: "quiz", label: "Politički kompas" },
  { id: "tracker", label: "Praćenje obećanja" },
];

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f8f8f5] text-[#1d2b3a]">
      <a className="skip-link" href="#main-content">Preskoči na sadržaj</a>
      <Header pages={pages} activePage={activePage} onNavigate={setActivePage} menuOpen={menuOpen} onMenuChange={setMenuOpen} />
      <main id="main-content">
        <section hidden={activePage !== "home"} aria-labelledby="home-title">
          <HomePage data={homeData} onNavigate={setActivePage} />
        </section>
        <section hidden={activePage !== "education"} aria-labelledby="education-title">
          <EducationPage data={educationData} />
        </section>
        <section hidden={activePage !== "quiz"} aria-labelledby="quiz-title">
          <PoliticalCompassPage data={quizData} trackerData={promiseData.partyComparison} />
        </section>
        <section hidden={activePage !== "tracker"} aria-labelledby="tracker-title">
          <PromiseTrackerPage data={promiseData} />
        </section>
      </main>
      <footer className="flex flex-col gap-2 border-t border-[#dfe3e8] px-6 py-5 text-sm text-[#536272] sm:flex-row sm:justify-between sm:px-[7vw]">
        <span>Za učenje i informisano odlučivanje.</span>
        <span>Nezavisan studentski projekat · nije izborni organ</span>
      </footer>
    </div>
  );
}
