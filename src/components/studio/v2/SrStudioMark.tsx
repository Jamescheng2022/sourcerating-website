// The SR Studio mark: a graphite rounded square, a bold "SR" in daylight white, a cobalt full stop
// on the R and a thin oak rule underneath. Pure vector, no bitmap, so it stays sharp at any size
// (favicon to retina top bar). The same artwork is the favicon: public/brand/sr-studio-mark.svg.
export const SR_MARK_COLORS = { graphite: "#18202A", daylight: "#F6F4EF", cobalt: "#1D5FD6", oak: "#B69268" } as const;

export function SrStudioMark({ size = 32, className }: { size?: number; className?: string }) {
  const { graphite, daylight, cobalt, oak } = SR_MARK_COLORS;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill={graphite} />
      <path d="M23 19.5V18.5Q23 15 19.5 15H16.5Q13 15 13 18.5V22.5Q13 26.5 17 26.5H19Q23 26.5 23 30.5V34.5Q23 38 19.5 38H16.5Q13 38 13 34.5V34" fill="none" stroke={daylight} strokeWidth="6" strokeLinejoin="round" />
      <path d="M33 12V41M33 15H38.5Q43 15 43 20.75Q43 26.5 38.5 26.5H33" fill="none" stroke={daylight} strokeWidth="6" strokeLinejoin="round" />
      <path d="M35.5 25H41L46 41H39.6Z" fill={daylight} />
      <circle cx="52" cy="38" r="3.2" fill={cobalt} />
      <rect x="10" y="48.5" width="45.4" height="3.2" rx="1.6" fill={oak} />
    </svg>
  );
}
