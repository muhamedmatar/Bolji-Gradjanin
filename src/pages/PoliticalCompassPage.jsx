import { useLanguage } from "../i18n/language.jsx";
import { useEffect, useRef, useState } from "react";
import { ArrowIcon } from "../components/Icons.jsx";
import { SourceLink } from "../components/SourceList.jsx";
import { axisPosition, compareAnswers, partyCoverage } from "../utils/compass.js";

// Separate overlapping markers visually while retaining their original coordinates.
function arrangeChartLabels(items, bounds, fontSize) {
  const markers = [];
  const inside = (x, y, pad = 5) => x >= bounds.left + pad && x <= bounds.right - pad
    && y >= bounds.top + pad && y <= bounds.bottom - pad;
  for (const item of items) {
    const candidates = [{ x: item.anchor.x, y: item.anchor.y }];
    for (const radius of [12, 20, 28, 36, 48]) {
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6 - Math.PI / 2;
        candidates.push({ x: item.anchor.x + radius * Math.cos(angle), y: item.anchor.y + radius * Math.sin(angle) });
      }
    }
    const marker = candidates.find((p) => inside(p.x, p.y)
      && markers.every((other) => Math.hypot(p.x - other.x, p.y - other.y) >= 12))
      ?? candidates[0];
    markers.push({ ...item, ...marker });
  }
  const labels = [];
  const overlaps = (a, b) => a.x < b.x + b.w + 3 && a.x + a.w + 3 > b.x
    && a.y < b.y + b.h + 2 && a.y + a.h + 2 > b.y;
  for (const marker of markers) {
    const w = marker.name.length * fontSize * 0.68 + 4;
    const h = fontSize + 5;
    const candidates = [];
    for (const gap of [8, 14, 22, 34]) {
      candidates.push(
        { x: marker.x + gap, y: marker.y - h / 2 },
        { x: marker.x - gap - w, y: marker.y - h / 2 },
        { x: marker.x - w / 2, y: marker.y - gap - h },
        { x: marker.x - w / 2, y: marker.y + gap },
      );
    }
    // A grid fallback keeps labels inside the plot on narrow screens.
    const grid = [];
    for (let y = bounds.top + 3; y + h <= bounds.bottom - 3; y += h + 3) {
      for (let x = bounds.left + 3; x + w <= bounds.right - 3; x += 8) grid.push({ x, y });
    }
    grid.sort((a, b) => Math.hypot(a.x + w / 2 - marker.x, a.y + h / 2 - marker.y)
      - Math.hypot(b.x + w / 2 - marker.x, b.y + h / 2 - marker.y));
    candidates.push(...grid);
    const valid = (box) => box.x >= bounds.left + 2 && box.y >= bounds.top + 2
      && box.x + w <= bounds.right - 2 && box.y + h <= bounds.bottom - 2
      && !markers.some((m) => overlaps({ ...box, w, h }, { x: m.x - 5, y: m.y - 5, w: 10, h: 10 }))
      && !labels.some((l) => overlaps({ ...box, w, h }, l.box));
    const box = candidates.find(valid);
    // Labels are short party abbreviations. Use the nearest available row if needed.
    const fallback = { x: Math.max(bounds.left + 2, Math.min(marker.x + 8, bounds.right - w - 2)),
      y: Math.max(bounds.top + 2, Math.min(marker.y + 8, bounds.bottom - h - 2)) };
    labels.push({ ...marker, box: { ...(box ?? fallback), w, h } });
  }
  return labels;
}

