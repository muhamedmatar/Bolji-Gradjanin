import { useState } from "react";
import { ArrowIcon } from "../components/Icons.jsx";
import { SourceLink } from "../components/SourceList.jsx";

function userPosition(questions, answers, axis) {
  const relevant = questions.map((question, index) => ({ question, answer: answers[index] })).filter((item) => item.answer !== null && item.question.axis === axis);
  if (!relevant.length) return 0;
  return relevant.reduce((sum, item) => sum + item.answer * item.question.direction, 0) / relevant.length;
}

function PartyChart({ parties, position }) {
  const left = 64, top = 35, width = 420, height = 300;
  const point = (x, y) => ({ x: left + ((x + 2) / 4) * width, y: top + ((2 - y) / 4) * height });
  const self = point(position.x, position.y);
  return <div className="overflow-x-auto rounded-lg border border-[#d5dde6] bg-white p-3 sm:p-5">
    <svg className="mx-auto block min-w-[560px] max-w-full" viewBox="0 0 560 410" role="img" aria-labelledby="chart-title chart-description">
      <title id="chart-title">Politički kompas: procijenjene pozicije stranaka i vaš rezultat</title><desc id="chart-description">Horizontalna osa prikazuje ekonomsku ulogu države od više javnih usluga do veće uloge tržišta. Vertikalna osa prikazuje predstavljanje od kolektivnog predstavljanja naroda do jednakih građanskih prava.</desc>
      {[0, 1, 2, 3, 4].map((tick) => <g key={tick}><line x1={left + tick * width / 4} y1={top} x2={left + tick * width / 4} y2={top + height} stroke={tick === 2 ? "#8795a5" : "#e1e6ec"} /><line x1={left} y1={top + tick * height / 4} x2={left + width} y2={top + tick * height / 4} stroke={tick === 2 ? "#8795a5" : "#e1e6ec"} /></g>)}
      <text x="64" y="19" fontSize="11" fill="#465567">Više javnih usluga i ulaganja</text><text x="484" y="19" textAnchor="end" fontSize="11" fill="#465567">Veća uloga tržišta</text>
      <text x="274" y="393" textAnchor="middle" fontSize="12" fontWeight="700" fill="#26384c">Ekonomska uloga države</text>
      <text x="8" y="43" fontSize="10" fill="#465567">Jednaka</text><text x="8" y="56" fontSize="10" fill="#465567">građanska</text><text x="8" y="69" fontSize="10" fill="#465567">prava</text>
      <text x="8" y="304" fontSize="10" fill="#465567">Kolektivno</text><text x="8" y="317" fontSize="10" fill="#465567">predstavljanje</text><text x="8" y="330" fontSize="10" fill="#465567">naroda</text>
      {parties.map((party) => { const p = point(party.x, party.y); return <g key={party.shortName}><circle cx={p.x} cy={p.y} r="6" fill="#174987" stroke="white" strokeWidth="2" /><text x={p.x + 8} y={p.y - 8} fontSize="10" fontWeight="700" fill="#26384c">{party.shortName}</text></g>; })}
      <circle cx={self.x} cy={self.y} r="8" fill="#c99c20" stroke="#26384c" strokeWidth="2" /><text x={self.x + 11} y={self.y + 17} fontSize="11" fontWeight="700" fill="#26384c">Ti</text>
    </svg>
  </div>;
}

