import formatDate from "../utils/formatDate.js";
import { useLanguage } from "../i18n/language.jsx";
import { ArrowIcon } from "../components/Icons.jsx";

export default function HomePage({ data, onNavigate }) {
  const { t, language } = useLanguage();
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 text-[#162230] sm:px-[6vw] sm:py-14">
      <section className="grid items-start gap-8 pb-10 md:grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)] md:gap-12 md:pb-14">
        <div className="min-w-0">
          <p className="mb-4 max-w-[65ch] font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">{t("POČETNA TAČKA ZA INFORMISANO UČEŠĆE")}</p>
          <h1 id="home-title" className="max-w-[20ch] scroll-mt-24 text-[clamp(2rem,3.5vw+1rem,3.375rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#162230]">
            {data.headlineLead} <em className="italic text-[#173f73]">{data.headlineAccent}</em>
          </h1>
          <p className="mt-5 max-w-[65ch] text-base leading-[1.65] text-[#465464] sm:text-[1.0625rem]">{data.intro}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <button className="inline-flex min-h-12 min-w-[44px] cursor-pointer items-center gap-3 rounded-sm border border-[#173f73] bg-[#173f73] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#102d54] hover:bg-[#102d54]" type="button" onClick={() => onNavigate("education")}>
              {t("Upoznajte osnove izbora")} <ArrowIcon />
            </button>
            <button className="inline-flex min-h-12 min-w-[44px] cursor-pointer items-center gap-2.5 rounded-sm border border-[#9aa4b0] bg-transparent px-4 py-3 text-sm font-semibold text-[#173f73] transition-colors hover:border-[#173f73] hover:bg-[#e7edf5]" type="button" onClick={() => onNavigate("quiz")}>
              {t("Saznajte kako radi poređenje")} <ArrowIcon />
            </button>
          </div>
          <p className="mt-7 flex max-w-[65ch] items-start gap-2.5 border-l-2 border-[#b88714] pl-3.5 text-base leading-[1.65] text-[#465464]">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-sm border border-[#b88714] font-mono text-xs font-semibold text-[#173f73]" aria-hidden="true">✓</span>
            {t("Svaka tvrdnja treba imati izvor, datum i jasno navedena ograničenja.")}
          </p>
        </div>

        <aside className="min-w-0 rounded-sm border-x border-b border-x-[#102d54] border-b-[#102d54] border-t-4 border-t-[#b88714] bg-[#173f73] p-6 text-white sm:p-8" aria-label={t("Najnovije informacije o izborima")}>
          <p className="max-w-[65ch] font-mono text-xs font-semibold tracking-[0.14em] text-[#f5d975]">{data.cycle.label}</p>
          <h2 className="mt-5 max-w-sm scroll-mt-24 text-2xl font-bold leading-snug text-white sm:text-[1.625rem]">{data.cycle.title}</h2>
          <p className="mt-3 max-w-[65ch] text-base leading-[1.65] text-[#edf2f8]">{data.cycle.summary}</p>
          <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/25 pt-4 text-sm leading-[1.6] text-[#edf2f8]">
            <span className="min-w-0">{t("Datum izvora:")} <strong className="font-semibold text-white">{data.cycle.sourceDate}</strong></span>
            <a className="grid h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-sm border border-white/60 text-white transition-colors hover:border-[#f5d975] hover:bg-[#102d54] hover:text-[#f5d975]" href={data.cycle.url} target="_blank" rel="noreferrer" aria-label={t("Otvori izvor Centralne izborne komisije BiH")}>
              <ArrowIcon />
            </a>
          </div>
        </aside>
      </section>

      <section className="grid gap-4 border-y border-[#d6d3c9] py-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#d6d3c9]" aria-label={t("Kako koristiti aplikaciju")}>
        <p className="flex max-w-[65ch] items-baseline gap-3 text-base font-semibold leading-[1.65] text-[#162230] sm:pr-6"><span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#173f73]">01</span> {t("Saznajte kako izbori funkcionišu")}</p>
        <p className="flex max-w-[65ch] items-baseline gap-3 border-t border-[#d6d3c9] pt-4 text-base font-semibold leading-[1.65] text-[#162230] sm:border-t-0 sm:px-6 sm:pt-0"><span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#173f73]">02</span> {t("Uporedite obećanja i rezultate")}</p>
        <p className="flex max-w-[65ch] items-baseline gap-3 border-t border-[#d6d3c9] pt-4 text-base font-semibold leading-[1.65] text-[#162230] sm:border-t-0 sm:pl-6 sm:pt-0"><span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#173f73]">03</span> {t("Sami donesite odluku")}</p>
      </section>

      <section className="mt-14 sm:mt-20" aria-labelledby="highlights-title">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="max-w-[65ch] font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">{t("DOBRO MJESTO ZA POČETAK")}</p>
            <h2 id="highlights-title" className="mt-2 scroll-mt-24 text-[clamp(1.625rem,2vw+1rem,2.125rem)] font-bold leading-tight text-[#162230]">{t("Malo konteksta.")} <em className="italic text-[#173f73]">{t("Više sigurnosti.")}</em></h2>
          </div>
          <span className="font-mono text-xs text-[#465464]">{t("Provjereno:")} {formatDate(data.checkedDate, language)}</span>
        </div>
        <div className="grid gap-8 md:grid-cols-2 md:gap-10">
          {data.highlights.map((item) => (
            <article key={item.number} className="flex min-w-0 flex-col border-t-2 border-[#173f73] pt-5">
              <span className="font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">{item.number}</span>
              <h3 className="mt-2.5 text-xl font-bold leading-snug text-[#162230]">{item.title}</h3>
              <p className="mt-2.5 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{item.text}</p>
              <div className="mt-auto pt-4">
                <div className="border-t border-[#d6d3c9] pt-2">
                  <a className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 py-2 text-sm font-semibold text-[#173f73] underline-offset-4 transition-colors hover:text-[#102d54] hover:underline" href={item.url} target="_blank" rel="noreferrer">
                    {item.source} <ArrowIcon />
                  </a>
                  <p className="max-w-[65ch] font-mono text-xs leading-[1.65] text-[#465464]">{t("Datum izvora:")} {item.sourceDate}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-sm border border-[#d6d3c9] bg-[#efede4] p-5 sm:mt-20 sm:p-8" aria-labelledby="sources-title">
        <h2 id="sources-title" className="scroll-mt-24 text-[clamp(1.5rem,1.8vw+1rem,2rem)] font-bold leading-tight text-[#162230]">{t("Dobra pitanja traže dobre izvore.")}</h2>
        <p className="mt-2.5 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Sažeci služe kao početna tačka, a ne kao zamjena za izvorni dokument.")}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {data.sources.map((source) => (
            <a key={source.url} className="group flex min-h-[44px] min-w-[44px] flex-col justify-between rounded-sm border-y border-r border-y-[#d6d3c9] border-r-[#d6d3c9] border-l-[3px] border-l-[#173f73] bg-white p-4 no-underline transition-colors hover:border-y-[#173f73] hover:border-r-[#173f73] hover:bg-[#faf9f5] sm:p-5" href={source.url} target="_blank" rel="noreferrer">
              <strong className="text-base font-bold leading-snug text-[#173f73] group-hover:text-[#102d54] group-hover:underline group-hover:underline-offset-4">{source.name}</strong>
              <span className="mt-2 block max-w-[65ch] text-sm leading-[1.65] text-[#465464]">{source.description}</span>
            </a>
          ))}
        </div>
      </section>

      <p className="mt-10 max-w-[65ch] border-t border-[#d6d3c9] pt-5 text-sm leading-[1.65] text-[#465464]">{data.projectNote}</p>
    </div>
  );
}