function PartyChart({ parties, position, onSelect, selected }) {
  const { t } = useLanguage();
  const container = useRef(null);
  const [width, setWidth] = useState(760);
  useEffect(() => {
    if (!container.current) return;
    const element = container.current;
    const update = () => setWidth(Math.max(280, Math.round(element.getBoundingClientRect().width)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const compact = width < 520;
  const height = compact ? 330 : Math.min(440, Math.max(360, width * 0.54));
  const side = compact ? 49 : 100;
  const bounds = { left: side, right: width - side, top: 32, bottom: height - 36 };
  const plotWidth = bounds.right - bounds.left, plotHeight = bounds.bottom - bounds.top;
  // Coordinates are normalized to -1..1. Leave a little room for edge labels.
  const range = 1.10;
  const point = (x, y) => ({
    x: bounds.left + (x + range) / (2 * range) * plotWidth,
    y: bounds.top + (range - y) / (2 * range) * plotHeight,
  });
  const center = point(0, 0);
  const items = parties.filter((party) => Number.isFinite(party.x) && Number.isFinite(party.y)).map((party) => ({
    name: party.shortName, anchor: point(party.x, party.y), self: false, government: party.role2022_2026 === "government",
  }));
  if (Number.isFinite(position.x) && Number.isFinite(position.y)) {
    items.push({ name: t("Ti"), anchor: point(position.x, position.y), self: true });
  }
  const markers = arrangeChartLabels(items, bounds, compact ? 11 : 13);
  const fontSize = compact ? 11 : 13;

  return <figure className="min-w-0 overflow-hidden rounded-sm border border-[#d6d3c9] bg-white p-2 sm:p-5">
    <div ref={container} className="w-full min-w-0">
      <svg className="block w-full" viewBox={`0 0 ${width} ${height}`} role="group" aria-labelledby="chart-title chart-description">
        <title id="chart-title">{t("Politički kompas")}</title>
        <desc id="chart-description">{t("Lijevo su javne usluge, desno tržište. Gore su kolektivno predstavljanje i autonomija, dolje građanski model i jedinstvena država. Žuta tačka označava vas.")} {t("Kratke spojnice razdvajaju preklopljene oznake; njihov početak označava stvarnu procjenu.")}</desc>
        <text x={width / 2} y="17" textAnchor="middle" fontSize={compact ? 11 : 14} fontWeight="600" fill="#173f73">{t("Kolektivno predstavljanje i autonomija")}</text>
        <rect x={bounds.left} y={bounds.top} width={plotWidth} height={plotHeight} rx="3" fill="#faf9f5" stroke="#d6d3c9" />
        {[-1, -0.5, 0, 0.5, 1].map((tick) => {
          const p = point(tick, tick);
          return <g key={tick}>
            <line x1={p.x} y1={bounds.top + 1} x2={p.x} y2={bounds.bottom - 1} stroke={tick === 0 ? "#6b7888" : "#d6d3c9"} strokeWidth={tick === 0 ? 1.5 : 1} />
            <line x1={bounds.left + 1} y1={p.y} x2={bounds.right - 1} y2={p.y} stroke={tick === 0 ? "#6b7888" : "#d6d3c9"} strokeWidth={tick === 0 ? 1.5 : 1} />
            <text x={p.x} y={bounds.bottom + 14} textAnchor="middle" fontSize="10" fill="#465464" className="font-mono tabular-nums">{tick}</text>
            <text x={bounds.left + 4} y={p.y - 4} fontSize="10" fill="#465464" className="font-mono tabular-nums">{tick}</text>
          </g>;
        })}
        <g fill="#173f73" fontSize={compact ? 10 : 13} fontWeight="600" textAnchor="middle">
          <text x={side / 2} y={center.y - 6}><tspan x={side / 2}>{t("Javne")}</tspan><tspan x={side / 2} dy="13">{t("usluge")}</tspan></text>
          <text x={width - side / 2} y={center.y + 4}>{t("Tržište")}</text>
        </g>
        {markers.map((m) => <g key={m.name + "-line"}>
          {(Math.hypot(m.x - m.anchor.x, m.y - m.anchor.y) > 1) && <>
            <line x1={m.anchor.x} y1={m.anchor.y} x2={m.x} y2={m.y} stroke="#7c8794" strokeWidth="1" />
            <circle cx={m.anchor.x} cy={m.anchor.y} r="2" fill="#7c8794" />
          </>}
          {Math.hypot(m.x - (m.box.x + m.box.w / 2), m.y - (m.box.y + m.box.h / 2)) > 32 &&
            <line x1={m.x} y1={m.y} x2={m.box.x + m.box.w / 2} y2={m.box.y + m.box.h / 2} stroke="#9aa4b0" strokeWidth="0.8" />}
        </g>)}
        {markers.map((m) => <g key={m.name + "-interactive"}
          role={m.self ? undefined : "button"} tabIndex={m.self ? undefined : 0}
          aria-label={m.name} aria-pressed={m.self ? undefined : selected === m.name}
          className={m.self ? "" : "chart-party cursor-pointer"}
          onClick={m.self ? undefined : () => onSelect(m.name)}
          onKeyDown={m.self ? undefined : (event) => {
            if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(m.name); }
          }}>
          <circle cx={m.x} cy={m.y} r="10" fill="transparent" />
          {selected === m.name && <circle cx={m.x} cy={m.y} r="9" fill="none" stroke="#173f73" strokeWidth="1.5" />}
          <circle cx={m.x} cy={m.y} r={m.self ? 6 : 5}
            fill={m.self ? "#d9a514" : m.government ? "#173f73" : "#faf9f5"}
            stroke={m.self ? "#795500" : "#173f73"} strokeWidth="2" />
          <text x={m.box.x + 2} y={m.box.y + fontSize + 1}
            fontSize={fontSize} fontWeight="700" fill={m.self ? "#795500" : "#173f73"} stroke="#faf9f5" strokeWidth="3" paintOrder="stroke">{m.name}</text>
        </g>)}
        <text x={width / 2} y={height - 5} textAnchor="middle" fontSize={compact ? 11 : 14} fontWeight="600" fill="#173f73">{t("Građanski model i jedinstvena država")}</text>
      </svg>
    </div>
  </figure>;
}

function PartyEvidence({ party }) {
  const { t } = useLanguage();
  return <div className="mt-3 max-w-[65ch] text-base leading-[1.65] text-[#465464]">
    <p><strong className="font-semibold text-[#162230]">{t("Ekonomska uloga")}:</strong> {party.evidence.economy}</p>
    <p className="mt-2.5"><strong className="font-semibold text-[#162230]">{t("Predstavljanje")}:</strong> {party.evidence.representation}</p>
    <p className="mt-3">{t("Izvori su navedeni za stranku u cjelini. Pojedinačne ocjene pitanja još nemaju zasebne reference.")}</p>
    <div className="mt-3 flex flex-col items-start gap-1">
      {party.sources.map((source) => <SourceLink key={source.url} {...source} />)}
    </div>
  </div>;
}

function PromiseContext({ party, context }) {
  const { t } = useLanguage();
  const monitoring = party.istinomjer;
  return <div className="max-w-[65ch] text-base leading-[1.65] text-[#465464]">
    <p>{monitoring.summary}</p>
    {monitoring.levels.map((level) => {
      const institution = Object.values(context.levels).find((item) => level.level.startsWith(item.name));
      return <div key={level.level} className="mt-4 rounded-sm border border-[#d6d3c9] bg-[#efede4]/65 p-4">
        <strong className="block font-semibold text-[#162230]">{level.level}</strong>
        <p className="mt-1">{t("Praćeno u dostavljenom skupu")}: <span className="font-mono font-semibold text-[#162230] tabular-nums">{level.trackedPromises}</span></p>
        {institution && <p className="mt-1">{t("Cijela institucija")}: <span className="font-mono font-semibold text-[#162230] tabular-nums">{institution.totalPromises}</span> {t("praćenih obaveza")}
          {Number.isFinite(institution.fulfilled) && <> · <span className="font-mono font-semibold text-[#162230] tabular-nums">{institution.fulfilled}</span> {t("ispunjeno")}</>}
          {Number.isFinite(institution.mostlyFulfilled) && <> · <span className="font-mono font-semibold text-[#162230] tabular-nums">{institution.mostlyFulfilled}</span> {t("ispunjeno većim dijelom")}</>}
        </p>}
        {institution?.url && <div className="mt-1"><SourceLink url={institution.url} label={institution.name} /></div>}
      </div>;
    })}
    <p className="mt-4">{t("Rezultat institucije pripada cijeloj vlasti. Brojevi iz dostavljenog skupa zahtijevaju provjeru po stranci.")}</p>
    <div className="mt-3 flex flex-col items-start gap-1">
      <SourceLink url={monitoring.url} label="Istinomjer" />
      <div><SourceLink url={context.sourceUrl} label={t("Završni izvještaj Istinomjera")} date={context.publishedDate} /></div>
    </div>
  </div>;
}

function PartyPanel({ party, data, answers, weights }) {
  const { t } = useLanguage();
  const [tab, setTab] = useState("answers");
  const tabs = [["answers", t("Uporedi odgovore po pitanjima")], ["promises", t("Učinak na Istinomjeru")], ["sources", t("Izvori")]];
  const coverage = partyCoverage(data.questions, party.positions);
  const coveragePercent = Math.round(100 * coverage / data.questions.length);
  const coverageLevel = coveragePercent >= 90 ? t("visoka") : coveragePercent >= 70 ? t("srednja") : t("niska");
  return <section className="mt-6 min-w-0 rounded-sm border border-[#d6d3c9] bg-white p-5 sm:p-8">
    <h3 className="font-display text-2xl font-bold text-[#162230]">{party.name}</h3>
    <p className="mt-1.5 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Pokrivenost pitanja")}: <span className="font-mono font-semibold text-[#162230] tabular-nums">{coverage}/{data.questions.length}</span> (<span className="font-mono tabular-nums">{coveragePercent}%</span>, {coverageLevel}) · {party.role2022_2026 === "government" ? t("Vlast 2022–2026") : t("Opozicija 2022–2026")}</p>
    <div className="mt-5 flex flex-wrap gap-2 border-b border-[#d6d3c9] pb-4" aria-label={t("Detalji stranke")}>
      {tabs.map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
        className={`min-h-11 min-w-11 cursor-pointer rounded-sm border px-3.5 py-2 text-sm font-semibold transition-colors ${tab === id ? "border-[#173f73] bg-[#e7edf5] text-[#173f73]" : "border-[#9aa4b0] bg-[#f7f6f1] text-[#162230] hover:border-[#173f73] hover:bg-[#e7edf5] hover:text-[#173f73]"}`}>{label}</button>)}
    </div>
    {tab === "answers" && <div className="mt-5 grid max-w-[65ch] gap-4 text-base">
      <p className="text-base leading-[1.65] text-[#465464]">{t("Odgovori stranke su procjene projekta. Nepoznati odgovori se izostavljaju iz podudaranja.")}</p>
      {data.questions.map((question) => <article key={question.id} className="border-t border-[#d6d3c9] pt-4 text-base leading-[1.65]">
        <strong className="block font-semibold text-[#173f73]">{question.topic}</strong><p className="mt-1 text-[#162230]">{question.text}</p>
        <p className="mt-2 rounded-sm bg-[#efede4]/70 px-3 py-2 text-[#162230]">{t("Ti")}: {answerLabel(data.answerScale, answers[question.id], t)} · {party.shortName}: {answerLabel(data.answerScale, party.positions[question.id], t)}
          {weights[question.id] === 2 && <> · <span className="font-mono text-sm font-semibold text-[#173f73]">{t("Važno ×2")}</span></>}</p>
        {party.positionEvidence?.[question.id]?.url
          ? <div className="mt-1"><SourceLink {...party.positionEvidence[question.id]} /></div>
          : <p className="mt-1.5 text-[#465464]">{t("Izvor za ovu ocjenu nije posebno naveden.")}</p>}
      </article>)}
    </div>}
    {tab === "promises" && <div className="mt-5"><PromiseContext party={party} context={data.istinomjerContext2022_2026} /></div>}
    {tab === "sources" && <><p className="mt-4 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Datum provjere skupa")}: <span className="font-mono font-medium text-[#162230] tabular-nums">{data.checkedDate}</span></p><PartyEvidence party={party} /></>}
  </section>;
}