function Results({ data, trackerData, answers, onRestart }) {
  const position = { x: userPosition(data.questions, answers, "economy"), y: userPosition(data.questions, answers, "representation") };
  const matches = data.parties.map((party) => ({ ...party, distance: Math.hypot(party.x - position.x, party.y - position.y) })).sort((a, b) => a.distance - b.distance).slice(0, 3);
  const maxDistance = Math.hypot(4, 4);
  const trackerParty = (party) => trackerData.parties.find((tracked) => tracked.name.includes(party.shortName) || tracked.name === party.name);
  return <>
    <section className="mb-8 rounded-lg border border-[#d5dde6] bg-white p-5 sm:p-7" aria-labelledby="matches-title">
      <p className="text-xs font-bold tracking-[0.12em] text-[#3f5877]">REZULTAT POREĐENJA</p><h2 id="matches-title" className="mt-2 text-2xl font-bold text-[#173f73]">Tri najbliže programske tačke</h2>
      <p className="mt-2 text-sm leading-6 text-[#465567]">Blizina se računa prema odgovorima na osi kviza. Ne predstavlja preporuku niti vjerovatnoću da ćete se slagati sa strankom.</p>
      <div className="mt-5 grid gap-3 md:grid-cols-3">{matches.map((party, index) => {
        const closeness = Math.max(0, Math.round((1 - party.distance / maxDistance) * 100));
        const tracked = trackerParty(party);
        const fulfilled = tracked ? tracked.statuses.fulfilled + tracked.statuses.mostly : 0;
        const efficiency = tracked ? `${(fulfilled / tracked.promises * 100).toFixed(1).replace(".", ",")}%` : "Nema uporedivog rezultata";
        return <article key={party.shortName} className="rounded-md border border-[#d5dde6] p-4"><p className="text-xs font-bold text-[#3f5877]">{index + 1}. NAJBLIŽA TAČKA</p><h3 className="mt-2 text-lg font-bold">{party.name}</h3><p className="mt-2 text-3xl font-bold text-[#174987]">{closeness}%</p><p className="text-sm text-[#465567]">matematička blizina odgovora</p><p className="mt-4 border-t border-[#e1e6ec] pt-3 text-sm leading-6 text-[#465567]"><strong>Odvojeni podatak — praćena obećanja:</strong> {efficiency}{tracked && <> ({fulfilled} od {tracked.promises}; Vijeće ministara BiH, mandat {trackerData.period})</>}</p><p className="mt-3 text-sm leading-6 text-[#465567]">{party.basis}</p>{party.confidence && <p className="mt-2 text-sm leading-6 text-[#465567]"><strong>Ograničenje:</strong> {party.confidence}</p>}<div className="mt-3 grid gap-1">{party.sources.map((source) => <SourceLink key={source.url} {...source} />)}</div></article>;
      })}</div>
    </section>
    <h2 className="mb-3 text-2xl font-bold">Gdje su tačke na kompasu?</h2><p className="mb-4 text-sm leading-6 text-[#465567]">Osa lijevo–desno prikazuje ekonomsku ulogu države. Osa dolje–gore prikazuje kolektivno predstavljanje naspram jednakih građanskih prava. Položaji stranaka su procjene iz njihovih javnih programa.</p>
    <PartyChart parties={data.parties} position={position} />
    <details className="mt-5 rounded-lg border border-[#d5dde6] bg-white p-4"><summary className="min-h-11 cursor-pointer py-2 font-bold text-[#173f73]">Kako čitati graf i ograničenja kviza</summary><p className="mt-3 text-sm leading-6 text-[#465567]">{data.methodNote}</p><p className="mt-2 text-sm leading-6 text-[#465567]">Odgovori se prosječe po osama, a najbliže tačke se računaju euklidskom udaljenošću. Podudaranje je samo ilustracija; sadržaj zavisi od odabranih pitanja i pronađenih programskih izvora. Nije potpuna mjera stranke niti savjet za glasanje.</p></details>
    <button className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-md border border-[#173f73] bg-white px-5 font-bold text-[#173f73] hover:bg-[#edf2f8]" type="button" onClick={onRestart}>Ponovi kviz <ArrowIcon direction="left" className="h-4 w-4" /></button>
  </>;
}

export default function PoliticalCompassPage({ data, trackerData }) {
  const [stage, setStage] = useState("intro");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState(() => data.questions.map(() => null));
  const question = data.questions[currentQuestion];
  function start() { setAnswers(data.questions.map(() => null)); setCurrentQuestion(0); setStage("questions"); }
  function choose(value) { setAnswers((previous) => previous.map((answer, index) => index === currentQuestion ? value : answer)); }
  function restart() { setAnswers(data.questions.map(() => null)); setCurrentQuestion(0); setStage("intro"); }

  return <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-[7vw] sm:py-14">
    <header className="mb-8 max-w-4xl"><p className="text-xs font-bold tracking-[0.13em] text-[#3f5877]">PROMIŠLJENO POREĐENJE, BEZ PREPORUKE</p><h1 id="quiz-title" className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Politički <em className="not-italic text-[#174987]">kompas</em></h1><p className="mt-4 text-base leading-7 text-[#465567]">Odgovori na pitanja o javnim politikama i uporedi svoj okvirni rezultat s javno objavljenim programima stranaka.</p></header>
    {stage === "intro" && <section className="max-w-3xl rounded-lg border border-[#d5dde6] bg-white p-5 sm:p-7"><h2 className="text-2xl font-bold text-[#173f73]">Kako kviz radi</h2><p className="mt-3 text-sm leading-6 text-[#465567]">Kviz ima {data.questions.length} pitanja o ekonomskoj ulozi države i političkom predstavljanju. Odgovori se prosječe po dvije ose, a zatim se porede s procijenjenim tačkama stranaka.</p><p className="mt-3 text-sm leading-6 text-[#465567]">Odgovori ostaju samo u ovoj stranici i ne šalju se na server. Kviz ne govori za koga da glasate.</p><button className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-md border-0 bg-[#173f73] px-5 font-bold text-white hover:bg-[#102f59]" type="button" onClick={start}>Počni kviz <ArrowIcon direction="right" /></button></section>}
    {stage === "questions" && <section className="max-w-3xl rounded-lg border border-[#d5dde6] bg-white p-5 sm:p-7" aria-labelledby="question-text"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold text-[#3f5877]">Pitanje {currentQuestion + 1} od {data.questions.length}</p><p className="text-sm text-[#586574]">{data.axes[question.axis].name}</p></div><progress className="quiz-progress mt-3 block h-3 w-full" value={currentQuestion + 1} max={data.questions.length} aria-label={`Pitanje ${currentQuestion + 1} od ${data.questions.length}`} /><h2 id="question-text" className="mt-6 text-xl font-bold leading-8">{question.text}</h2><div className="mt-5 grid gap-2">{data.answerScale.map((choice) => { const selected = answers[currentQuestion] === choice.value; return <button key={choice.value} type="button" aria-pressed={selected} className={`min-h-12 rounded-md border px-4 py-3 text-left text-sm font-semibold ${selected ? "border-[#173f73] bg-[#e8eef6] text-[#173f73] ring-2 ring-[#173f73]" : "border-[#b8c3d0] bg-white text-[#26384c] hover:bg-[#f3f6f9]"}`} onClick={() => choose(choice.value)}>{choice.label}{selected && <span className="sr-only"> — odabrano</span>}</button>; })}</div><div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-[#e1e6ec] pt-4"><button type="button" disabled={currentQuestion === 0} className="min-h-12 rounded-md border border-[#9eacbc] bg-white px-4 font-bold text-[#173f73] disabled:cursor-not-allowed disabled:opacity-50" onClick={() => setCurrentQuestion((index) => index - 1)}>Prethodno pitanje</button><button type="button" disabled={answers[currentQuestion] === null} className="min-h-12 rounded-md border-0 bg-[#173f73] px-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50" onClick={() => currentQuestion === data.questions.length - 1 ? setStage("results") : setCurrentQuestion((index) => index + 1)}>{currentQuestion === data.questions.length - 1 ? "Prikaži rezultat" : "Sljedeće pitanje"}</button></div></section>}
    {stage === "results" && <Results data={data} trackerData={trackerData} answers={answers} onRestart={restart} />}
    <p className="mt-6 text-sm leading-6 text-[#465567]">Izvori programa, datumi provjere i procjene koordinata nalaze se uz pojedinačne stranke i u opisu metode.</p>
  </div>;
}
