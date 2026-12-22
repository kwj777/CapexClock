// The logo's countdown ring with years left inside: on the home page building and beside each
// component in the calculator.

const RING = 2 * Math.PI * 26;

/** Years left inside a ring that runs down; a full red ring once it's due. SVG, drawn around 0,0. */
export function CountdownBadge({ yearsLeft, lifeLeft }: { yearsLeft: number; lifeLeft: number }) {
  const due = yearsLeft === 0;
  return (
    <>
      <circle r="32" fill="#fff" />
      <circle r="26" fill="none" stroke={due ? "#b8321a" : "#dfe2ea"} strokeWidth="7" />
      {!due && (
        <circle
          r="26"
          fill="none"
          stroke="#e08e00"
          strokeWidth="7"
          strokeDasharray={`${(RING * Math.max(lifeLeft, 0.06)).toFixed(1)} ${RING.toFixed(1)}`}
          transform="rotate(-90)"
        />
      )}
      <text textAnchor="middle" y={yearsLeft > 99 ? 7 : 10} fontSize={yearsLeft > 99 ? 20 : 29} fontWeight="800" fill={due ? "#b8321a" : "#17203a"}>
        {yearsLeft}
      </text>
    </>
  );
}

/** The badge on its own. An empty ring stands for a component the forecast can't place yet. */
export default function CountdownRing({ status }: { status: { yearsLeft: number; lifeLeft: number } | null }) {
  return (
    <svg viewBox="-32 -32 64 64" className="size-12 shrink-0 sm:size-14" aria-hidden="true">
      {status ? (
        <CountdownBadge {...status} />
      ) : (
        <circle r="26" fill="none" stroke="var(--field)" strokeWidth="4" strokeDasharray="6 7.6" />
      )}
    </svg>
  );
}
