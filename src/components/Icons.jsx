export function ArrowIcon({ direction = "external", className = "h-4 w-4" }) {
  const paths = {
    external: "M7 17 17 7M8 7h9v9",
    right: "M4 12h15m-7-7 7 7-7 7",
    left: "M20 12H5m7-7-7 7 7 7",
  };

  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[direction]} />
    </svg>
  );
}