function answerLabel(scale, value, t) {
  return scale.find((item) => item.value === value)?.label ?? t("Nema odgovora");
}

function Results({ data, answers, weights, onRestart }) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(null);
  const panel = useRef(null);
  useEffect(() => {
    if (selected && panel.current) {
      panel.current.focus({ preventScroll: true });
      panel.current.scrollIntoView({ block: "nearest" });
    }
  }, [selected]);
  const position = {
    x: axisPosition(data.questions, answers, "economy", weights),
    y: axisPosition(data.questions, answers, "representation", weights),
  };
  const parties = data.parties.map((party) => ({ ...party,
    x: axisPosition(data.questions, party.positions, "economy", weights),
    y: axisPosition(data.questions, party.positions, "representation", weights),
    ...compareAnswers(data.questions, answers, party.positions, weights),
  }));
  const matches = parties.filter((party) => party.match !== null)
    .sort((a, b) => b.match - a.match || b.count - a.count || a.shortName.localeCompare(b.shortName)).slice(0, 3);
  const active = parties.find((party) => party.shortName === selected);
  return <>
    <section className="mb-12 sm:mb-16">
      <h2 className="font-display text-[clamp(1.5rem,2.5vw,2rem)] font-bold leading-snug text-[#162230]">{t("Najbliže programske tačke")}</h2>
      <p className="mt-2 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Podudaranje se računa po zajednički ocijenjenim pitanjima. To nije preporuka za glasanje.")}</p>
      {matches.length === 0 && <p className="mt-4 max-w-[65ch] text-base leading-[1.65] text-[#162230]">{t("Nema dovoljno odgovora za poređenje.")}</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-3">{matches.map((party) => <article key={party.shortName} className="flex min-w-0 flex-col justify-between rounded-sm border border-[#d6d3c9] bg-white p-5">
        <div>
          <h3 className="text-lg font-bold leading-snug text-[#162230]">{party.name}</h3>
          <p className="mt-3 font-mono text-4xl font-semibold leading-none tracking-tight text-[#173f73] tabular-nums">{Math.round(party.match)}%</p>
          <p className="mt-2 text-base leading-[1.65] text-[#465464]">{t("Podudaranje")} · <span className="font-mono font-medium text-[#162230] tabular-nums">{party.count}/{data.questions.length}</span> {t("pitanja")}</p>
        </div>
        <button type="button" onClick={() => setSelected(party.shortName)} className="mt-4 inline-flex min-h-11 min-w-11 cursor-pointer items-center self-start rounded-sm border border-[#9aa4b0] bg-[#f7f6f1] px-3.5 py-2 text-sm font-semibold text-[#173f73] transition-colors hover:border-[#173f73] hover:bg-[#e7edf5] hover:text-[#102d54]">{t("Pogledaj poređenje")}</button>
      </article>)}</div>
    </section>
    <h2 className="mt-12 mb-3 border-t border-[#d6d3c9] pt-8 font-display text-[clamp(1.5rem,2.5vw,2rem)] font-bold leading-snug text-[#162230] sm:mt-16 sm:pt-10">{t("Gdje su tačke na kompasu?")}</h2>
    <div className="mb-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[#465464]">
      <span><span aria-hidden="true" className="mr-1.5 text-[#173f73]">●</span>{t("Vlast 2022–2026")}</span>
      <span><span aria-hidden="true" className="mr-1.5 text-[#173f73]">○</span>{t("Opozicija 2022–2026")}</span>
      <span><span aria-hidden="true" className="mr-1.5 text-[#795500]">●</span>{t("Ti")}</span>
    </div>
    {(!Number.isFinite(position.x) || !Number.isFinite(position.y)) && <p className="mb-3 max-w-[65ch] text-base leading-[1.65] text-[#162230]">{t("Za tvoju tačku potreban je barem jedan odgovor na svakoj osi.")}</p>}
    <p className="mb-4 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Odaberi tačku ili naziv stranke za detalje.")}</p>
    <PartyChart parties={parties} position={position} selected={selected} onSelect={setSelected} />
    {active && <div ref={panel} tabIndex={-1}><PartyPanel key={active.shortName} party={active} data={data} answers={answers} weights={weights} /></div>}
    <details className="mt-8 max-w-[65ch] rounded-sm border border-[#d6d3c9] bg-white px-5 py-2 text-base sm:px-6">
      <summary className="min-h-11 cursor-pointer py-3 text-base font-semibold leading-6 text-[#173f73] transition-colors hover:text-[#102d54]">{t("Kako se računa rezultat?")}</summary>
      <p className="mt-2 border-t border-[#d6d3c9] pt-3 text-base leading-[1.65] text-[#465464]">{t("Svaka osa je zbir odgovora pomnoženih smjerom i težinom, podijeljen sa dvostrukim zbirom težina. Podudaranje je 100 × (1 − zbir ponderisanih razlika / četverostruki zbir težina). Preskočena i nepoznata pitanja se izostavljaju.")}</p>
      <p className="mt-3 pb-3 text-base leading-[1.65] text-[#465464]">{t("Oznake mogu biti malo razmaknute radi čitljivosti. Spojnice vode do izračunate pozicije. Procjene nisu zvanični odgovori stranaka.")}</p>
    </details>
    <button className="mt-6 inline-flex min-h-12 min-w-11 cursor-pointer items-center gap-2.5 rounded-sm border border-[#173f73] bg-white px-5 py-3 text-base font-semibold text-[#173f73] transition-colors hover:bg-[#e7edf5] hover:text-[#102d54]" type="button" onClick={onRestart}>{t("Ponovi kviz")} <ArrowIcon direction="left" className="h-4 w-4" /></button>
  </>;
}

