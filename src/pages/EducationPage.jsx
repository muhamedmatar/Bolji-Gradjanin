import { useLanguage } from "../i18n/language.jsx";
import { useState } from "react";
import SourceList from "../components/SourceList.jsx";

function InfoCard({ title, children }) {
  return (
    <article className="min-w-0 border-t-2 border-[#173f73] pt-5">
      <h3 className="text-xl font-bold leading-snug text-[#173f73]">{title}</h3>
      <div className="mt-3 text-base leading-[1.65] text-[#465464]">{children}</div>
    </article>
  );
}

export default function EducationPage({ data }) {
  const { t } = useLanguage();
  const [region, setRegion] = useState("");
  const [canton, setCanton] = useState("");
  const [citizenship, setCitizenship] = useState("");
  const selected = data.regions[region];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 text-[#162230] sm:px-[6vw] sm:py-14">
      <header className="border-b border-[#d6d3c9] pb-8 sm:pb-10">
        <p className="max-w-[65ch] font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">{t("JASNE INFORMACIJE, KORAK PO KORAK")}</p>
        <h1 id="education-title" className="mt-3 max-w-[22ch] scroll-mt-24 text-[clamp(2rem,3.4vw+1rem,3.25rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#162230]">{t("Kako funkcionišu")} <em className="italic text-[#173f73]">{t("izbori u BiH?")}</em></h1>
        <p className="mt-5 max-w-[65ch] text-base leading-[1.65] text-[#465464] sm:text-[1.0625rem]">{data.intro}</p>
        <p className="mt-3 max-w-[65ch] font-mono text-xs leading-[1.65] text-[#465464]">{t("Posljednja provjera vodiča:")} {data.lastChecked}</p>
      </header>

      <section aria-labelledby="election-types-title">
        <h2 id="election-types-title" className="mt-12 mb-5 scroll-mt-24 text-[clamp(1.625rem,2vw+1rem,2.125rem)] font-bold leading-tight text-[#162230] sm:mt-16">{t("Dvije vrste izbora")}</h2>
        <div className="grid gap-8 md:grid-cols-2 md:gap-10">
          {data.electionTypes.map((item) => <InfoCard key={item.title} title={item.title}>
            <p className="max-w-[65ch]">{item.summary}</p><p className="mt-3 max-w-[65ch] font-semibold text-[#162230]">{item.lastCycle}</p>
            <SourceList sourceIds={item.sourceIds} sources={data.sources} />
          </InfoCard>)}
        </div>
      </section>

      <section aria-labelledby="levels-title">
        <h2 id="levels-title" className="mt-12 mb-5 scroll-mt-24 text-[clamp(1.625rem,2vw+1rem,2.125rem)] font-bold leading-tight text-[#162230] sm:mt-16">{t("Nivoi vlasti i izbori")}</h2>
        <div className="grid gap-6 border-t border-[#d6d3c9] pt-6 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-8">
          {data.hierarchy.map((item, index) => <article key={item.title} className="min-w-0 border-l-2 border-[#173f73] pl-4 sm:pl-5">
            <p className="max-w-[65ch] font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">{t("NIVO")} {index + 1}</p><h3 className="mt-1.5 text-lg font-bold leading-snug text-[#162230]">{item.title}</h3><p className="mt-2 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{item.text}</p>
          </article>)}
        </div>
      </section>

      <section className="mt-12 rounded-sm border border-[#d6d3c9] bg-[#efede4] p-5 sm:mt-16 sm:p-8" aria-labelledby="location-title">
        <p className="max-w-[65ch] font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">{t("LOKALNO PRILAGOĐEN VODIČ")}</p>
        <h2 id="location-title" className="mt-2 mb-3 scroll-mt-24 text-[clamp(1.625rem,2vw+1rem,2.125rem)] font-bold leading-tight text-[#162230]">{t("Odaberite gdje živite")}</h2>
        <p className="max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Odabir se obrađuje samo u ovom pregledniku. Ne tražimo adresu, JMB niti druge lične podatke.")}</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="grid min-w-0 gap-2 text-sm font-semibold text-[#162230]">{t("Entitet ili distrikt")}
            <select className="min-h-12 min-w-[44px] w-full max-w-full rounded-sm border border-[#9aa4b0] bg-white px-3.5 py-2.5 text-base font-normal text-[#162230] transition-colors hover:border-[#173f73]" value={region} onChange={(event) => { setRegion(event.target.value); setCanton(""); setCitizenship(""); }}>
              <option value="">{t("Odaberite lokaciju")}</option><option value="fbih">{t("Federacija BiH")}</option><option value="rs">{t("Republika Srpska")}</option><option value="brcko">{t("Brčko distrikt BiH")}</option>
            </select>
          </label>
          {region === "fbih" && <label className="grid min-w-0 gap-2 text-sm font-semibold text-[#162230]">{t("Kanton")}
            <select className="min-h-12 min-w-[44px] w-full max-w-full rounded-sm border border-[#9aa4b0] bg-white px-3.5 py-2.5 text-base font-normal text-[#162230] transition-colors hover:border-[#173f73]" value={canton} onChange={(event) => setCanton(event.target.value)}>
              <option value="">{t("Odaberite kanton")}</option>{data.cantons.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>}
          {region === "brcko" && <label className="grid min-w-0 gap-2 text-sm font-semibold text-[#162230]">{t("Entitetsko državljanstvo evidentirano u biračkom spisku")}
            <select className="min-h-12 min-w-[44px] w-full max-w-full rounded-sm border border-[#9aa4b0] bg-white px-3.5 py-2.5 text-base font-normal text-[#162230] transition-colors hover:border-[#173f73]" value={citizenship} onChange={(event) => setCitizenship(event.target.value)}>
              <option value="">{t("Odaberite da vidite opće izbore")}</option><option value="fbih">{t("Federacija BiH")}</option><option value="rs">{t("Republika Srpska")}</option>
            </select>
          </label>}
        </div>

        {!region && <p className="mt-6 max-w-[65ch] rounded-sm border-y border-r border-y-[#d6d3c9] border-r-[#d6d3c9] border-l-[3px] border-l-[#173f73] bg-white px-4 py-3.5 text-base leading-[1.65] text-[#465464]" role="status">{t("Izaberite lokaciju da biste vidjeli koje institucije se biraju.")}</p>}
        {selected && <div className="mt-8 border-t border-[#d6d3c9] pt-6" aria-live="polite">
          <h3 className="text-xl font-bold leading-snug text-[#173f73] sm:text-2xl">{selected.title}</h3><p className="mt-2 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{selected.summary}</p>
          <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-10">
            {region === "brcko" && !citizenship ? <p className="max-w-[65ch] self-start rounded-sm border-l-4 border-[#b88714] bg-white p-4 text-base leading-[1.65] text-[#162230] sm:p-5">{t("Opći izbori u Brčkom zavise od entitetskog državljanstva upisanog u biračkom spisku. Odaberite ga iznad da vidite odgovarajuće listiće.")}</p> : <InfoCard title={t("Opći izbori")}><ul className="max-w-[65ch] list-disc space-y-2.5 pl-5 text-[#162230] marker:text-[#173f73]">{(region === "brcko" ? selected.generalByCitizenship[citizenship] : selected.general).map((item) => <li key={item}>{item.replace("{{canton}}", canton || t("izabranog kantona"))}</li>)}</ul><SourceList sourceIds={selected.generalSourceIds} sources={data.sources} /></InfoCard>}
            <InfoCard title={t("Lokalni izbori")}><ul className="max-w-[65ch] list-disc space-y-2.5 pl-5 text-[#162230] marker:text-[#173f73]">{selected.local.map((item) => <li key={item}>{item}</li>)}</ul><SourceList sourceIds={selected.localSourceIds} sources={data.sources} /></InfoCard>
          </div>
        </div>}
      </section>

      <section aria-labelledby="practical-title">
        <h2 id="practical-title" className="mt-12 mb-5 scroll-mt-24 text-[clamp(1.625rem,2vw+1rem,2.125rem)] font-bold leading-tight text-[#162230] sm:mt-16">{t("Prije nego krenete na biralište")}</h2>
        <div className="grid gap-8 lg:grid-cols-3 lg:gap-10">{data.practical.map((item) => <InfoCard key={item.title} title={item.title}><p className="max-w-[65ch]">{item.text}</p><SourceList sourceIds={item.sourceIds} sources={data.sources} /></InfoCard>)}</div>
      </section>
      <p className="mt-10 max-w-[65ch] border-t border-[#d6d3c9] pt-5 text-sm leading-[1.65] text-[#465464]">{data.projectNote}</p>
    </div>
  );
}
