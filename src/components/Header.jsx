export default function Header({ pages, activePage, onNavigate, menuOpen, onMenuChange }) {
  function closeMenu() {
    onMenuChange(false);
  }

  function selectPage(pageId) {
    onNavigate(pageId);
    closeMenu();
  }

  return (
    <header className="relative flex min-h-[76px] items-center justify-between gap-4 border-b border-[#dfe3e8] bg-white px-5 sm:px-[5.5vw]">
      <button className="flex shrink-0 items-center gap-3 border-0 bg-transparent p-0 text-left" type="button" aria-label="Bolji Građanin — početna stranica" onClick={() => selectPage("home")}>
        <span className="flex h-8 w-8 items-end gap-[3px] rounded-[5px] bg-[#173f73] p-[6px]" aria-hidden="true">
          <i className="h-2 w-1 rounded bg-white" />
          <i className="h-4 w-1 rounded bg-white" />
          <i className="h-3 w-1 rounded bg-white" />
        </span>
        <span className="grid gap-0.5">
          <strong className="text-[15px] font-extrabold tracking-tight">Bolji Građanin</strong>
          <small className="text-[9px] font-bold tracking-[0.14em] text-[#526171]">BOSNA I HERCEGOVINA</small>
        </span>
      </button>

      <button
        type="button"
        className="flex min-h-11 items-center gap-2 rounded-md border border-[#b8c3d0] bg-white px-3 text-sm font-semibold text-[#173f73] md:hidden"
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        aria-label={menuOpen ? "Zatvori navigacijski meni" : "Otvori navigacijski meni"}
        onClick={() => onMenuChange(!menuOpen)}
      >
        <span className="relative block h-3 w-[17px] border-y-2 border-current" aria-hidden="true">
          <span className="absolute left-0 top-[3px] w-full border-t-2 border-current" />
        </span>
        {menuOpen ? "Zatvori" : "Meni"}
      </button>

      <nav
        id="primary-navigation"
        aria-label="Glavna navigacija"
        className={`${menuOpen ? "grid" : "hidden"} absolute left-4 right-4 top-[68px] z-10 gap-1 rounded-lg border border-[#d3dce8] bg-white p-2 shadow-lg md:static md:flex md:flex-1 md:justify-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
      >
        {pages.map((page) => (
          <button
            key={page.id}
            type="button"
            className={`min-h-11 rounded-md border-0 px-4 py-3 text-left text-sm font-semibold ${activePage === page.id ? "bg-[#e8eef6] text-[#143c70]" : "bg-transparent text-[#49596b] hover:bg-[#e8eef6] hover:text-[#143c70]"}`}
            aria-current={activePage === page.id ? "page" : undefined}
            onClick={() => selectPage(page.id)}
          >
            {page.label}
          </button>
        ))}
      </nav>
      <span className="hidden items-center gap-2 whitespace-nowrap text-xs font-semibold text-[#49596b] lg:flex">
        <i className="h-2 w-2 rounded-full bg-[#c99c20]" aria-hidden="true" />
        Studentski projekat
      </span>
    </header>
  );
}
