import { useLanguage } from "../i18n/language.jsx";
import { ArrowIcon } from "./Icons.jsx";

export function SourceLink({ url, label, date }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1 gap-y-1">
      <a className="inline-flex min-h-8 items-center gap-1 font-semibold text-[#143c70] underline-offset-4 hover:underline" href={url} lang="bs" target="_blank" rel="noreferrer">
        {label} <ArrowIcon className="h-3.5 w-3.5 shrink-0" />
      </a>
      {date && <span className="text-xs text-[#586574]">{date}</span>}
    </span>
  );
}

export default function SourceList({ sourceIds, sources }) {
  const { t } = useLanguage();
  return (
    <div className="mt-4 border-t border-[#e2e7ed] pt-3 text-sm leading-6 text-[#586574]">
      <strong className="mr-1 text-[#39495a]">{t("Izvori i datumi:")}</strong>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
        {sourceIds.map((id) => {
          const source = sources[id];
          return <SourceLink key={id} url={source.url} label={source.label} date={source.date} />;
        })}
      </div>
    </div>
  );
}
