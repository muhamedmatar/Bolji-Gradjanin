import { useLanguage } from "../i18n/language.jsx";
import { useState } from "react";
import SourceList from "../components/SourceList.jsx";

function InfoCard({ title, children }) {
  return <article className="rounded-lg border border-[#d5dde6] bg-white p-5 sm:p-6"><h3 className="text-lg font-bold text-[#173f73]">{title}</h3><div className="mt-2 text-sm leading-6 text-[#465567]">{children}</div></article>;
}

export default function EducationPage({ data }) {
  const { t } = useLanguage();
  const [region, setRegion] = useState("");
  const [canton, setCanton] = useState("");
  const [citizenship, setCitizenship] = useState("");
  const selected = data.regions[region];

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-[7vw] sm:py-14">
      <header className="mb-8 max-w-4xl">
        <p className="text-xs font-bold tracking-[0.13em] text-[#3f5877]">{t("JASNE INFORMACIJE, KORAK PO KORAK")}</p>
        <h1 id="education-title" className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{t("Kako funkcionišu")} <em className="not-italic text-[#174987]">{t("izbori u BiH?")}</em></h1>
        <p className="mt-4 text-base leading-7 text-[#465567]">{data.intro}</p>
        <p className="mt-2 text-sm text-[#586574]">{t("Posljednja provjera vodiča:")} {data.lastChecked}</p>
      </header>

      <section className="mb-10" aria-labelledby="election-types-title">
        <h2 id="election-types-title" className="mb-4 text-2xl font-bold">{t("Dvije vrste izbora")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {data.electionTypes.map((item) => <InfoCard key={item.title} title={item.title}>
            <p>{item.summary}</p><p className="mt-3 font-semibold">{item.lastCycle}</p>
            <SourceList sourceIds={item.sourceIds} sources={data.sources} />
          </InfoCard>)}
        </div>
      </section>

      <section className="mb-10" aria-labelledby="levels-title">
        <h2 id="levels-title" className="mb-4 text-2xl font-bold">{t("Nivoi vlasti i izbori")}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {data.hierarchy.map((item, index) => <article key={item.title} className="rounded-lg border border-[#d5dde6] bg-white p-5">
            <p className="text-xs font-bold text-[#3f5877]">{t("NIVO")} {index + 1}</p><h3 className="mt-2 font-bold text-[#173f73]">{item.title}</h3><p className="mt-2 text-sm leading-6 text-[#465567]">{item.text}</p>
          </article>)}
        </div>
      </section>

      <section className="rounded-lg border border-[#d5dde6] bg-[#edf2f8] p-5 sm:p-7" aria-labelledby="location-title">
        <p className="text-xs font-bold tracking-[0.12em] text-[#3f5877]">{t("LOKALNO PRILAGOĐEN VODIČ")}</p>
        <h2 id="location-title" className="mt-2 text-2xl font-bold text-[#173f73]">{t("Odaberite gdje živite")}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#465567]">{t("Odabir se obrađuje samo u ovom pregledniku. Ne tražimo adresu, JMB niti druge lične podatke.")}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-bold">{t("Entitet ili distrikt")}
            <select className="min-h-12 rounded-md border border-[#9eacbc] bg-white px-3 text-base font-normal text-[#1d2b3a]" value={region} onChange={(event) => { setRegion(event.target.value); setCanton(""); setCitizenship(""); }}>
              <option value="">{t("Odaberite lokaciju")}</option><option value="fbih">{t("Federacija BiH")}</option><option value="rs">{t("Republika Srpska")}</option><option value="brcko">{t("Brčko distrikt BiH")}</option>
            </select>
          </label>
          {region === "fbih" && <label className="grid gap-2 text-sm font-bold">{t("Kanton")}
            <select className="min-h-12 rounded-md border border-[#9eacbc] bg-white px-3 text-base font-normal text-[#1d2b3a]" value={canton} onChange={(event) => setCanton(event.target.value)}>
              <option value="">{t("Odaberite kanton")}</option>{data.cantons.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>}
          {region === "brcko" && <label className="grid gap-2 text-sm font-bold">{t("Entitetsko državljanstvo evidentirano u biračkom spisku")}
            <select className="min-h-12 rounded-md border border-[#9eacbc] bg-white px-3 text-base font-normal text-[#1d2b3a]" value={citizenship} onChange={(event) => setCitizenship(event.target.value)}>
              <option value="">{t("Odaberite da vidite opće izbore")}</option><option value="fbih">{t("Federacija BiH")}</option><option value="rs">{t("Republika Srpska")}</option>
            </select>
          </label>}
        </div>

        {!region && <p className="mt-5 rounded-md bg-white p-4 text-sm leading-6 text-[#465567]" role="status">{t("Izaberite lokaciju da biste vidjeli koje institucije se biraju.")}</p>}
        {selected && <div className="mt-6" aria-live="polite">
          <h3 className="text-xl font-bold text-[#173f73]">{selected.title}</h3><p className="mt-1 text-sm leading-6 text-[#465567]">{selected.summary}</p>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {region === "brcko" && !citizenship ? <p className="rounded-md border-l-4 border-[#c99c20] bg-white p-4 text-sm leading-6 text-[#465567]">{t("Opći izbori u Brčkom zavise od entitetskog državljanstva upisanog u biračkom spisku. Odaberite ga iznad da vidite odgovarajuće listiće.")}</p> : <InfoCard title={t("Opći izbori")}><ul className="list-disc space-y-2 pl-5">{(region === "brcko" ? selected.generalByCitizenship[citizenship] : selected.general).map((item) => <li key={item}>{item.replace("{{canton}}", canton || t("izabranog kantona"))}</li>)}</ul><SourceList sourceIds={selected.generalSourceIds} sources={data.sources} /></InfoCard>}
            <InfoCard title={t("Lokalni izbori")}><ul className="list-disc space-y-2 pl-5">{selected.local.map((item) => <li key={item}>{item}</li>)}</ul><SourceList sourceIds={selected.localSourceIds} sources={data.sources} /></InfoCard>
          </div>
        </div>}
      </section>

      <section className="mt-10" aria-labelledby="practical-title">
        <h2 id="practical-title" className="mb-4 text-2xl font-bold">{t("Prije nego krenete na biralište")}</h2>
        <div className="grid gap-4 md:grid-cols-3">{data.practical.map((item) => <InfoCard key={item.title} title={item.title}><p>{item.text}</p><SourceList sourceIds={item.sourceIds} sources={data.sources} /></InfoCard>)}</div>
      </section>
      <p className="mt-6 text-sm leading-6 text-[#465567]">{data.projectNote}</p>
    </div>
  );
}
