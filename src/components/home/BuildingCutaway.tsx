// The home page's picture: a 12-unit building cut open, with a countdown ring (the logo's ring)
// on each system. Colors come from the --cut-* values in globals.css, so dark mode is the same
// building at night with its lights on.

import type { ExampleBuilding } from "./example-building";

const FLOORS = [247, 356, 465];
const COLUMNS = [54, 194, 334, 474];
/** Wall colors, floor by floor, so no two neighbors match. */
const WALLS = ["a", "b", "c", "a", "c", "a", "b", "a", "b", "c", "a", "b"];
const SHINGLES = [1, 2, 3, 4].map((i) => ({ y: 92 + i * 28.6, spread: i * 26.4 }));

/** Where each system's badge sits, the spot in the building it points to, and its short label. */
const TAGS: Record<string, { at: [number, number]; to: [number, number]; label: string[]; onGround?: boolean }> = {
  "asphalt-shingle-roof": { at: [300, 40], to: [300, 120], label: ["Roof"] },
  "gas-furnace": { at: [705, 215], to: [601, 315], label: ["Furnace"] },
  "tank-water-heater": { at: [705, 300], to: [575, 330], label: ["Water", "heater"] },
  refrigerator: { at: [705, 385], to: [495, 420], label: ["Fridge"] },
  carpet: { at: [705, 468], to: [560, 461], label: ["Carpet"] },
  "parking-lot-seal-coat": { at: [640, 612], to: [640, 578], label: ["Parking"], onGround: true },
};

const RING = 2 * Math.PI * 26;

/** Years left inside a ring that runs down; a full red ring once it's due. Drawn around 0,0. */
function CountdownBadge({ yearsLeft, lifeLeft }: { yearsLeft: number; lifeLeft: number }) {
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
      <text textAnchor="middle" y="10" fontSize="29" fontWeight="800" fill={due ? "#b8321a" : "#17203a"}>
        {yearsLeft}
      </text>
    </>
  );
}

/** One apartment: window, carpet, fridge, water heater and furnace. */
function Apartment() {
  return (
    <symbol id="cut-apartment" viewBox="0 0 132 100" width="132" height="100">
      <rect x="42" y="16" width="38" height="42" fill="var(--cut-glass)" />
      <path d="M42 58 80 16V58Z" fill="var(--cut-glass-light)" />
      <path d="M61 16V58M42 37H80" stroke="#fff" strokeWidth="3" />
      <rect y="91" width="132" height="9" fill="#d9734f" />
      <rect x="8" y="33" width="25" height="58" rx="3" fill="#fff" stroke="#17203a" strokeWidth="2.5" />
      <path d="M8 53H33M28 40V47M28 59V70" stroke="#17203a" strokeWidth="2.5" />
      <path d="M98 0V42M121 0V44" stroke="#7d8499" strokeWidth="5" />
      <rect x="88" y="42" width="20" height="49" rx="7" fill="#c9502f" />
      <rect x="88" y="42" width="7" height="49" rx="3.5" fill="#e07a52" />
      <rect x="111" y="44" width="19" height="47" fill="#5a6583" />
      <path d="M115 76H126M115 82H126" stroke="#fff" strokeWidth="2.5" />
    </symbol>
  );
}

export default function BuildingCutaway({ building }: { building: ExampleBuilding }) {
  const summary = building.systems.map((s) => `${s.name} ${s.yearsLeft}`).join(", ");
  return (
    <svg
      viewBox="0 0 912 655"
      className="block h-auto w-full overflow-visible"
      role="img"
      aria-label={`Cutaway drawing of a ${building.units}-unit example building. Years left on each system: ${summary}.`}
    >
      <Apartment />
      <circle cx="690" cy="92" r="58" fill="var(--cut-sun)" />

      {/* Ground, wide enough to reach both edges of any screen; the section clips it. */}
      <rect x="-3000" y="571" width="7000" height="100" fill="var(--panel)" />
      <rect x="610" y="571" width="3400" height="14" fill="var(--cut-asphalt)" />

      {/* Roof and chimney */}
      <path d="M18 235 150 92H510L642 235Z" fill="var(--cut-roof)" />
      <path d="M18 235 150 92H196L92 235Z" fill="var(--cut-roof-light)" />
      {SHINGLES.map(({ y, spread }) => (
        <path key={y} d={`M${150 - spread} ${y}H${510 + spread}`} stroke="var(--cut-line)" strokeWidth="3" />
      ))}
      <path d="M440 62H484V132H440Z" fill="#a8371f" />
      <path d="M440 62H454V132H440Z" fill="#c9502f" />
      <path d="M434 54H490V66H434ZM18 231H642V243H18Z" fill="var(--cut-line)" />

      {/* Walls and the 12 apartments */}
      <rect x="36" y="243" width="588" height="328" fill="#a8371f" />
      <rect x="36" y="243" width="14" height="328" fill="#c9502f" />
      {FLOORS.flatMap((y, floor) =>
        COLUMNS.map((x, column) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="132" height="100" fill={`var(--cut-wall-${WALLS[floor * COLUMNS.length + column]})`} />
            <use href="#cut-apartment" x={x} y={y} />
          </g>
        )),
      )}

      {/* Car on the parking lot */}
      <path d="M655 571V545Q655 538 663 537L684 534 700 513H742L760 534 778 538Q785 540 785 548V571Z" fill="#fff" />
      <path d="M692 534 704 519H720V534ZM726 519H739L751 534H726Z" fill="#8fc3dd" />
      <g fill="#17203a" stroke="#fff" strokeWidth="3">
        <circle cx="685" cy="571" r="12" />
        <circle cx="756" cy="571" r="12" />
      </g>

      {building.systems.map((s) => {
        const tag = TAGS[s.slug];
        if (!tag) return null;
        const [x, y] = tag.at;
        return (
          <g key={s.slug}>
            <path d={`M${x} ${y}L${tag.to.join(" ")}`} stroke="var(--cut-pointer)" strokeWidth="3" />
            <circle cx={tag.to[0]} cy={tag.to[1]} r="5" fill="var(--cut-pointer)" />
            <g transform={`translate(${x} ${y})`}>
              <CountdownBadge yearsLeft={s.yearsLeft} lifeLeft={s.lifeLeft} />
              {/* Bigger on phones, where the drawing shrinks to under half size. */}
              <text
                className="text-[33px] sm:text-[25px]"
                fontWeight="700"
                fill={tag.onGround ? "#fff" : "var(--on-ground)"}
                y={tag.label.length > 1 ? -3 : 9}
              >
                {tag.label.map((line, i) => (
                  <tspan key={line} x="42" dy={i === 0 ? 0 : "0.95em"}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
