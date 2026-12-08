import { ArrowIcon } from "../components/Icons.jsx";
import formatDate from "../utils/formatDate.js";

function formatPercent(count, total) {
  return `${((count / total) * 100).toFixed(1).replace(".", ",")}%`;
}

function PartyScoreCard({ party, statusLabels, sourceUrl, rank }) {
  const completed = party.statuses.fulfilled + party.statuses.mostly;
  const atLeastPartial = completed + party.statuses.partial;
  const hasAnyProgress = atLeastPartial + party.statuses.minor;

  return (
    <article className="min-w-0 rounded-lg border border-[#d3dce8] bg-white p-5">
      <p className="mb-2 text-xs font-bold text-[#53677f]">{rank}. mjesto po ispunjenosti</p>
      <h3 className="text-lg font-bold text-[#173f73]">{party.name}</h3>
      <p className="mt-4 text-4xl font-extrabold leading-none text-[#173f73]">{formatPercent(completed, party.promises)}</p>
      <p className="mt-1 text-sm leading-5 text-[#465567]">potpuno ili većim dijelom ispunjeno</p>
      <p className="mt-3 text-sm font-bold text-[#26384c]">{completed} od {party.promises} praćenih obećanja</p>
      <progress className="mt-2 block h-3 w-full accent-[#173f73]" value={completed} max={party.promises} aria-label={`${party.name}: ${completed} od ${party.promises} obećanja ispunjeno ili većim dijelom ispunjeno`} />

      <div className="mt-4 grid gap-2 rounded-md bg-[#f0f3f7] p-3 text-sm leading-5 text-[#465567]">
        <p className="flex justify-between gap-3"><span>Najmanje djelimično</span><strong className="whitespace-nowrap text-right text-[#1d2b3a]">{atLeastPartial} / {party.promises} · {formatPercent(atLeastPartial, party.promises)}</strong></p>
        <p className="flex justify-between gap-3"><span>Uz i najmanji napredak</span><strong className="whitespace-nowrap text-right text-[#1d2b3a]">{hasAnyProgress} / {party.promises} · {formatPercent(hasAnyProgress, party.promises)}</strong></p>
      </div>

      <details className="mt-3 border-t border-[#e2e6eb]">
        <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold text-[#173f73]">Vidi svaki status</summary>
        <ul className="grid gap-2 pb-3 text-sm text-[#465567]">
          {statusLabels.map((status) => (
            <li key={status.key} className="flex justify-between gap-3">
              <span>{status.label}</span>
              <strong className="text-right text-[#1d2b3a]">{party.statuses[status.key]} ({formatPercent(party.statuses[status.key], party.promises)})</strong>
            </li>
          ))}
        </ul>
        {party.derived && <p className="mb-3 text-sm leading-6 text-[#465567]">Raspodjela za ovu stranku izvedena je iz zbirnih statusa i statusa ostalih stranaka; pogledajte napomenu o obračunu.</p>}
        <a className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-[#173f73] underline-offset-4 hover:underline" href={sourceUrl} target="_blank" rel="noreferrer">
          Otvori evidenciju obećanja <ArrowIcon className="h-3.5 w-3.5" />
        </a>
      </details>
    </article>
  );
}

export default function PromiseTrackerPage({ data }) {
  const comparison = data.partyComparison;
  const sortedParties = [...comparison.parties].sort((a, b) => {
    const scoreA = (a.statuses.fulfilled + a.statuses.mostly) / a.promises;
    const scoreB = (b.statuses.fulfilled + b.statuses.mostly) / b.promises;
    return scoreB - scoreA || a.name.localeCompare(b.name, "bs");
  });

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-[7vw] sm:py-14">
      <header className="mb-8 max-w-4xl">
        <p className="text-xs font-bold tracking-[0.13em] text-[#3f5877]">JAVNA OBEĆANJA, JAVNI DOKAZI</p>
        <h1 id="tracker-title" className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Ispunjenost obećanja <em className="not-italic text-[#174987]">po stranci.</em></h1>
        <p className="mt-4 text-base leading-7 text-[#465567]">Uporedi obećanja za isti nivo vlasti i mandat. Procenat je informacija za poređenje, ne preporuka za glasanje.</p>
      </header>

      <section className="rounded-lg border border-[#d8e1ec] bg-[#edf2f8] p-4 sm:p-7" aria-labelledby="party-comparison-title">
        <div className="mb-5">
          <p className="text-xs font-bold tracking-[0.12em] text-[#3f5877]">{comparison.institution.toLocaleUpperCase("bs-BA")} · MANDAT {comparison.period}</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
            <h2 id="party-comparison-title" className="text-2xl font-bold text-[#173f73]">Rezultati po stranci</h2>
            <span className="text-sm text-[#586574]">Izvorni presjek: {formatDate(comparison.sourceDate)}</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-[#465567]">Poredano od najvećeg procenta potpuno ili većim dijelom ispunjenih obećanja.</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sortedParties.map((party, index) => (
            <PartyScoreCard key={party.name} party={party} statusLabels={comparison.statusLabels} sourceUrl={comparison.sourceUrl} rank={index + 1} />
          ))}
        </div>

        <aside className="mt-5 grid gap-3 border-l-4 border-[#c99c20] bg-white p-4 sm:p-5" aria-labelledby="tracker-method-title">
          <h3 id="tracker-method-title" className="font-bold">Kako čitati rezultate</h3>
          <p className="text-sm leading-6 text-[#465567]">{comparison.calculationNote}</p>
          <p className="text-sm leading-6 text-[#465567]"><strong>Najmanje djelimično</strong> sabira potpuno, većim dijelom i djelimično ispunjena obećanja. <strong>Uz i najmanji napredak</strong> dodaje i obećanja ispunjena manjim dijelom.</p>
          <p className="text-sm leading-6 text-[#465567]">{comparison.scopeNote}</p>
          <p className="text-sm leading-6 text-[#465567]">Zašto nema NES-a i SBiH? Ovaj pregled prikazuje stranke s praćenim obećanjima u Vijeću ministara za ovaj mandat. Njihov izostanak ne znači 0% — za ovaj nivo nema uporedivog stranačkog rezultata.</p>
          <div className="border-t border-[#e2e6eb] pt-3 text-sm leading-6 text-[#465567]">
            <a className="inline-flex min-h-9 items-center gap-1 font-bold text-[#173f73] underline-offset-4 hover:underline" href={comparison.sourceUrl} target="_blank" rel="noreferrer">{comparison.sourceName}<ArrowIcon className="h-3.5 w-3.5" /></a>
            <span> · objavljeno {formatDate(comparison.sourceDate)} · </span>
            <a className="font-bold text-[#173f73] underline-offset-4 hover:underline" href={comparison.aggregateSourceUrl} target="_blank" rel="noreferrer">Zbirni izvještaj za mandat</a>
            <span> · </span>
            <a className="font-bold text-[#173f73] underline-offset-4 hover:underline" href={comparison.methodUrl} target="_blank" rel="noreferrer">Metodologija Istinomjera</a>
          </div>
        </aside>
      </section>

      <p className="mt-5 text-sm leading-6 text-[#465567]">{data.projectNote}</p>
    </div>
  );
}
