import { useId } from "react";
const palette: Record<number, string> = {
  1: "#cb1732",
  2: "#c62a32",
  3: "#8a2a4d",
  4: "#161e2c",
  5: "#2673cb",
  6: "#f6f7fc",
  7: "#e72f47",
  8: "#762744",
  9: "#edf2fd",
  10: "#7f2538",
  11: "#ffc127",
  12: "#6bbfed",
  13: "#235ae2",
  14: "#264cd4",
  15: "#dd1c37",
  16: "#e62c49",
  17: "#e73341",
  18: "#e32638",
  19: "#f5f5fc",
  20: "#1151bf",
  44: "#233fb0",
  57: "#fafafa",
  54: "#ec2638",
  56: "#20a767",
  51: "#d42e44",
  48: "#276ed2",
  41: "#ffd32e",
  52: "#eeeef4",
  47: "#f9f9ff",
  79: "#e71f42",
  92: "#ffda14",
  85: "#242838",
  80: "#eff1fb",
  87: "#171e2b",
  84: "#eceffa",
  88: "#2a985e",
  82: "#79d42f",
  73: "#f2f3fa",
  77: "#2e55d5",
  63: "#da2344",
  65: "#933039",
  62: "#44b3f1",
  70: "#8bd7fc",
  68: "#803eb7",
  71: "#215acc",
  114: "#1e3263",
  98: "#f9faff",
  100: "#eef1fb",
  101: "#d2243a",
  106: "#df2b49",
  99: "#ffce16",
};
const trim: Record<number, string> = {
  44: "#b2114c",
  114: "#e3304c",
  79: "#b0002a",
  77: "#07152e",
  73: "#1c202d",
  63: "#18182c",
  71: "#192036",
  4: "#fff",
  5: "#fff",
  54: "#fff",
  56: "#fff",
  51: "#fff",
  48: "#fff",
  14: "#da2440",
  16: "#fff",
  7: "#fff",
  2: "#191f25",
  99: "#c91229",
};
export function Kit({
  club,
  big = false,
  rank = 1,
}: {
  club: number;
  big?: boolean;
  rank?: number;
}) {
  const key = "kit" + useId().replace(/\W/g, "");
  const base =
    palette[club] ??
    ["#4161e0", "#e43c52", "#2abd97", "#fbbc23", "#508ade"][club % 5];
  const light =
    parseInt(base.slice(1, 3), 16) + parseInt(base.slice(3, 5), 16) > 418;
  const ink = light ? "#1d2845" : "#fff";
  const shape =
    "M-2 52L24 20 71 3Q100 21 129 3L176 20 202 52 179 94 151 81 155 196Q100 208 45 196L49 81 21 94Z";
  const url = (n: string) => "url(#" + key + n + ")";
  return (
    <svg
      className={big ? "jersey" : "shirt"}
      viewBox="-4 0 208 205"
      aria-hidden
    >
      <defs>
        <linearGradient id={key + "a"} x2="1" y2=".28">
          <stop stopColor="#07122c" stopOpacity=".4" />
          <stop offset=".2" stopColor="#fff" stopOpacity=".24" />
          <stop offset=".34" stopColor="#081732" stopOpacity=".11" />
          <stop offset=".62" stopColor="#fff" stopOpacity=".13" />
          <stop offset=".86" stopColor="#182039" stopOpacity=".28" />
          <stop offset="1" stopColor="#030715" stopOpacity=".46" />
        </linearGradient>
        <clipPath id={key + "s"}>
          <path d={shape} />
        </clipPath>
        {big && (
          <pattern
            id={key + "p"}
            width="3"
            height="4"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 1L1.5 2 3 1"
              stroke="#080923"
              fill="none"
              strokeWidth=".5"
              opacity=".24"
            />
          </pattern>
        )}
      </defs>
      <g clipPath={url("s")}>
        <path d={shape} fill={base} />
        {trim[club] && (
          <path
            d="M63 0v210M100 0v210M137 0v210"
            stroke={trim[club]}
            strokeWidth="18"
          />
        )}
        {big && <path d={shape} fill={url("p")} />}
        <path
          fill="#08152a"
          opacity=".22"
          d="M31 25L51 86 54 180 61 121 53 69ZM169 25L149 86 147 178 138 116 146 75ZM7 74L29 45 16 86M190 78L176 43 183 88"
        />
        <path d="M0 76L32 91M168 91L200 76" stroke={ink} strokeWidth="10" />
        <path
          d="M69 4 Q100 45 131 4"
          stroke={ink}
          strokeWidth="8"
          fill="#222c41"
        />
        {big && (
          <g fill={ink} textAnchor="middle" fontWeight="900">
            <path
              d="M34 23L68 10M37 28L70 15M166 23L132 10M163 28L130 15"
              stroke={ink}
              strokeWidth="2.3"
            />
            <text x="100" y="58" fontSize="14" letterSpacing="2">
              RANK
            </text>
            <text
              x="100"
              y="146"
              fontSize="96"
              style={{ fontFamily: "Inter", letterSpacing: "-5px" }}
            >
              {rank}
            </text>
          </g>
        )}
        <path d={shape} fill={url("a")} />
      </g>
      <path
        d={shape}
        stroke="#10172d"
        opacity=".14"
        strokeWidth="3"
        fill="none"
      />
    </svg>
  );
}

export function Chart({
  values,
  big = false,
}: {
  values: number[];
  big?: boolean;
}) {
  const id = "chart" + useId().replace(/\W/g, "");
  const h = big ? 120 : 32,
    w = big ? 480 : 116;
  const min = Math.min(...values),
    max = Math.max(...values);
  const line = values
    .map((v, i) => [
      3 + (i * (w - 6)) / (values.length - 1),
      max === min ? h / 2 : 4 + ((max - v) / (max - min)) * (h - 8),
    ])
    .map((p) => p.join(","))
    .join(" ");
  const color = values.at(-1)! >= values.at(-2)! ? "#009a70" : "#4478df";
  return (
    <svg
      className={big ? "chart" : "spark"}
      viewBox={"0 0 " + w + " " + h}
      aria-label="경기별 가격 추이"
      role="img"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".23" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={"3," + h + " " + line + " " + (w - 3) + "," + h}
        fill={"url(#" + id + ")"}
      />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={big ? 2.6 : 1.9}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
