import { useLanguage } from "../i18n/language.jsx";
import { ArrowIcon } from "../components/Icons.jsx";
import formatDate from "../utils/formatDate.js";

function percent(count, total, language) {
  return total ? `${(count / total * 100).toFixed(1).replace(".", language === "bos" ? "," : ".")}%` : language === "bos" ? "Nema podataka" : "No data";
}

function PartyScoreCard({ party, labels, sourceUrl }) {
  const { t, language } = useLanguage();
  const { fulfilled, inProgress, started } = party.statuses;
  const progressing = fulfilled + inProgress;
  const startedOrFurther = progressing + started;
  return (
    <article className="min-w-0 rounded-sm border border-[#d6d3c9] bg-white p-5 sm:p-6">
      <h3 className="text-lg font-bold leading-snug text-[#162230]">{party.name}</h3>
      <p className="mt-4 font-mono text-4xl font-semibold leading-none tracking-tight text-[#173f73] tabular-nums">{percent(fulfilled, party.promises, language)}</p>
      <p className="mt-2 font-mono text-sm leading-6 text-[#465464] tabular-nums">{t("ispunjenih · {count} od {total} obećanja", { count: fulfilled, total: party.promises })}</p>
      <progress className="quiz-progress mt-3 block h-2.5 w-full accent-[#173f73]" value={fulfilled} max={party.promises} aria-label={`${party.name}: ${t("{count} od {total} ispunjeno", { count: fulfilled, total: party.promises })}`} />
      <div className="mt-4 grid gap-2 rounded-sm border border-[#d6d3c9]/80 bg-[#efede4]/65 p-3.5 text-sm leading-6 text-[#465464]">
        <p className="flex items-baseline justify-between gap-3"><span>{t("Ispunjeno ili u progresu")}</span><strong className="shrink-0 text-right font-mono font-semibold text-[#162230] tabular-nums">{percent(progressing, party.promises, language)}</strong></p>
        <p className="flex items-baseline justify-between gap-3 border-t border-[#d6d3c9]/70 pt-2"><span>{t("Uz započeta")}</span><strong className="shrink-0 text-right font-mono font-semibold text-[#162230] tabular-nums">{percent(startedOrFurther, party.promises, language)}</strong></p>
      </div>
      <details className="mt-4 border-t border-[#d6d3c9]">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold leading-6 text-[#173f73] transition-colors hover:text-[#102d54]">{t("Vidi svaki status")}</summary>
        <ul className="grid gap-2 border-t border-[#d6d3c9]/70 pt-3 pb-3 text-sm leading-6 text-[#465464]">{labels.map(({ key, label }) =>
          <li key={key} className="flex items-baseline justify-between gap-3"><span>{label}</span><strong className="shrink-0 text-right font-mono font-semibold text-[#162230] tabular-nums">{party.statuses[key]} ({percent(party.statuses[key], party.promises, language)})</strong></li>
        )}</ul>
        <a className="inline-flex min-h-11 min-w-11 items-center gap-1.5 py-2 text-sm font-semibold text-[#173f73] underline decoration-[#9aa4b0] underline-offset-4 transition-colors hover:text-[#102d54] hover:decoration-[#173f73]" href={sourceUrl} target="_blank" rel="noreferrer">{t("Provjeri evidenciju")} <ArrowIcon /></a>
      </details>
    </article>
  );
}

export default function PromiseTrackerPage({ data }) {
  const { t, language } = useLanguage();
  const comparison = data.partyComparison;
  const sorted = [...comparison.parties].sort((a, b) =>
    b.statuses.fulfilled / b.promises - a.statuses.fulfilled / a.promises || a.name.localeCompare(b.name, language === "eng" ? "en" : "bs")
  );
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-[6vw] sm:py-16">
      <header className="mb-10 border-b border-[#d6d3c9] pb-8 sm:mb-12">
        <h1 id="tracker-title" className="font-display text-[clamp(2.125rem,4vw,3.25rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#162230]">{t("Ispunjenost obećanja")} <span className="text-[#173f73]">{t("po stranci")}</span></h1>
        <p className="mt-4 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Pregled statusa koje prati Istinomjer za Vijeće ministara BiH. Rezultat zavisi i od rada drugih institucija.")}</p>
      </header>
      <section aria-labelledby="party-comparison-title">
        <p className="max-w-[65ch] font-mono text-xs font-semibold tracking-[0.13em] text-[#173f73]">{comparison.institution} · {t("MANDAT")} {comparison.period}</p>
        <h2 id="party-comparison-title" className="mt-2 font-display text-[clamp(1.5rem,2.5vw,2.125rem)] font-bold leading-snug text-[#162230]">{t("Rezultati po stranci")}</h2>
        <p className="mt-2 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Poredano po udjelu potpuno ispunjenih obećanja. Presjek izvora pregledan")} <span className="font-mono text-[0.9375rem] font-medium text-[#162230] tabular-nums">{formatDate(comparison.checkedDate, language)}</span></p>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((party) => <PartyScoreCard key={party.name} party={party} labels={comparison.statusLabels} sourceUrl={comparison.sourceUrl} />)}
        </div>
        <aside className="mt-10 grid max-w-[65ch] gap-3.5 rounded-r-sm border-l-4 border-[#b88714] bg-[#efede4]/75 p-5 text-base sm:mt-12 sm:p-6">
          <h3 className="text-lg font-bold text-[#162230]">{t("Kako čitati rezultate")}</h3>
          <p className="text-base leading-[1.65] text-[#465464]">{comparison.calculationNote}</p>
          <p className="text-base leading-[1.65] text-[#465464]">{comparison.scopeNote}</p>
          <p className="text-base leading-[1.65] text-[#465464]">{t("Bez rezultata u ovom presjeku:")} {comparison.untrackedParties.join(", ")}. {t("Nedostajući rezultat nije 0%.")}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#d6d3c9] pt-2 text-sm leading-6 text-[#465464]">
            <a className="inline-flex min-h-11 min-w-11 items-center gap-1.5 py-2 font-semibold text-[#173f73] underline decoration-[#9aa4b0] underline-offset-4 transition-colors hover:text-[#102d54] hover:decoration-[#173f73]" href={comparison.sourceUrl} target="_blank" rel="noreferrer">{comparison.sourceName} <ArrowIcon /></a>
            {" · "}<a className="inline-flex min-h-11 min-w-11 items-center py-2 font-semibold text-[#173f73] underline decoration-[#9aa4b0] underline-offset-4 transition-colors hover:text-[#102d54] hover:decoration-[#173f73]" href={comparison.aggregateSourceUrl} target="_blank" rel="noreferrer">{t("Zbirni izvještaj")}</a>
            {" · "}<a className="inline-flex min-h-11 min-w-11 items-center py-2 font-semibold text-[#173f73] underline decoration-[#9aa4b0] underline-offset-4 transition-colors hover:text-[#102d54] hover:decoration-[#173f73]" href={comparison.methodUrl} target="_blank" rel="noreferrer">{t("Metodologija Istinomjera")}</a>
          </div>
        </aside>
      </section>
      <p className="mt-8 max-w-[65ch] border-t border-[#d6d3c9] pt-5 text-base leading-[1.65] text-[#465464]">{data.projectNote}</p>
    </div>
  );
}