function CompassLegend() {
  const { t } = useLanguage();
  return <section className="mt-12 max-w-[65ch] rounded-sm border border-[#d6d3c9] bg-[#efede4]/70 p-5 text-base sm:mt-16 sm:p-8" aria-labelledby="compass-legend-title">
    <h2 id="compass-legend-title" className="font-display text-[clamp(1.375rem,2vw,1.625rem)] font-bold leading-snug text-[#162230]">{t("Kako čitati kompas")}</h2>
    <p className="mt-2.5 text-base leading-[1.65] text-[#465464]">{t("Graf sažima dvije teme. Položaj je okvirna procjena i ne predstavlja preporuku za glasanje.")}</p>
    <dl className="mt-5 grid gap-4 border-t border-[#d6d3c9] pt-4 text-base leading-[1.65] text-[#465464] sm:grid-cols-2">
      <div><dt className="font-semibold text-[#162230]">{t("Vodoravna osa · ekonomija")}</dt>
        <dd className="mt-1">{t("Lijevo je veća uloga javnih usluga i socijalne države. Desno je veća uloga tržišta i rasterećenja privrede.")}</dd></div>
      <div><dt className="font-semibold text-[#162230]">{t("Uspravna osa · predstavljanje")}</dt>
        <dd className="mt-1">{t("Gore je naglasak na kolektivnom predstavljanju i autonomiji. Dolje je naglasak na građanskom modelu i jedinstvenoj državi.")}</dd></div>
    </dl>
    <ul className="mt-5 grid gap-2.5 border-t border-[#d6d3c9] pt-4 text-base leading-[1.65] text-[#465464]">
      <li className="flex items-center gap-3"><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full bg-[#173f73]" />{t("Puna plava tačka · stranka iz grupe vlasti 2022–2026.")}</li>
      <li className="flex items-center gap-3"><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full border-2 border-[#173f73] bg-[#faf9f5]" />{t("Prazna plava tačka · stranka iz grupe opozicije 2022–2026.")}</li>
      <li className="flex items-center gap-3"><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full border border-[#795500] bg-[#d9a514]" />{t("Žuta tačka · tvoj rezultat.")}</li>
    </ul>
    <p className="mt-4 text-base leading-[1.65] text-[#465464]">{t("Sredina označava uravnotežen prosjek na osi. Bliske tačke mogu imati različite odgovore na pojedinačna pitanja. Kratke spojnice pomažu kada se oznake približe.")}</p>
    <div className="mt-5 border-t border-[#d6d3c9] pt-4 text-base leading-[1.65] text-[#465464]">
      <p><strong className="font-semibold text-[#162230]">{t("Neutralno")}</strong> · {t("Imaš neutralan ili kombinovan stav. Odgovor ulazi u prosjek i poređenje.")}</p>
      <p className="mt-2.5"><strong className="font-semibold text-[#162230]">{t("Preskoči / Ne znam")}</strong> · {t("Nemaš stav ili ne želiš odgovoriti. Pitanje se izostavlja iz tvog rezultata.")}</p>
      <p className="mt-2.5">{t("Podudaranje poredi odgovore na zajedničkim pitanjima. Broj uz rezultat pokazuje koliko je pitanja korišteno.")}</p>
    </div>
  </section>;
}

export default function PoliticalCompassPage({ data }) {
  const { t } = useLanguage();
  const [stage, setStage] = useState("intro");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [weights, setWeights] = useState({});
  const question = data.questions[currentQuestion];
  const questionHeading = useRef(null);

  // Focus the new question when advancing, including when going back.
  useEffect(() => {
    if (stage === "questions") questionHeading.current?.focus();
  }, [stage, currentQuestion]);

  function start() {
    setAnswers({}); setWeights({}); setCurrentQuestion(0); setStage("questions");
  }
  function choose(value) {
    setAnswers((previous) => ({ ...previous, [question.id]: value }));
    if (currentQuestion === data.questions.length - 1) setStage("results");
    else setCurrentQuestion((index) => index + 1);
  }
  function toggleImportance() {
    setWeights((previous) => ({ ...previous, [question.id]: previous[question.id] === 2 ? 1 : 2 }));
  }
  function restart() {
    setAnswers({}); setWeights({}); setCurrentQuestion(0); setStage("intro");
  }

  return <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-[6vw] sm:py-16">
    <header className="mb-10 border-b border-[#d6d3c9] pb-8 sm:mb-12">
      <p className="max-w-[65ch] font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">{t("PROMIŠLJENO POREĐENJE, BEZ PREPORUKE")}</p>
      <h1 id="quiz-title" className="mt-3 font-display text-[clamp(2.125rem,4vw,3.25rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#162230]">{t("Politički ")}<em className="not-italic text-[#173f73]">{t("kompas")}</em></h1>
      <p className="mt-4 max-w-[65ch] text-base leading-[1.65] text-[#465464]">{t("Odgovori na pitanja o javnim politikama i uporedi svoj okvirni rezultat s procijenjenim stavovima stranaka.")}</p>
    </header>
    {stage === "intro" && <>
      <section className="max-w-[65ch] rounded-sm border border-[#d6d3c9] bg-white p-5 text-base sm:p-8">
        <h2 className="font-display text-[clamp(1.375rem,2.2vw,1.75rem)] font-bold leading-snug text-[#162230]">{t("Kako kviz radi")}</h2>
        <p className="mt-3 text-base leading-[1.65] text-[#465464]">{t("Kviz ima {count} pitanja o ekonomskoj ulozi države i političkom predstavljanju. Možeš preskočiti pitanje ili mu dati dvostruku važnost.", { count: data.questions.length })}</p>
        <p className="mt-3 text-base leading-[1.65] text-[#465464]">{t("Odgovori ostaju samo u ovoj stranici i ne šalju se na server. Kviz ne govori za koga da glasate.")}</p>
        <button className="mt-6 inline-flex min-h-12 min-w-11 cursor-pointer items-center gap-2.5 rounded-sm bg-[#173f73] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#102d54] focus-visible:bg-[#102d54]" type="button" onClick={start}>{t("Počni kviz")} <ArrowIcon direction="right" /></button>
      </section>
      <details className="mt-8 max-w-[65ch] rounded-sm border border-[#d6d3c9] bg-white px-5 py-2 text-base sm:px-7">
        <summary className="min-h-11 cursor-pointer py-3 text-base font-semibold leading-6 text-[#173f73] transition-colors hover:text-[#102d54]">{t("Izvori i procjene svih stranaka")}</summary>
        <p className="mt-2 border-t border-[#d6d3c9] pt-4 text-base leading-[1.65] text-[#465464]">{data.methodNote}</p>
        {data.parties.map((party) => <article key={party.shortName} className="mt-5 border-t border-[#d6d3c9] pb-1 pt-4">
          <h3 className="text-base font-bold text-[#162230]">{party.name}</h3><PartyEvidence party={party} />
        </article>)}
      </details>
    </>}
    {stage === "questions" && <section className="max-w-[65ch] rounded-sm border border-[#d6d3c9] bg-white p-5 text-base sm:p-8" aria-labelledby="question-text">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-sm font-semibold tracking-tight text-[#173f73] tabular-nums">{t("Pitanje {current} od {total}", { current: currentQuestion + 1, total: data.questions.length })}</p>
        <p className="text-sm font-medium text-[#465464]">{data.axes[question.axis].name}</p>
      </div>
      <progress className="quiz-progress mt-3 block h-2 w-full" value={currentQuestion + 1} max={data.questions.length} aria-label={t("Pitanje")} />
      <h2 id="question-text" ref={questionHeading} tabIndex={-1} className="mt-6 font-display text-[clamp(1.25rem,2.2vw,1.625rem)] font-bold leading-[1.35] text-[#162230]">{question.text}</h2>
      <button type="button" aria-pressed={weights[question.id] === 2} onClick={toggleImportance}
        className={`mt-4 inline-flex min-h-11 min-w-11 cursor-pointer items-center rounded-sm border px-4 py-2.5 text-sm font-semibold transition-colors ${weights[question.id] === 2 ? "border-[#173f73] bg-[#e7edf5] text-[#173f73]" : "border-[#9aa4b0] bg-[#f7f6f1] text-[#162230] hover:border-[#173f73] hover:bg-[#e7edf5] hover:text-[#173f73]"}`}>
        {t("Posebno mi je važno (×2)")}
      </button>
      <div className="mt-6 grid gap-2.5">{data.answerScale.map((choice) => {
        const selected = answers[question.id] === choice.value;
        return <button key={choice.value} type="button" aria-pressed={selected}
          className={`min-h-12 w-full cursor-pointer rounded-sm border px-4 py-3 text-left text-base font-medium leading-snug transition-colors hover:border-[#173f73] hover:bg-[#e7edf5] hover:text-[#173f73] focus-visible:border-[#173f73] focus-visible:bg-[#e7edf5] ${selected ? "border-[#173f73] bg-[#e7edf5] font-semibold text-[#173f73] ring-1 ring-[#173f73]" : "border-[#9aa4b0] bg-white text-[#162230]"}`}
          onClick={() => choose(choice.value)}>{choice.label}</button>;
      })}</div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#d6d3c9] pt-5">
        <button type="button" disabled={currentQuestion === 0} className="min-h-12 min-w-11 cursor-pointer rounded-sm border border-[#9aa4b0] bg-white px-4 py-2.5 text-sm font-semibold text-[#173f73] transition-colors hover:border-[#173f73] hover:bg-[#e7edf5] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#9aa4b0] disabled:hover:bg-white" onClick={() => setCurrentQuestion((index) => index - 1)}>{t("Prethodno pitanje")}</button>
        <button type="button" className="min-h-12 min-w-11 cursor-pointer rounded-sm border border-[#9aa4b0] bg-[#f7f6f1] px-4 py-2.5 text-sm font-semibold text-[#173f73] transition-colors hover:border-[#173f73] hover:bg-[#e7edf5]" onClick={() => choose(null)}>{t("Preskoči / Ne znam")}</button>
      </div>
    </section>}
    {stage === "results" && <Results data={data} answers={answers} weights={weights} onRestart={restart} />}
    <CompassLegend />
  </div>;
}
