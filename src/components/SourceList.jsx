import { useLanguage } from "../i18n/language.jsx";
import { ArrowIcon } from "./Icons.jsx";

export function SourceLink({ url, label, date }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5">
      <a
        className="inline-flex min-h-11 min-w-11 items-center gap-1 py-1.5 font-semibold text-[#173f73] decoration-[#173f73]/50 underline-offset-4 transition-colors hover:text-[#102d54] hover:underline"
        href={url}
        lang="bs"
        target="_blank"
        rel="noreferrer"
      >
        {label} <ArrowIcon className="h-3.5 w-3.5 shrink-0" />
      </a>
      {date && <span className="font-mono text-xs text-[#465464]">{date}</span>}
    </span>
  );
}

export default function SourceList({ sourceIds, sources }) {
  const { t } = useLanguage();
  return (
    <div className="mt-4 border-t border-[#d6d3c9] pt-3 text-sm leading-6 text-[#465464]">
      <strong className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#465464]">{t("Izvori i datumi:")}</strong>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5">
        {sourceIds.map((id) => {
          const source = sources[id];
          return <SourceLink key={id} url={source.url} label={source.label} date={source.date} />;
        })}
      </div>
    </div>
  );
}
