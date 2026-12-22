import formatDate from "../utils/formatDate.js";
import { useLanguage } from "../i18n/language.jsx";
import { ArrowIcon } from "../components/Icons.jsx";

export default function HomePage({ data, onNavigate }) {
  const { t, language } = useLanguage();
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-[7vw] sm:py-14">
      <section className="grid items-center gap-8 pb-10 md:grid-cols-[1.3fr_0.7fr] md:gap-12 md:pb-14">
        <div>
          <p className="mb-5 text-xs font-bold tracking-[0.13em] text-[#3f5877]">{t("POČETNA TAČKA ZA INFORMISANO UČEŠĆE")}</p>
          <h1 id="home-title" className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            {data.headlineLead} <em className="not-italic text-[#174987]">{data.headlineAccent}</em>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#4f5e6d]">{data.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="inline-flex min-h-12 items-center gap-3 rounded-md border-0 bg-[#173f73] px-5 py-3 text-sm font-bold text-white hover:bg-[#102f59]" type="button" onClick={() => onNavigate("education")}>
              {t("Upoznajte osnove izbora")} <ArrowIcon />
            </button>
            <button className="inline-flex min-h-12 items-center gap-2 border-0 bg-transparent px-2 py-3 text-sm font-bold text-[#174987] underline-offset-4 hover:underline" type="button" onClick={() => onNavigate("quiz")}>
              {t("Saznajte kako radi poređenje")} <ArrowIcon />
            </button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-[#536272]">
            <span className="grid h-5 w-5 place-items-center rounded-full border border-[#b28a1c] text-xs font-bold text-[#174987]" aria-hidden="true">✓</span>
            {t("Svaka tvrdnja treba imati izvor, datum i jasno navedena ograničenja.")}
          </p>
        </div>

        <aside className="rounded-lg bg-[#173f73] p-6 text-white shadow-sm sm:p-8" aria-label={t("Najnovije informacije o izborima")}>
          <p className="text-xs font-bold tracking-[0.12em] text-[#f5d975]">{data.cycle.label}</p>
          <h2 className="mt-8 max-w-sm text-2xl font-bold leading-tight">{data.cycle.title}</h2>
          <p className="mt-3 text-sm leading-6 text-[#edf2f8]">{data.cycle.summary}</p>
          <div className="mt-6 flex items-center justify-between border-t border-white/30 pt-4 text-sm">
            <span>{t("Datum izvora:")} <strong>{data.cycle.sourceDate}</strong></span>
            <a className="grid h-10 w-10 place-items-center rounded-full border border-white/60" href={data.cycle.url} target="_blank" rel="noreferrer" aria-label={t("Otvori izvor Centralne izborne komisije BiH")}>
              <ArrowIcon />
            </a>
          </div>
        </aside>
      </section>

      <section className="grid gap-4 border-y border-[#d9dee5] py-5 text-sm font-semibold text-[#465567] sm:grid-cols-3" aria-label={t("Kako koristiti aplikaciju")}>
        <p><span className="mr-2 text-[#174987]">01</span> {t("Saznajte kako izbori funkcionišu")}</p>
        <p><span className="mr-2 text-[#174987]">02</span> {t("Uporedite obećanja i rezultate")}</p>
        <p><span className="mr-2 text-[#174987]">03</span> {t("Sami donesite odluku")}</p>
      </section>

      <section className="py-10 sm:py-14" aria-labelledby="highlights-title">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.13em] text-[#3f5877]">{t("DOBRO MJESTO ZA POČETAK")}</p>
            <h2 id="highlights-title" className="mt-2 text-2xl font-bold sm:text-3xl">{t("Malo konteksta.")} <em className="not-italic text-[#174987]">{t("Više sigurnosti.")}</em></h2>
          </div>
          <span className="text-sm text-[#586574]">{t("Provjereno:")} {formatDate(data.checkedDate, language)}</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {data.highlights.map((item) => (
            <article key={item.number} className="rounded-lg border border-[#d9dee5] bg-white p-5 sm:p-6">
              <span className="text-xs font-bold text-[#174987]">{item.number}</span>
              <h3 className="mt-3 text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#4f5e6d]">{item.text}</p>
              <a className="mt-4 inline-flex min-h-11 items-center gap-1 border-t border-[#dfe3e8] pt-3 text-sm font-semibold text-[#143c70] underline-offset-4 hover:underline" href={item.url} target="_blank" rel="noreferrer">
                {item.source} <ArrowIcon />
              </a>
              <p className="mt-1 text-xs text-[#586574]">{t("Datum izvora:")} {item.sourceDate}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#dbe3ed] bg-[#edf2f8] p-5 sm:p-8" aria-labelledby="sources-title">
        <h2 id="sources-title" className="text-2xl font-bold">{t("Dobra pitanja traže dobre izvore.")}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#4f5e6d]">{t("Sažeci služe kao početna tačka, a ne kao zamjena za izvorni dokument.")}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {data.sources.map((source) => (
            <a key={source.url} className="rounded-md border border-[#d3dce8] bg-white p-4 no-underline hover:border-[#174987]" href={source.url} target="_blank" rel="noreferrer">
              <strong className="text-sm text-[#173f73]">{source.name}</strong>
              <span className="mt-2 block text-sm leading-5 text-[#4f5e6d]">{source.description}</span>
            </a>
          ))}
        </div>
      </section>

      <p className="mt-6 text-sm leading-6 text-[#4f5e6d]">{data.projectNote}</p>
    </div>
  );
}
