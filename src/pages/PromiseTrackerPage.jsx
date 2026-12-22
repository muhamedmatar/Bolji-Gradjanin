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
    <article className="min-w-0 rounded-lg border border-[#d3dce8] bg-white p-5">
      <h3 className="text-lg font-bold text-[#173f73]">{party.name}</h3>
      <p className="mt-4 text-4xl font-extrabold leading-none text-[#173f73]">{percent(fulfilled, party.promises, language)}</p>
      <p className="mt-1 text-sm text-[#465567]">{t("ispunjenih · {count} od {total} obećanja", { count: fulfilled, total: party.promises })}</p>
      <progress className="mt-3 block h-3 w-full accent-[#173f73]" value={fulfilled} max={party.promises} aria-label={`${party.name}: ${t("{count} od {total} ispunjeno", { count: fulfilled, total: party.promises })}`} />
      <div className="mt-4 grid gap-2 rounded-md bg-[#f0f3f7] p-3 text-sm text-[#465567]">
        <p className="flex justify-between gap-3"><span>{t("Ispunjeno ili u progresu")}</span><strong className="text-right">{percent(progressing, party.promises, language)}</strong></p>
        <p className="flex justify-between gap-3"><span>{t("Uz započeta")}</span><strong className="text-right">{percent(startedOrFurther, party.promises, language)}</strong></p>
      </div>
      <details className="mt-3 border-t border-[#e2e6eb]">
        <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold text-[#173f73]">{t("Vidi svaki status")}</summary>
        <ul className="grid gap-2 pb-3 text-sm text-[#465567]">{labels.map(({ key, label }) =>
          <li key={key} className="flex justify-between gap-3"><span>{label}</span><strong>{party.statuses[key]} ({percent(party.statuses[key], party.promises, language)})</strong></li>
        )}</ul>
        <a className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-[#173f73] hover:underline" href={sourceUrl} target="_blank" rel="noreferrer">{t("Provjeri evidenciju")} <ArrowIcon /></a>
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
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-[7vw] sm:py-14">
      <header className="mb-8 max-w-4xl">
        <h1 id="tracker-title" className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{t("Ispunjenost obećanja")} <span className="text-[#174987]">{t("po stranci")}</span></h1>
        <p className="mt-4 text-base leading-7 text-[#465567]">{t("Pregled statusa koje prati Istinomjer za Vijeće ministara BiH. Rezultat zavisi i od rada drugih institucija.")}</p>
      </header>
      <section className="rounded-lg border border-[#d8e1ec] bg-[#edf2f8] p-4 sm:p-7" aria-labelledby="party-comparison-title">
        <p className="text-xs font-bold tracking-[0.12em] text-[#3f5877]">{comparison.institution} · {t("MANDAT")} {comparison.period}</p>
        <h2 id="party-comparison-title" className="mt-2 text-2xl font-bold text-[#173f73]">{t("Rezultati po stranci")}</h2>
        <p className="mt-2 text-sm leading-6 text-[#465567]">{t("Poredano po udjelu potpuno ispunjenih obećanja. Presjek izvora pregledan")} {formatDate(comparison.checkedDate, language)}</p>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((party) => <PartyScoreCard key={party.name} party={party} labels={comparison.statusLabels} sourceUrl={comparison.sourceUrl} />)}
        </div>
        <aside className="mt-5 grid gap-3 border-l-4 border-[#c99c20] bg-white p-4 sm:p-5">
          <h3 className="font-bold">{t("Kako čitati rezultate")}</h3>
          <p className="text-sm leading-6 text-[#465567]">{comparison.calculationNote}</p>
          <p className="text-sm leading-6 text-[#465567]">{comparison.scopeNote}</p>
          <p className="text-sm leading-6 text-[#465567]">{t("Bez rezultata u ovom presjeku:")} {comparison.untrackedParties.join(", ")}. {t("Nedostajući rezultat nije 0%.")}</p>
          <div className="text-sm leading-6 text-[#465567]">
            <a className="font-bold text-[#173f73] hover:underline" href={comparison.sourceUrl} target="_blank" rel="noreferrer">{comparison.sourceName} <ArrowIcon /></a>
            {" · "}<a className="font-bold text-[#173f73] hover:underline" href={comparison.aggregateSourceUrl} target="_blank" rel="noreferrer">{t("Zbirni izvještaj")}</a>
            {" · "}<a className="font-bold text-[#173f73] hover:underline" href={comparison.methodUrl} target="_blank" rel="noreferrer">{t("Metodologija Istinomjera")}</a>
          </div>
        </aside>
      </section>
      <p className="mt-5 text-sm leading-6 text-[#465567]">{data.projectNote}</p>
    </div>
  );
}
