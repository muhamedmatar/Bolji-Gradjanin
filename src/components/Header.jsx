import { useLanguage } from "../i18n/language.jsx";

export default function Header({ pages, activePage, onNavigate, menuOpen, onMenuChange }) {
  const { language, setLanguage, t } = useLanguage();

  function selectPage(pageId) {
    onNavigate(pageId);
    onMenuChange(false);
  }

  return (
    <header className="relative flex min-h-[76px] items-center justify-between gap-2 border-b border-[#dfe3e8] bg-white px-3 sm:gap-4 sm:px-[5.5vw]">
      <button className="flex shrink-0 items-center gap-2 border-0 bg-transparent p-0 text-left sm:gap-3" type="button" aria-label={t("Bolji Građanin — početna stranica")} onClick={() => selectPage("home")}>
        <span className="flex h-8 w-8 items-end gap-[3px] rounded-[5px] bg-[#173f73] p-[6px]" aria-hidden="true">
          <i className="h-2 w-1 rounded bg-white" />
          <i className="h-4 w-1 rounded bg-white" />
          <i className="h-3 w-1 rounded bg-white" />
        </span>
        <span className="grid gap-0.5">
          <strong className="text-[15px] font-extrabold tracking-tight">{t("Bolji Građanin")}</strong>
          <small className="hidden text-[9px] font-bold tracking-[0.14em] text-[#526171] sm:block">{t("BOSNA I HERCEGOVINA")}</small>
        </span>
      </button>

      <button type="button"
        className="order-1 flex min-h-11 items-center gap-2 rounded-md border border-[#b8c3d0] bg-white px-3 text-sm font-semibold text-[#173f73] lg:hidden"
        aria-expanded={menuOpen} aria-controls="primary-navigation"
        aria-label={t(menuOpen ? "Zatvori navigacijski meni" : "Otvori navigacijski meni")}
        onClick={() => onMenuChange(!menuOpen)}>
        <span className="relative block h-3 w-[17px] border-y-2 border-current" aria-hidden="true">
          <span className="absolute left-0 top-[3px] w-full border-t-2 border-current" />
        </span>
        <span className="hidden sm:inline">{t(menuOpen ? "Zatvori" : "Meni")}</span>
      </button>

      <nav id="primary-navigation" aria-label={t("Glavna navigacija")}
        className={`${menuOpen ? "grid" : "hidden"} absolute left-4 right-4 top-[68px] z-10 gap-1 rounded-lg border border-[#d3dce8] bg-white p-2 shadow-lg lg:static lg:flex lg:flex-1 lg:justify-center lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}>
        {pages.map((page) => (
          <button key={page.id} type="button"
            className={`min-h-11 rounded-md border-0 px-4 py-3 text-left text-sm font-semibold ${activePage === page.id ? "bg-[#143c70] text-[#e8eef6]" : "bg-transparent text-[#49596b] hover:bg-[#e8eef6] hover:text-[#143c70]"}`}
            aria-current={activePage === page.id ? "page" : undefined} onClick={() => selectPage(page.id)}>
            {t(page.label)}
          </button>
        ))}
      </nav>

      <div className="order-2 flex shrink-0 rounded-md border border-[#b8c3d0] p-0.5" role="group" aria-label={language === "eng" ? "Language" : "Jezik"}>
        {[["eng", "ENG", "English"], ["bos", "BOS", "Bosanski"]].map(([id, label, name]) => (
          <button key={id} type="button" lang={id === "eng" ? "en" : "bs"} aria-label={name}
            aria-pressed={language === id} onClick={() => setLanguage(id)}
            className={`min-h-11 rounded px-2 text-xs font-bold ${language === id ? "bg-[#143c70] text-white" : "bg-white text-[#173f73] hover:bg-[#e8eef6]"}`}>
            {label}
          </button>
        ))}
      </div>
    </header>
  );
}
