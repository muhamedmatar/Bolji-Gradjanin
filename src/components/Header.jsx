import { useLanguage } from "../i18n/language.jsx";

export default function Header({ pages, activePage, onNavigate, menuOpen, onMenuChange }) {
  const { language, setLanguage, t } = useLanguage();

  function selectPage(pageId) {
    onNavigate(pageId);
    onMenuChange(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#d6d3c9] bg-[#f7f6f1]">
      <div className="relative mx-auto flex min-h-[72px] max-w-[1280px] items-center justify-between gap-2 px-3.5 sm:gap-4 sm:px-[6vw]">
        <button
          className="group flex min-h-11 min-w-11 shrink-0 items-center gap-2.5 border-0 bg-transparent py-1.5 pr-1 text-left sm:gap-3"
          type="button"
          aria-label={t("Bolji Građanin — početna stranica")}
          onClick={() => selectPage("home")}
        >
          <span className="flex h-8 w-8 shrink-0 items-end justify-center gap-[3px] rounded-[3px] border border-[#102d54] bg-[#173f73] p-[6px] transition-colors group-hover:bg-[#102d54]" aria-hidden="true">
            <i className="h-2 w-1 bg-[#f7f6f1]" />
            <i className="h-4 w-1 bg-[#f7f6f1]" />
            <i className="h-3 w-1 bg-[#f7f6f1]" />
          </span>
          <span className="grid gap-0.5">
            <strong className="font-display text-[16px] font-bold leading-tight tracking-[-0.015em] text-[#162230] sm:text-[17px]">{t("Bolji Građanin")}</strong>
            <small className="hidden font-mono text-[10px] font-medium tracking-[0.14em] text-[#465464] sm:block">{t("BOSNA I HERCEGOVINA")}</small>
          </span>
        </button>

        <button
          type="button"
          className="order-1 ml-auto flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-sm border border-[#9aa4b0] bg-[#ffffff] px-2.5 text-sm font-semibold text-[#162230] transition-colors hover:border-[#173f73] hover:bg-[#e7edf5] hover:text-[#173f73] lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={t(menuOpen ? "Zatvori navigacijski meni" : "Otvori navigacijski meni")}
          onClick={() => onMenuChange(!menuOpen)}
        >
          <span className="relative block h-3 w-[17px] border-y-2 border-current" aria-hidden="true">
            <span className="absolute left-0 top-[3px] w-full border-t-2 border-current" />
          </span>
          <span className="hidden sm:inline">{t(menuOpen ? "Zatvori" : "Meni")}</span>
        </button>

        <nav
          id="primary-navigation"
          aria-label={t("Glavna navigacija")}
          className={`${menuOpen ? "grid" : "hidden"} absolute left-0 right-0 top-full z-30 gap-1 border-b border-[#9aa4b0] bg-[#faf9f5] px-4 py-3 lg:static lg:flex lg:flex-1 lg:items-center lg:justify-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0`}
        >
          {pages.map((page) => (
            <button
              key={page.id}
              type="button"
              className={`min-h-11 min-w-11 rounded-sm border-0 px-3.5 py-2.5 text-left text-sm font-semibold transition-colors lg:text-center xl:px-4 ${
                activePage === page.id
                  ? "bg-[#173f73] text-[#f7f6f1]"
                  : "bg-transparent text-[#465464] hover:bg-[#efede4] hover:text-[#162230]"
              }`}
              aria-current={activePage === page.id ? "page" : undefined}
              onClick={() => selectPage(page.id)}
            >
              {t(page.label)}
            </button>
          ))}
        </nav>

        <div
          className="order-2 flex shrink-0 divide-x divide-[#9aa4b0] overflow-hidden rounded-sm border border-[#9aa4b0] bg-[#ffffff]"
          role="group"
          aria-label={language === "eng" ? "Language" : "Jezik"}
        >
          {[["eng", "ENG", "English"], ["bos", "BOS", "Bosanski"]].map(([id, label, name]) => (
            <button
              key={id}
              type="button"
              lang={id === "eng" ? "en" : "bs"}
              aria-label={name}
              aria-pressed={language === id}
              onClick={() => setLanguage(id)}
              className={`font-mono min-h-11 min-w-11 px-2.5 text-xs font-semibold tracking-wider transition-colors ${
                language === id
                  ? "bg-[#173f73] text-[#f7f6f1]"
                  : "bg-[#ffffff] text-[#173f73] hover:bg-[#e7edf5]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
