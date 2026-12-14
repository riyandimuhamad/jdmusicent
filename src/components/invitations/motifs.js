import React from "react";

/** Round trig results so server and client render identical SVG attributes. */
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Ornament library for the invitation themes.
 *
 * Every emblem is drawn in a 200 x 120 box and coloured through CSS
 * variables (--accent, --accent2), so the same drawing works on any palette.
 * Patterns are small SVG tiles returned as CSS background-image values.
 */

const A = "var(--accent)";
const B = "var(--accent2)";

const stroke = (w = 1.5, o = 1) => ({ fill: "none", stroke: A, strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round", opacity: o });
const fill = (o = 1, c = A) => ({ fill: c, opacity: o });

/** Draws children plus a mirrored copy around x = 100. */
const Mirror = ({ children }) => (
  <>
    {children}
    <g transform="translate(200 0) scale(-1 1)">{children}</g>
  </>
);

const Flower = ({ x, y, r = 4, petals = 5, color = A, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    {Array.from({ length: petals }).map((_, i) => (
      <ellipse key={i} cx="0" cy={-r} rx={r * 0.55} ry={r} fill={color} transform={`rotate(${(360 / petals) * i})`} />
    ))}
    <circle r={r * 0.45} fill="var(--bg)" />
  </g>
);

const Star4 = ({ x, y, r = 4, color = A, o = 1 }) => (
  <path
    d={`M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`}
    fill={color}
    opacity={o}
  />
);

const Leaf = ({ x, y, len = 14, w = 5, rot = 0, color = A, o = 1, outline = false }) => (
  <path
    d={`M0 0 Q${w} ${-len / 2} 0 ${-len} Q${-w} ${-len / 2} 0 0Z`}
    transform={`translate(${x} ${y}) rotate(${rot})`}
    fill={outline ? "none" : color}
    stroke={outline ? color : "none"}
    strokeWidth={outline ? 1.2 : 0}
    opacity={o}
  />
);

const Diamond = ({ x, y, r, ...p }) => <path d={`M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y}Z`} {...p} />;

/* ----------------------------------------------------------------- Emblems */

const EMBLEMS = {
  /* Siger Sunda: tiered crown with melati blossoms */
  siger: () => (
    <>
      <path d="M44 96 L54 62 L68 74 L80 42 L92 60 L100 16 L108 60 L120 42 L132 74 L146 62 L156 96" {...stroke(1.6)} />
      <path d="M56 92 L63 72 L72 80 L82 56 L92 70 L100 38 L108 70 L118 56 L128 80 L137 72 L144 92" {...stroke(1, 0.6)} />
      <path d="M40 96 Q100 84 160 96 L160 104 Q100 92 40 104Z" {...fill(0.9)} />
      <path d="M48 108 Q100 98 152 108" {...stroke(1, 0.5)} />
      {[[100, 14, 5], [80, 40, 3.5], [120, 40, 3.5], [54, 60, 3], [146, 60, 3]].map(([x, y, r], i) => (
        <Flower key={i} x={x} y={y} r={r} color={B} />
      ))}
      <circle cx="100" cy="72" r="5" {...fill(0.9)} />
      <circle cx="100" cy="72" r="9" {...stroke(1, 0.5)} />
    </>
  ),

  /* Megamendung: layered clouds of Cirebon batik */
  megamendung: () => {
    const cloud = "M28 96 C26 74 48 64 62 74 C66 52 92 46 104 62 C114 42 144 46 148 70 C166 62 180 78 174 96Z";
    return (
      <>
        {[1, 0.78, 0.56, 0.34].map((s, i) => (
          <path
            key={s}
            d={cloud}
            transform={`translate(${100 - 100 * s} ${96 - 96 * s}) scale(${s})`}
            fill={i % 2 ? B : A}
            fillOpacity={i % 2 ? 0.85 : 0.18 + i * 0.12}
            stroke={A}
            strokeWidth={1.4 / s}
          />
        ))}
        <path d="M60 104 Q100 112 140 104" {...stroke(1.2, 0.6)} />
      </>
    );
  },

  /* Menara Banten: tiered tower of the Great Mosque */
  menara: () => (
    <>
      <path d="M100 8 L100 18" {...stroke(1.4)} />
      <circle cx="100" cy="21" r="3" {...fill()} />
      <path d="M88 40 Q100 20 112 40Z" {...fill(0.9)} />
      <path d="M84 40 H116 L113 58 H87Z" {...stroke(1.4)} />
      <path d="M80 58 H120 L117 78 H83Z" {...stroke(1.4)} />
      <path d="M74 78 H126 L122 104 H78Z" {...stroke(1.6)} />
      <path d="M95 104 V92 Q100 86 105 92 V104" {...stroke(1.2)} />
      {[90, 100, 110].map((x) => (
        <rect key={x} x={x - 2} y="64" width="4" height="8" rx="2" {...fill(0.7)} />
      ))}
      <path d="M40 104 H160" {...stroke(1.6)} />
      <Mirror>
        <path d="M44 104 V86 H62 V104" {...stroke(1.2, 0.6)} />
        <path d="M44 86 L53 76 L62 86" {...stroke(1.2, 0.6)} />
      </Mirror>
    </>
  ),

  /* Kujang flanked by leaves: Galuh Pasundan */
  kujang: () => (
    <>
      <path d="M100 12 C114 30 118 52 106 68 C113 72 113 80 105 84 V104 H95 V84 C86 78 90 70 96 66 C84 52 88 28 100 12Z" {...fill(0.18)} stroke={A} strokeWidth="1.5" />
      {[34, 46, 58].map((y) => (
        <circle key={y} cx="101" cy={y} r="2.4" fill="var(--bg)" stroke={A} strokeWidth="1" />
      ))}
      <path d="M86 104 H114" {...stroke(2)} />
      <Mirror>
        <Leaf x={82} y={96} len={34} w={9} rot={-58} color={B} o={0.9} />
        <Leaf x={78} y={100} len={26} w={7} rot={-80} color={B} o={0.6} />
        <path d="M82 96 Q62 84 52 66" {...stroke(1, 0.7)} />
        <circle cx="50" cy="62" r="3" {...fill(0.8)} />
      </Mirror>
    </>
  ),

  /* Gunungan / Kayon of the wayang stage */
  gunungan: () => (
    <>
      <path d="M100 6 C124 34 152 66 150 104 H50 C48 66 76 34 100 6Z" {...fill(0.14)} stroke={A} strokeWidth="1.6" />
      <path d="M100 18 C118 40 138 68 138 98 H62 C62 68 82 40 100 18Z" {...stroke(1, 0.6)} />
      <path d="M100 98 V30" {...stroke(1.4)} />
      {[42, 56, 70].map((y, i) => (
        <Mirror key={y}>
          <path d={`M100 ${y} Q${84 - i * 4} ${y - 2} ${78 - i * 6} ${y + 10}`} {...stroke(1.1, 0.85)} />
          <circle cx={78 - i * 6} cy={y + 10} r="2.2" {...fill(0.8, B)} />
        </Mirror>
      ))}
      <path d="M88 104 V86 H112 V104" {...stroke(1.3)} />
      <path d="M86 86 L100 76 L114 86" {...stroke(1.3)} />
      <path d="M40 108 H160" {...stroke(1, 0.5)} />
    </>
  ),

  /* Candi Bentar: Balinese split gate */
  candi: () => (
    <>
      <Mirror>
        <path d="M44 104 V84 H52 V68 H60 V52 H68 V38 H76 V26 H82 L86 104Z" {...fill(0.16)} stroke={A} strokeWidth="1.5" />
        <path d="M76 26 L79 14 L82 26" {...stroke(1.2)} />
        <path d="M52 84 H86 M60 68 H85 M68 52 H84" {...stroke(0.9, 0.6)} />
        <Flower x={64} y={92} r={3.2} color={B} />
      </Mirror>
      <circle cx="100" cy="44" r="10" {...stroke(1.3)} />
      <Flower x={100} y={44} r={5.5} petals={8} color={B} />
      <path d="M90 104 H110 M92 98 H108 M94 92 H106" {...stroke(1.1, 0.7)} />
      <path d="M30 108 H170" {...stroke(1.2, 0.6)} />
    </>
  ),

  /* Gonjong: horned roof of the Rumah Gadang */
  gonjong: () => (
    <>
      <path d="M14 40 Q30 76 58 46 Q78 78 100 24 Q122 78 142 46 Q170 76 186 40" {...stroke(2.2)} />
      <path d="M22 52 Q34 74 58 56 Q80 80 100 40 Q120 80 142 56 Q166 74 178 52" {...stroke(1, 0.5)} />
      <path d="M36 66 H164 L156 104 H44Z" {...fill(0.14)} stroke={A} strokeWidth="1.4" />
      {[60, 80, 100, 120, 140].map((x) => (
        <rect key={x} x={x - 5} y="74" width="10" height="16" rx="1" {...stroke(1, 0.8)} />
      ))}
      <path d="M44 96 H156" {...stroke(1, 0.6)} />
      {[14, 58, 100, 142, 186].map((x, i) => (
        <circle key={x} cx={x} cy={[40, 46, 24, 46, 40][i]} r="2.6" {...fill()} />
      ))}
    </>
  ),

  /* Rumah Bolon roof with gorga spirals */
  gorga: () => (
    <>
      <path d="M26 24 Q100 74 174 24 L150 66 H50Z" {...fill(0.16)} stroke={A} strokeWidth="1.6" />
      <path d="M50 66 H150 V100 H50Z" {...stroke(1.4)} />
      {[70, 100, 130].map((x) => (
        <g key={x}>
          <path d={`M${x} 83 m-9 0 a9 9 0 1 1 9 9 a6 6 0 1 1 -6 -6 a3 3 0 1 1 3 3`} {...stroke(1.2)} />
        </g>
      ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M${52 + i * 10} 100 l5 -6 l5 6`} fill={B} opacity="0.85" />
      ))}
      <path d="M40 108 H160" stroke={B} strokeWidth="3" opacity="0.9" />
      <path d="M40 113 H160" {...stroke(1, 0.6)} />
    </>
  ),

  /* Walasuji: bamboo lattice of Bugis ceremonies */
  walasuji: () => (
    <>
      {[46, 36, 26, 16].map((r, i) => (
        <Diamond key={r} x={100} y={60} r={r} fill={i === 3 ? A : "none"} fillOpacity="0.9" stroke={i % 2 ? B : A} strokeWidth="1.4" />
      ))}
      <path d="M77 37 L123 83 M123 37 L77 83" {...stroke(0.9, 0.5)} />
      <Mirror>
        <Diamond x={40} y={60} r={10} fill="none" stroke={A} strokeWidth="1.2" />
        <Diamond x={40} y={60} r={4} fill={B} />
        <path d="M50 60 H54 M26 60 H30" {...stroke(1)} />
      </Mirror>
    </>
  ),

  /* Dayak aso: mirrored hooks */
  dayak: () => (
    <>
      <Mirror>
        <path d="M100 60 C86 60 78 36 60 36 C44 36 40 54 52 60 C60 64 66 56 60 51" {...stroke(2.2)} />
        <path d="M100 60 C86 60 78 84 60 84 C44 84 40 66 52 60" {...stroke(2.2)} />
        <path d="M60 36 L48 22 M60 84 L48 98" {...stroke(1.6)} />
        <path d="M44 22 L52 22 L48 14Z M44 98 L52 98 L48 106Z" {...fill()} />
        <circle cx="30" cy="60" r="3" {...fill(0.9, B)} />
      </Mirror>
      <Diamond x={100} y={60} r={12} fill={A} />
      <Diamond x={100} y={60} r={5} fill="var(--bg)" />
    </>
  ),

  /* Songket star of Palembang */
  songket: () => (
    <>
      <Diamond x={100} y={60} r={50} fill="none" stroke={A} strokeWidth="1.4" />
      <Diamond x={100} y={60} r={42} fill="none" stroke={A} strokeWidth="0.8" opacity="0.6" />
      <rect x="78" y="38" width="44" height="44" {...fill(0.2)} stroke={A} strokeWidth="1.2" />
      <rect x="78" y="38" width="44" height="44" transform="rotate(45 100 60)" {...fill(0.2)} stroke={A} strokeWidth="1.2" />
      <Flower x={100} y={60} r={8} petals={8} color={B} />
      <Mirror>
        <Diamond x={34} y={60} r={8} fill={A} />
        <Diamond x={18} y={60} r={4} fill={B} />
      </Mirror>
    </>
  ),

  /* Betawi: gigi balang trim with kembang kelapa */
  betawi: () => (
    <>
      <path d="M30 88 H170" {...stroke(1.6)} />
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={i} d={`M${30 + i * 10} 88 l5 12 l5 -12`} fill={i % 2 ? B : A} opacity="0.9" />
      ))}
      <path d="M100 86 V46" {...stroke(1.4)} />
      <Flower x={100} y={36} r={11} petals={8} color={A} />
      <circle cx="100" cy="36" r="3.4" fill={B} />
      <Mirror>
        <path d="M100 62 Q80 52 66 58" {...stroke(1.2)} />
        <Flower x={64} y={58} r={6} petals={6} color={B} />
        <Leaf x={86} y={76} len={20} w={6} rot={-60} color={B} />
      </Mirror>
    </>
  ),

  /* Maluku: shell and pearl over the sea */
  mutiara: () => (
    <>
      <path d="M60 78 Q100 4 140 78Z" {...fill(0.16)} stroke={A} strokeWidth="1.5" />
      {[-30, -15, 0, 15, 30].map((a) => (
        <path key={a} d="M100 78 L100 26" transform={`rotate(${a} 100 78)`} {...stroke(1, 0.7)} />
      ))}
      <path d="M92 78 Q100 88 108 78" {...stroke(1.4)} />
      <circle cx="100" cy="66" r="8" fill="var(--bg)" stroke={A} strokeWidth="1.2" />
      <circle cx="97" cy="63" r="2.5" fill={A} opacity="0.6" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M30 ${92 + i * 8} q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0`} stroke={i === 1 ? B : A} strokeWidth="1.3" fill="none" opacity={1 - i * 0.25} />
      ))}
    </>
  ),

  /* NTT: hooked ikat diamonds */
  ikat: () => (
    <>
      {[[100, 60, 30], [52, 60, 18], [148, 60, 18], [20, 60, 8], [180, 60, 8]].map(([x, y, r], i) => (
        <g key={i}>
          <Diamond x={x} y={y} r={r} fill={i === 0 ? A : B} fillOpacity={i === 0 ? 0.2 : 0.85} stroke={A} strokeWidth="1.4" />
          {r > 10 && <Diamond x={x} y={y} r={r * 0.45} fill={A} />}
          {r > 10 &&
            [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy], k) => (
              <path
                key={k}
                d={`M${x + dx * r} ${y + dy * r} l${dx * 6 + dy * 4} ${dy * 6 - dx * 4}`}
                {...stroke(1.4)}
              />
            ))}
        </g>
      ))}
      <path d="M10 96 H190 M10 24 H190" stroke={B} strokeWidth="2" strokeDasharray="6 4" opacity="0.8" />
    </>
  ),

  /* Asmat: carved shield with spirals */
  asmat: () => (
    <>
      <path d="M100 6 C128 6 136 30 134 60 C132 92 118 114 100 114 C82 114 68 92 66 60 C64 30 72 6 100 6Z" {...fill(0.14)} stroke={A} strokeWidth="1.6" />
      {[30, 60, 90].map((y) => (
        <g key={y}>
          <path d={`M84 ${y} c0 -8 12 -8 12 0 s12 8 12 0`} {...stroke(1.6)} />
          <path d={`M74 ${y + 13} H126`} {...stroke(0.9, 0.5)} />
        </g>
      ))}
      <Mirror>
        <path d="M58 60 c-10 0 -10 -12 -2 -14 c8 -2 8 8 2 8" {...stroke(1.4)} />
        <path d="M40 60 H52" {...stroke(1.2, 0.6)} />
        <circle cx="34" cy="60" r="3" {...fill(0.9, B)} />
      </Mirror>
    </>
  ),

  /* Modern minimalist */
  line: () => (
    <>
      <path d="M30 60 H86 M114 60 H170" {...stroke(1)} />
      <Diamond x={100} y={60} r={6} fill="none" stroke={A} strokeWidth="1.2" />
      <circle cx="100" cy="60" r="1.6" {...fill()} />
    </>
  ),

  /* Rustic eucalyptus sprigs */
  eucalyptus: () => (
    <>
      <Mirror>
        <path d="M100 92 Q70 84 40 56" {...stroke(1.3)} />
        {[[86, 86, 8], [74, 78, 9], [62, 69, 9], [52, 61, 8], [44, 54, 6]].map(([x, y, r], i) => (
          <g key={i}>
            <circle cx={x} cy={y - 7} r={r * 0.62} fill={B} opacity="0.75" />
            <circle cx={x - 4} cy={y + 6} r={r * 0.55} fill={A} opacity="0.35" />
          </g>
        ))}
      </Mirror>
      <circle cx="100" cy="92" r="4" {...fill()} />
    </>
  ),

  /* Monogram frame: initials are drawn by the caller */
  monogram: ({ initials }) => (
    <>
      <circle cx="100" cy="60" r="44" {...stroke(1)} />
      <circle cx="100" cy="60" r="38" {...stroke(0.6, 0.6)} />
      <Diamond x={100} y={16} r={4} fill={A} />
      <Diamond x={100} y={104} r={4} fill={A} />
      <path d="M20 60 H52 M148 60 H180" {...stroke(0.8, 0.7)} />
      {initials && (
        <text x="100" y="70" textAnchor="middle" fontSize="28" fill={A} style={{ fontFamily: "var(--font-heading)", letterSpacing: "2px" }}>
          {initials}
        </text>
      )}
    </>
  ),

  /* Blush peony */
  peony: () => (
    <>
      <Mirror>
        <Leaf x={86} y={74} len={34} w={10} rot={-70} color={B} o={0.9} />
        <Leaf x={80} y={82} len={24} w={7} rot={-100} color={A} o={0.4} />
        <circle cx="52" cy="70" r="7" fill={B} opacity="0.7" />
        <circle cx="52" cy="70" r="3" fill={A} opacity="0.5" />
      </Mirror>
      {Array.from({ length: 10 }).map((_, i) => (
        <ellipse key={i} cx="100" cy="44" rx="11" ry="22" fill={B} stroke={A} strokeWidth="0.8" transform={`rotate(${i * 36} 100 66)`} opacity="0.95" />
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <ellipse key={i} cx="100" cy="54" rx="8" ry="13" fill={A} opacity="0.35" transform={`rotate(${i * 51} 100 66)`} />
      ))}
      <circle cx="100" cy="66" r="7" fill={A} opacity="0.9" />
    </>
  ),

  /* Royal laurel crest */
  crest: () => (
    <>
      <Mirror>
        <path d="M100 104 Q56 100 52 44" {...stroke(1.3)} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const t = i / 6;
          const x = 98 - 44 * t - 6 * t * t;
          const y = 102 - 56 * t * t - 8 * t;
          return <Leaf key={i} x={x} y={y} len={15} w={5} rot={-50 - i * 6} color={A} o={0.9} />;
        })}
      </Mirror>
      <path d="M82 40 L86 22 L94 32 L100 16 L106 32 L114 22 L118 40Z" {...fill(0.9)} />
      <path d="M80 44 H120" {...stroke(1.6)} />
      <circle cx="100" cy="72" r="14" {...stroke(1.2)} />
      <Star4 x={100} y={72} r={7} />
    </>
  ),

  /* Botanical fern */
  fern: () => (
    <>
      <Mirror>
        <path d="M100 104 Q70 80 36 30" {...stroke(1.3)} />
        {Array.from({ length: 9 }).map((_, i) => {
          const t = (i + 1) / 10;
          const x = 100 - 64 * t;
          const y = r2(104 - 74 * t + 8 * Math.sin(t * Math.PI));
          return (
            <g key={i}>
              <Leaf x={x} y={y} len={16 - i} w={4} rot={-10} color={B} o={0.85} />
              <Leaf x={x} y={y} len={16 - i} w={4} rot={-95} color={A} o={0.7} />
            </g>
          );
        })}
      </Mirror>
      <circle cx="100" cy="104" r="3.5" {...fill()} />
    </>
  ),

  /* Terracotta sunset arches */
  sunarch: () => (
    <>
      {[56, 46, 36].map((r, i) => (
        <path key={r} d={`M${100 - r} 104 A${r} ${r} 0 0 1 ${100 + r} 104`} stroke={i === 1 ? B : A} strokeWidth={6 - i} fill="none" opacity={0.9 - i * 0.1} />
      ))}
      <path d="M78 104 A22 22 0 0 1 122 104Z" {...fill(0.9)} />
      {[-60, -30, 0, 30, 60].map((a) => (
        <path key={a} d="M100 74 V66" transform={`rotate(${a} 100 104)`} {...stroke(1.4)} />
      ))}
      <path d="M30 108 H170" {...stroke(1.2)} />
    </>
  ),

  /* Sapphire crescent and stars */
  starlight: () => (
    <>
      <path d="M112 22 A34 34 0 1 0 112 98 A27 27 0 1 1 112 22Z" {...fill(0.9)} />
      <Star4 x={140} y={36} r={9} />
      <Star4 x={156} y={70} r={5} color={B} />
      <Star4 x={130} y={88} r={4} />
      <Star4 x={50} y={30} r={4} color={B} />
      <Star4 x={40} y={80} r={6} />
      {[[60, 52], [150, 98], [170, 44], [28, 54]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.6" fill={B} />
      ))}
      <path d="M40 108 H160" {...stroke(0.8, 0.5)} strokeDasharray="2 5" />
    </>
  ),

  /* Pearl strand */
  pearls: () => (
    <>
      {Array.from({ length: 15 }).map((_, i) => {
        const t = i / 14;
        const x = 30 + 140 * t;
        const y = r2(40 + 46 * Math.sin(t * Math.PI));
        const r = r2(3 + 3.5 * Math.sin(t * Math.PI));
        return <circle key={i} cx={x} cy={y} r={r} fill="var(--surface)" stroke={A} strokeWidth="1" />;
      })}
      <path d="M100 92 V98" {...stroke(1)} />
      <path d="M100 98 C92 106 94 116 100 116 C106 116 108 106 100 98Z" fill="var(--surface)" stroke={A} strokeWidth="1.2" />
      <circle cx="98" cy="108" r="1.6" fill={A} opacity="0.4" />
    </>
  ),

  /* Rose gold faceted hexagon */
  geo: () => (
    <>
      <path d="M100 12 L142 36 V84 L100 108 L58 84 V36Z" {...stroke(1.5)} />
      <path d="M100 22 L134 41 V79 L100 98 L66 79 V41Z" {...stroke(0.8, 0.6)} />
      <path d="M100 22 V98 M66 41 L134 79 M134 41 L66 79" {...stroke(0.6, 0.4)} />
      <Mirror>
        <path d="M58 60 H30" {...stroke(1)} />
        <Diamond x={24} y={60} r={4} fill={A} />
      </Mirror>
    </>
  ),

  /* Classic marble columns */
  pillars: () => (
    <>
      <Mirror>
        <rect x="46" y="34" width="14" height="66" {...stroke(1.3)} />
        <path d="M49 40 V94 M53 40 V94 M57 40 V94" {...stroke(0.6, 0.5)} />
        <path d="M40 34 H66 M42 28 H64" {...stroke(1.4)} />
        <circle cx="42" cy="31" r="3" {...stroke(1)} />
        <path d="M40 100 H66 M38 106 H68" {...stroke(1.4)} />
      </Mirror>
      <path d="M66 34 A34 34 0 0 1 134 34" {...stroke(1.4)} />
      <path d="M74 34 A26 26 0 0 1 126 34" {...stroke(0.8, 0.6)} />
      <Star4 x={100} y={20} r={5} />
      <path d="M30 112 H170" {...stroke(1)} />
    </>
  ),

  /* Champagne toast */
  champagne: () => (
    <>
      <g transform="rotate(-14 84 64)">
        <path d="M74 20 H94 L91 56 Q84 66 77 56Z" {...fill(0.2)} stroke={A} strokeWidth="1.4" />
        <path d="M84 62 V96 M74 98 H94" {...stroke(1.4)} />
        <path d="M76 34 H92" {...stroke(1, 0.6)} />
      </g>
      <g transform="rotate(14 116 64)">
        <path d="M106 20 H126 L123 56 Q116 66 109 56Z" {...fill(0.2)} stroke={A} strokeWidth="1.4" />
        <path d="M116 62 V96 M106 98 H126" {...stroke(1.4)} />
        <path d="M108 34 H124" {...stroke(1, 0.6)} />
      </g>
      <Star4 x={100} y={12} r={8} />
      {[[86, 8], [116, 6], [72, 14], [130, 16]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2" fill={B} />
      ))}
      <path d="M40 108 H160" {...stroke(1, 0.6)} />
    </>
  ),

  /* Victorian filigree */
  filigree: () => (
    <>
      <Mirror>
        <path d="M100 60 C88 40 64 40 60 56 C57 68 72 72 76 62 C79 54 70 50 66 56" {...stroke(1.4)} />
        <path d="M100 60 C88 80 64 80 60 64" {...stroke(1.1, 0.7)} />
        <path d="M60 56 C46 46 32 56 24 60 C32 64 46 74 60 64" {...stroke(1.2)} />
        <Leaf x={40} y={60} len={12} w={4} rot={-90} color={B} />
        <circle cx="20" cy="60" r="2.5" {...fill()} />
      </Mirror>
      <Diamond x={100} y={60} r={7} fill={A} />
      <path d="M100 40 V30 M100 80 V90" {...stroke(1.2)} />
      <circle cx="100" cy="26" r="3" {...fill(0.9, B)} />
      <circle cx="100" cy="94" r="3" {...fill(0.9, B)} />
    </>
  ),

  /* Oriental lattice window and auspicious clouds */
  oriental: () => (
    <>
      <circle cx="100" cy="60" r="40" {...stroke(2)} />
      <circle cx="100" cy="60" r="34" {...stroke(1, 0.7)} />
      <path d="M100 26 V94 M66 60 H134 M76 36 H124 M76 84 H124 M76 36 V84 M124 36 V84" {...stroke(1, 0.75)} />
      <rect x="88" y="48" width="24" height="24" fill={A} opacity="0.9" />
      <rect x="93" y="53" width="14" height="14" fill="var(--bg)" />
      <Mirror>
        <path d="M58 70 c-6 -10 -20 -10 -22 0 c-2 8 8 12 12 6 c3 -4 -1 -8 -4 -6" {...stroke(1.5)} />
        <path d="M36 70 H16" {...stroke(1.2)} />
        <path d="M58 48 c-4 -6 -12 -6 -14 0" {...stroke(1.1, 0.7)} />
      </Mirror>
    </>
  ),

  /* Santorini dome with olive branch */
  santorini: () => (
    <>
      <path d="M76 58 A24 24 0 0 1 124 58Z" {...fill(0.95)} />
      <path d="M100 34 V24 M96 28 H104" {...stroke(1.4)} />
      <rect x="72" y="58" width="56" height="34" fill="var(--surface)" stroke={A} strokeWidth="1.3" />
      <path d="M94 92 V76 A6 6 0 0 1 106 76 V92" {...stroke(1.2)} />
      <path d="M80 70 h6 v8 h-6z M114 70 h6 v8 h-6z" {...fill(0.8)} />
      <Mirror>
        <path d="M70 100 Q46 102 28 88" stroke={B} strokeWidth="1.3" fill="none" />
        {[0, 1, 2, 3].map((i) => (
          <Leaf key={i} x={62 - i * 10} y={100 - i * 3} len={12} w={4} rot={-40 - i * 10} color={B} />
        ))}
      </Mirror>
      <path d="M40 110 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" {...stroke(1.2, 0.7)} />
    </>
  ),

  /* Art deco fan */
  deco: () => (
    <>
      {[-60, -40, -20, 0, 20, 40, 60].map((a) => (
        <path key={a} d="M100 100 V30" transform={`rotate(${a} 100 100)`} {...stroke(1.2)} />
      ))}
      <path d="M40 100 A60 60 0 0 1 160 100" {...stroke(1.6)} />
      <path d="M60 100 A40 40 0 0 1 140 100" {...stroke(1, 0.6)} />
      <path d="M84 100 A16 16 0 0 1 116 100Z" {...fill()} />
      <Mirror>
        <path d="M36 100 H14 M36 92 H20 M36 84 H26" {...stroke(1.2)} />
      </Mirror>
      <path d="M14 106 H186" {...stroke(1.6)} />
      <Diamond x={100} y={20} r={5} fill={A} />
    </>
  ),

  /* Fleur-de-lis */
  fleur: () => (
    <>
      <path d="M100 10 C112 26 114 46 100 70 C86 46 88 26 100 10Z" {...fill(0.9)} />
      <Mirror>
        <path d="M96 70 C84 50 58 46 56 64 C55 74 66 76 70 68 C64 70 62 62 70 60 C80 58 88 66 92 76" {...fill(0.85)} />
        <path d="M94 88 C88 96 82 100 76 100" {...stroke(1.4)} />
        <path d="M60 80 H24" {...stroke(1, 0.7)} />
        <circle cx="20" cy="80" r="2.4" {...fill(0.8, B)} />
      </Mirror>
      <rect x="82" y="76" width="36" height="8" rx="2" {...fill()} />
      <path d="M100 84 V102" {...stroke(1.6)} />
    </>
  ),

  /* Sakura branch with enso */
  sakura: () => (
    <>
      <path d="M100 14 A46 46 0 1 1 64 32" stroke={A} strokeWidth="2.4" fill="none" opacity="0.35" strokeLinecap="round" />
      <path d="M20 96 Q70 86 96 58 Q112 42 150 38" stroke={B} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M96 58 Q104 72 124 74" stroke={B} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {[[96, 56, 9], [132, 40, 7], [124, 74, 6], [66, 82, 7], [150, 36, 4]].map(([x, y, r], i) => (
        <g key={i}>
          <Flower x={x} y={y} r={r} color={A} o={0.92} />
          <circle cx={x} cy={y} r={r * 0.28} fill={B} />
        </g>
      ))}
    </>
  ),

  /* Moroccan keyhole arch with lantern */
  moroccan: () => (
    <>
      <path d="M64 106 V54 C64 22 136 22 136 54 V106" {...stroke(1.6)} />
      <path d="M72 106 V56 C72 32 128 32 128 56 V106" {...stroke(1, 0.6)} />
      <path d="M100 30 V46" {...stroke(1)} />
      <path d="M92 52 H108 L112 62 L104 80 H96 L88 62Z" {...fill(0.2)} stroke={A} strokeWidth="1.3" />
      <path d="M96 46 H104 L106 52 H94Z" {...fill()} />
      <circle cx="100" cy="66" r="3" fill={B} />
      <Mirror>
        <Star4 x={40} y={60} r={8} color={B} />
        <circle cx="40" cy="60" r="12" {...stroke(1, 0.6)} />
      </Mirror>
      <path d="M40 110 H160" {...stroke(1.2)} />
    </>
  ),

  /* Scandinavian line art */
  nordic: () => (
    <>
      <Mirror>
        <path d="M70 96 V40 M70 52 L60 62 M70 52 L80 62 M70 66 L56 78 M70 66 L84 78 M70 80 L52 94 M70 80 L88 94" {...stroke(1.2)} />
      </Mirror>
      <circle cx="100" cy="50" r="10" {...stroke(1.2)} />
      <path d="M30 100 H170" {...stroke(1)} />
    </>
  ),

  /* Mandala / mehndi */
  mandala: () => (
    <>
      {Array.from({ length: 16 }).map((_, i) => (
        <ellipse key={i} cx="100" cy="24" rx="6" ry="14" fill="none" stroke={A} strokeWidth="1.1" transform={`rotate(${i * 22.5} 100 60)`} />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <ellipse key={i} cx="100" cy="40" rx="6" ry="11" fill={B} opacity="0.85" transform={`rotate(${i * 45 + 22.5} 100 60)`} />
      ))}
      <circle cx="100" cy="60" r="14" {...fill(0.9)} />
      <circle cx="100" cy="60" r="7" fill="var(--bg)" />
      <circle cx="100" cy="60" r="3" {...fill()} />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <circle key={i} cx={r2(100 + Math.cos(a) * 52)} cy={r2(60 + Math.sin(a) * 52)} r="1.4" fill={A} />;
      })}
    </>
  ),

  /* Korean pastel: soft rings and a heart */
  korean: () => (
    <>
      <circle cx="84" cy="60" r="30" fill={B} opacity="0.7" />
      <circle cx="116" cy="60" r="30" fill="none" stroke={A} strokeWidth="1.4" />
      <path d="M100 72 C88 62 88 50 96 50 C99 50 100 53 100 54 C100 53 101 50 104 50 C112 50 112 62 100 72Z" {...fill()} />
      <path d="M30 100 H170" {...stroke(1, 0.6)} />
      <circle cx="40" cy="30" r="4" fill={B} />
      <circle cx="164" cy="28" r="3" {...fill(0.6)} />
    </>
  ),

  /* Autumn maple leaves */
  maple: () => {
    const leaf =
      "M0 -18 L4 -8 L12 -12 L9 -3 L18 0 L9 4 L11 12 L3 8 L1 16 L0 22 L-1 16 L-3 8 L-11 12 L-9 4 L-18 0 L-9 -3 L-12 -12 L-4 -8Z";
    return (
      <>
        <path d={leaf} transform="translate(100 54) scale(1.7)" {...fill(0.9)} />
        <path d="M100 56 V92" stroke="var(--bg)" strokeWidth="1.4" />
        <path d={leaf} transform="translate(56 70) rotate(-30) scale(1)" fill={B} opacity="0.85" />
        <path d={leaf} transform="translate(146 72) rotate(28) scale(0.9)" fill={B} opacity="0.7" />
        <path d={leaf} transform="translate(30 40) rotate(-60) scale(0.5)" {...fill(0.5)} />
        <path d="M30 108 Q100 96 170 108" {...stroke(1, 0.6)} />
      </>
    );
  },

  /* Tuscan grapevine */
  vineyard: () => (
    <>
      <path d="M20 40 Q60 20 100 36 Q140 52 180 30" {...stroke(1.4)} />
      <path d="M100 36 q10 -12 0 -18 q-8 -4 -6 4" {...stroke(1, 0.7)} />
      {[[100, 48], [93, 58], [107, 58], [86, 68], [100, 68], [114, 68], [93, 78], [107, 78], [100, 88]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6.5" fill={B} opacity="0.9" stroke="var(--bg)" strokeWidth="1" />
      ))}
      <Mirror>
        <path d="M60 30 c-12 -2 -20 8 -16 18 c4 -6 10 -4 12 2 c4 -6 10 -4 12 0 c2 -10 -2 -18 -8 -20Z" {...fill(0.85)} />
        <path d="M60 30 L56 50" stroke="var(--bg)" strokeWidth="1" />
      </Mirror>
    </>
  ),

  /* Tongkonan Toraja: boat-shaped roof on a raised house, buffalo horns */
  tongkonan: () => (
    <>
      <path d="M26 30 Q60 58 100 52 Q140 58 174 30 L160 52 Q100 70 40 52Z" {...fill(0.9)} />
      <path d="M26 30 Q60 58 100 52 Q140 58 174 30" {...stroke(1.2, 0.6)} />
      <rect x="58" y="62" width="84" height="26" {...stroke(1.4)} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${66 + i * 14} 66 l5 9 l5 -9`} stroke={B} strokeWidth="1.2" fill="none" />
      ))}
      <circle cx="100" cy="80" r="3.5" fill={B} />
      {[64, 82, 118, 136].map((x) => (
        <path key={x} d={`M${x} 88 V110`} {...stroke(1.6)} />
      ))}
      <path d="M52 110 H148" {...stroke(1, 0.5)} />
      <path d="M100 62 V40" {...stroke(1.6)} />
      <Mirror>
        <path d="M100 42 C92 42 84 38 80 28 C88 32 94 34 100 36Z" {...fill(0.95, B)} />
      </Mirror>
    </>
  ),

  /* Pinisi: Bugis-Makassar schooner on the waves */
  pinisi: () => (
    <>
      <path d="M40 84 H164 L150 100 H58Z" {...fill(0.9)} />
      <path d="M40 84 L30 74" {...stroke(1.4)} />
      <path d="M84 84 V22 M126 84 V28" {...stroke(1.4)} />
      <path d="M86 26 Q108 46 86 78Z" {...fill(0.55, B)} />
      <path d="M82 28 Q60 50 82 78Z" {...fill(0.35)} />
      <path d="M128 32 Q148 50 128 78Z" {...fill(0.55, B)} />
      <path d="M124 32 Q106 52 124 78Z" {...fill(0.35)} />
      <path d="M84 22 L30 74 M126 28 L172 80" {...stroke(0.8, 0.6)} />
      <path d="M24 108 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" {...stroke(1.1, 0.7)} />
    </>
  ),

  /* Lumbung Sasak: rice barn with a tall curved thatch roof */
  lumbung: () => (
    <>
      <path d="M100 12 C70 30 58 62 62 80 H138 C142 62 130 30 100 12Z" {...fill(0.9)} />
      <path d="M100 18 C78 34 70 58 72 76 M100 18 C122 34 130 58 128 76" {...stroke(0.9, 0.5)} />
      <path d="M54 80 H146" {...stroke(1.6)} />
      <rect x="84" y="56" width="32" height="20" rx="2" fill="var(--bg)" stroke={B} strokeWidth="1.2" />
      {[70, 90, 110, 130].map((x) => (
        <g key={x}>
          <path d={`M${x} 80 V110`} {...stroke(1.6)} />
          <circle cx={x} cy="92" r="4" fill={B} opacity="0.85" />
        </g>
      ))}
    </>
  ),

  /* Rafflesia arnoldii, the flower of Bengkulu */
  rafflesia: () => (
    <>
      {[0, 72, 144, 216, 288].map((r) => (
        <g key={r} transform={`rotate(${r} 100 64)`}>
          <path d="M100 62 C80 50 82 18 100 14 C118 18 120 50 100 62Z" {...fill(0.9)} />
          {[[96, 28], [104, 34], [98, 42], [92, 36], [106, 24]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="var(--bg)" opacity="0.85" />
          ))}
        </g>
      ))}
      <circle cx="100" cy="64" r="15" fill={B} />
      <circle cx="100" cy="64" r="9" fill="var(--bg)" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <circle key={r} cx="100" cy="58" r="1.3" fill={B} transform={`rotate(${r} 100 64)`} />
      ))}
    </>
  ),

  /* Joglo: tiered Javanese roof over four soko guru pillars */
  joglo: () => (
    <>
      <path d="M86 16 H114 L132 46 H68Z" {...fill(0.9)} />
      <path d="M68 46 H132 L170 70 H30Z" {...fill(0.6)} />
      <path d="M30 70 H170" {...stroke(1.6)} />
      <path d="M96 16 L100 8 L104 16" {...stroke(1.2)} />
      {[56, 84, 116, 144].map((x) => (
        <path key={x} d={`M${x} 70 V104`} {...stroke(2)} />
      ))}
      <path d="M40 104 H160 M34 110 H166" {...stroke(1.2, 0.7)} />
      <Diamond x={100} y={86} r={6} fill={B} />
    </>
  ),

  /* Selembayung: crossed gable ornaments of a Malay house, pucuk rebung */
  selembayung: () => (
    <>
      <path d="M32 74 L100 26 L168 74" {...stroke(2)} />
      <path d="M100 26 C92 14 80 10 72 14 M100 26 C108 14 120 10 128 14" {...stroke(1.4)} />
      <Leaf x={72} y={14} len={10} w={4} rot={-70} color={B} />
      <Leaf x={128} y={14} len={10} w={4} rot={70} color={B} />
      <path d="M32 74 C24 70 18 62 20 54 M168 74 C176 70 182 62 180 54" {...stroke(1.4)} />
      <path d="M48 74 H152 V82 H48Z" {...fill(0.9)} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M${54 + i * 12.5} 108 L${60 + i * 12.5} 88 L${66 + i * 12.5} 108Z`} fill={i % 2 ? B : A} opacity="0.85" />
      ))}
    </>
  ),

  /* Kubah: mosque dome with crescent between two minarets */
  kubah: () => (
    <>
      <path d="M70 78 C70 44 130 44 130 78Z" {...fill(0.9)} />
      <path d="M100 46 V34" {...stroke(1.4)} />
      <path d="M104 26 A6 6 0 1 1 104 36 A4.5 4.5 0 1 0 104 26Z" fill={B} />
      <rect x="64" y="78" width="72" height="26" {...stroke(1.4)} />
      {[78, 100, 122].map((x) => (
        <path key={x} d={`M${x - 6} 104 V92 A6 6 0 0 1 ${x + 6} 92 V104`} {...stroke(1.1)} />
      ))}
      {[40, 160].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="44" width="10" height="60" {...stroke(1.3)} />
          <path d={`M${x - 7} 44 L${x} 28 L${x + 7} 44Z`} {...fill(0.9)} />
          <path d={`M${x - 7} 64 H${x + 7}`} stroke={B} strokeWidth="2" />
        </g>
      ))}
      <path d="M30 104 H170" {...stroke(1.2, 0.6)} />
    </>
  ),

  /* Lotus: open lotus on still water */
  lotus: () => (
    <>
      <path d="M100 86 C88 66 90 40 100 22 C110 40 112 66 100 86Z" {...fill(0.9)} />
      <Mirror>
        <path d="M100 88 C80 80 68 58 72 36 C86 46 96 64 100 88Z" {...fill(0.7)} />
        <path d="M100 90 C74 90 52 76 46 56 C66 58 88 72 100 90Z" {...fill(0.45, B)} />
      </Mirror>
      <path d="M40 96 Q100 88 160 96" {...stroke(1.2, 0.7)} />
      <path d="M58 104 Q100 98 142 104" {...stroke(1, 0.45)} />
    </>
  ),

  /* Celtic: triquetra knot inside a ring */
  celtic: () => (
    <>
      <circle cx="100" cy="62" r="40" {...stroke(1.2, 0.6)} />
      <circle cx="100" cy="62" r="34" {...stroke(0.8, 0.4)} />
      {[0, 120, 240].map((r) => (
        <path key={r} d="M100 30 C124 46 118 74 100 80 C82 74 76 46 100 30Z" {...stroke(2.2)} transform={`rotate(${r} 100 64)`} />
      ))}
      <circle cx="100" cy="64" r="7" fill={B} />
    </>
  ),

  /* Monstera: split tropical leaf with a small fern */
  monstera: () => (
    <>
      <path d="M100 108 C60 100 50 56 78 30 C96 14 132 18 142 44 C152 72 132 104 100 108Z" {...fill(0.9)} />
      <path d="M100 108 C104 80 106 52 110 26" {...stroke(1.2)} style={{ stroke: "var(--bg)" }} />
      {[[60, 52, 92, 58], [64, 78, 96, 80], [140, 50, 110, 54], [138, 76, 106, 78]].map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke="var(--bg)" strokeWidth="5" strokeLinecap="round" />
      ))}
      <circle cx="84" cy="40" r="3.5" fill="var(--bg)" />
      <circle cx="124" cy="92" r="3" fill="var(--bg)" />
      <path d="M150 108 Q162 80 176 66" {...stroke(1.2)} style={{ stroke: B }} />
      {[0, 1, 2, 3].map((i) => (
        <Leaf key={i} x={156 + i * 5} y={98 - i * 9} len={10} w={3} rot={40} color={B} />
      ))}
    </>
  ),

  /* Lavender: tied bundle of sprigs */
  lavender: () => (
    <>
      {[-24, -12, 0, 12, 24].map((r, i) => (
        <g key={r} transform={`rotate(${r} 100 108)`}>
          <path d="M100 108 V30" {...stroke(1.1)} />
          {Array.from({ length: 7 }).map((_, j) => (
            <ellipse key={j} cx={j % 2 ? 103 : 97} cy={30 + j * 5} rx="3" ry="4.5" fill={B} opacity={0.9 - i * 0.05} />
          ))}
        </g>
      ))}
      <path d="M90 90 Q100 96 110 90 M100 93 L90 104 M100 93 L112 102" {...stroke(1.6)} />
    </>
  ),

  /* Lampion: pair of lanterns with tassels */
  lampion: () => (
    <>
      <path d="M40 12 Q100 30 160 12" {...stroke(1.2, 0.7)} />
      {[[70, 22, 1], [130, 22, 1], [100, 30, 1.25]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M0 0 V6" {...stroke(1)} />
          <rect x="-9" y="6" width="18" height="4" rx="1" {...fill()} />
          <ellipse cx="0" cy="28" rx="20" ry="18" fill={B} />
          <path d="M0 10 V46 M-12 14 Q-18 28 -12 42 M12 14 Q18 28 12 42" stroke="var(--bg)" strokeWidth="0.8" fill="none" opacity="0.6" />
          <rect x="-9" y="44" width="18" height="4" rx="1" {...fill()} />
          <path d="M-3 48 V62 M0 48 V64 M3 48 V62" {...stroke(1)} />
        </g>
      ))}
    </>
  ),

  /* Cengkeh: clove branch of the spice islands */
  cengkeh: () => (
    <>
      <path d="M40 96 Q100 70 160 40" {...stroke(1.4)} />
      {[[62, 86, -60], [90, 74, -70], [118, 60, -60], [144, 48, -70]].map(([x, y, r], i) => (
        <Leaf key={i} x={x} y={y} len={22} w={7} rot={r + (i % 2 ? 180 : 0)} color={A} o={0.85} />
      ))}
      {[[76, 80], [104, 66], [132, 54], [158, 40]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[-30, 0, 30].map((r) => (
            <g key={r} transform={`rotate(${r})`}>
              <path d="M0 0 V-14" stroke={B} strokeWidth="1.6" />
              <circle cx="0" cy="-16" r="2.6" fill={B} />
            </g>
          ))}
        </g>
      ))}
    </>
  ),

  /* Cenderawasih: bird of paradise on a branch, plumes falling behind */
  cenderawasih: () => (
    <>
      <path d="M36 96 Q100 86 168 94" {...stroke(1.3, 0.6)} />
      {[[196, 50, 6], [206, 46, 6], [216, 42, 5.5], [226, 38, 5], [238, 32, 4.5]].map(([r, len, w], i) => (
        <Leaf key={i} x={84} y={68} len={len} w={w} rot={r} color={i % 2 ? A : B} o={0.85} />
      ))}
      <path d="M84 70 C74 96 96 106 112 98 C118 95 116 88 110 90" {...stroke(1.1)} />
      <path d="M86 70 C80 102 60 108 50 100 C46 96 50 90 55 93" {...stroke(1.1)} />
      <ellipse cx="94" cy="62" rx="16" ry="9" transform="rotate(-24 94 62)" {...fill()} />
      <path d="M88 60 Q98 48 108 58 Q98 64 88 60Z" fill={B} opacity="0.9" />
      <circle cx="110" cy="48" r="6.5" {...fill()} />
      <path d="M115 46 L124 45 L116 51Z" {...fill()} />
      <circle cx="111.5" cy="47" r="1.3" fill="var(--bg)" />
      <path d="M96 70 L96 90 M101 68 L103 89" {...stroke(1.1)} />
    </>
  ),

  /* Surya Majapahit: eight-rayed sun of the Majapahit court */
  surya: () => (
    <>
      <circle cx="100" cy="60" r="44" {...stroke(1, 0.45)} />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (Math.PI * 2 * i) / 16;
        return <circle key={i} cx={r2(100 + Math.cos(a) * 50)} cy={r2(60 + Math.sin(a) * 50)} r="1.6" fill={B} />;
      })}
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={`l${i}`} d="M100 20 L106 48 L100 60 L94 48Z" transform={`rotate(${i * 45} 100 60)`} {...fill(0.95)} />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={`s${i}`} d="M100 30 L103 50 L100 60 L97 50Z" transform={`rotate(${22.5 + i * 45} 100 60)`} fill={B} opacity="0.9" />
      ))}
      <circle cx="100" cy="60" r="12" fill="var(--bg)" stroke={A} strokeWidth="1.4" />
      <circle cx="100" cy="60" r="5" {...fill()} />
    </>
  ),

  /* Bubungan Tinggi: the steep-roofed Banjar house with its side wings */
  bubungan: () => (
    <>
      <path d="M30 108 H170" {...stroke(1.2, 0.6)} />
      <path d="M68 66 L100 10 L132 66Z" fill={A} opacity="0.12" />
      <path d="M68 66 L100 10 L132 66" {...stroke(1.6)} />
      <path d="M84 38 H116 M77 52 H123" {...stroke(1, 0.5)} />
      <path d="M100 10 V3" {...stroke(1.4)} />
      <circle cx="100" cy="3" r="2" fill={B} />
      <rect x="76" y="66" width="48" height="28" {...stroke(1.4)} />
      <rect x="93" y="74" width="14" height="20" fill={B} opacity="0.85" />
      <Mirror>
        <path d="M38 76 L58 60 L76 68" {...stroke(1.4)} />
        <rect x="44" y="76" width="32" height="18" {...stroke(1.2, 0.9)} />
        {[50, 62].map((x) => (
          <path key={x} d={`M${x} 94 V108`} {...stroke(1.1, 0.7)} />
        ))}
        <path d="M84 94 V108" {...stroke(1.1, 0.7)} />
      </Mirror>
    </>
  ),

  /* Angso Duo: the pair of swans of Jambi, beaks almost touching */
  angso: () => (
    <>
      <path d="M36 104 Q68 96 100 104 T164 104" {...stroke(1.1, 0.5)} />
      <Flower x={100} y={22} r={6} petals={6} color={B} />
      <Mirror>
        <ellipse cx="66" cy="84" rx="26" ry="11" {...fill()} />
        <path d="M50 80 Q66 64 82 78 Q66 86 50 80Z" fill={B} opacity="0.85" />
        <path d="M84 82 C98 72 74 50 84 38 C88 33 95 34 95 40" {...stroke(4.5)} />
        <path d="M95 38 L100 41 L95 43Z" {...fill()} />
        <circle cx="90.5" cy="38" r="1.1" fill="var(--bg)" />
      </Mirror>
    </>
  ),

  /* Siwaluh Jabu: Karo house roof crowned with buffalo horns */
  siwaluh: () => (
    <>
      <path d="M30 108 H170" {...stroke(1.2, 0.6)} />
      <path d="M68 46 L100 20 L132 46Z" fill={A} opacity="0.12" />
      <path d="M68 46 L100 20 L132 46" {...stroke(1.5)} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${80 + i * 10} 46 L${100 + i * 4} ${30 + i * 5}`} {...stroke(0.9, 0.55)} />
      ))}
      <path d="M34 78 L66 46 H134 L166 78Z" {...stroke(1.5)} />
      <path d="M50 78 L72 56 H128 L150 78" {...stroke(1, 0.5)} />
      <rect x="52" y="78" width="96" height="16" {...stroke(1.3)} />
      <Mirror>
        <path d="M100 20 C92 18 86 12 86 4" {...stroke(2.4)} />
        <path d="M60 94 V108 M80 94 V108" {...stroke(1.1, 0.7)} />
        <Diamond x={64} y={86} r={3} fill={B} />
      </Mirror>
    </>
  ),

  /* Karawo: Gorontalo openwork embroidery, a flower inside a drawn grid */
  karawo: () => (
    <>
      <rect x="62" y="22" width="76" height="76" {...stroke(1.4)} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <path d={`M${73 + i * 11} 22 V98`} {...stroke(0.6, 0.3)} />
          <path d={`M62 ${33 + i * 11} H138`} {...stroke(0.6, 0.3)} />
        </g>
      ))}
      <Flower x={100} y={60} r={14} petals={8} color={B} />
      <circle cx="100" cy="60" r="4" {...fill()} />
      <Mirror>
        <Diamond x={62} y={22} r={4} fill={A} />
        <Diamond x={62} y={98} r={4} fill={A} />
        <path d="M30 60 H54" {...stroke(1.2, 0.7)} />
        <Diamond x={44} y={60} r={3} fill={B} />
      </Mirror>
    </>
  ),

  /* Kembang: a batik pesisir bouquet with isen-isen dots */
  kembang: () => (
    <>
      <path d="M100 108 Q100 76 100 50" {...stroke(1.3)} />
      <Mirror>
        <path d="M100 96 Q84 80 70 62" {...stroke(1.1)} />
        <Leaf x={92} y={86} len={18} w={6} rot={-55} color={B} o={0.85} />
        <Leaf x={100} y={104} len={20} w={6.5} rot={-80} color={A} o={0.7} />
        <Flower x={68} y={58} r={8} petals={6} color={B} />
        {[[52, 44], [58, 36], [82, 30], [48, 70]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.4" fill={A} opacity="0.6" />
        ))}
      </Mirror>
      <Flower x={100} y={38} r={13} petals={8} color={A} />
    </>
  ),

  /* Mbaru Niang: the conical houses of Wae Rebo, Manggarai */
  mbaruniang: () => (
    <>
      <path d="M24 106 H176" {...stroke(1.2, 0.6)} />
      <path d="M54 104 Q74 40 100 10 Q126 40 146 104Z" fill={A} opacity="0.12" />
      <path d="M54 104 Q74 40 100 10 Q126 40 146 104" {...stroke(1.6)} />
      <path d="M86 40 Q100 44 114 40 M76 60 Q100 65 124 60 M66 82 Q100 88 134 82" {...stroke(1, 0.55)} />
      <path d="M93 6 Q100 12 107 6" {...stroke(1.4)} />
      <rect x="94" y="90" width="12" height="14" fill={B} opacity="0.85" />
      <Mirror>
        <path d="M24 106 Q32 82 40 66 Q48 82 56 106" {...stroke(1.1, 0.5)} />
      </Mirror>
    </>
  ),

  /* Ti'i Langga: the lontar hat of Rote with its upright crest */
  tiilangga: () => (
    <>
      <ellipse cx="100" cy="94" rx="58" ry="10" {...stroke(1.6)} />
      <path d="M66 92 Q70 64 100 60 Q130 64 134 92" fill={A} opacity="0.12" />
      <path d="M66 92 Q70 64 100 60 Q130 64 134 92" {...stroke(1.5)} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${74 + i * 12} 88 L${82 + i * 12} 68`} {...stroke(0.8, 0.45)} />
      ))}
      <path d="M70 84 Q100 76 130 84" stroke={B} strokeWidth="2.4" fill="none" />
      <path d="M97 61 C95 42 101 24 91 6 L96 5 C105 22 104 42 103 61Z" {...fill()} />
      <Mirror>
        <Diamond x={44} y={94} r={3} fill={B} />
      </Mirror>
    </>
  ),

  /* Sandeq: the Mandar outrigger sailboat */
  sandeq: () => (
    <>
      <path d="M30 110 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" {...stroke(1, 0.5)} />
      <path d="M98 86 V8" {...stroke(1.4)} />
      <path d="M100 12 L152 78 L100 80Z" fill={B} opacity="0.85" />
      <path d="M96 16 L62 76 L96 78Z" fill={A} opacity="0.35" />
      <path d="M52 90 Q100 102 150 90 L144 84 H58Z" {...fill()} />
      <path d="M38 100 H162" {...stroke(1.3)} />
      <path d="M70 90 L64 100 M130 90 L136 100" {...stroke(1.2)} />
    </>
  ),

  /* Tulip: Ottoman/Delft tulip with saz leaves */
  tulip: () => (
    <>
      <path d="M100 110 Q100 80 100 52" {...stroke(1.3)} />
      <path d="M100 54 C86 48 84 28 88 14 Q94 26 100 18 Q106 26 112 14 C116 28 114 48 100 54Z" {...fill()} />
      <path d="M100 50 C96 42 96 32 100 24 C104 32 104 42 100 50Z" fill={B} opacity="0.75" />
      <Mirror>
        <path d="M100 104 C80 96 66 76 58 58 C76 70 90 84 100 98Z" fill={B} opacity="0.85" />
        <path d="M58 58 C50 50 52 40 58 34 C62 42 66 48 58 58Z" {...fill(0.9)} />
        <circle cx="42" cy="80" r="2" fill={A} opacity="0.6" />
        <circle cx="50" cy="94" r="1.5" fill={A} opacity="0.5" />
      </Mirror>
    </>
  ),
};

export function Emblem({ motif, initials, className, style }) {
  const Draw = EMBLEMS[motif] || EMBLEMS.line;
  return (
    <svg viewBox="0 0 200 120" className={className} style={style} aria-hidden="true">
      <Draw initials={initials} />
    </svg>
  );
}

/* ----------------------------------------------------------------- Corners */

const CORNERS = {
  vine: () => (
    <>
      <path d="M4 4 C60 6 100 30 120 86" {...stroke(1.4)} />
      <path d="M4 4 C8 60 30 100 86 120" {...stroke(1.4)} />
      <path d="M4 4 C40 30 50 50 56 76" {...stroke(1, 0.6)} />
      {[[40, 10, 60], [76, 26, 40], [104, 56, 20], [10, 40, -150], [26, 76, -130], [56, 104, -110]].map(([x, y, r], i) => (
        <Leaf key={i} x={x} y={y} len={16} w={5.5} rot={r} color={i % 2 ? B : A} o={0.85} />
      ))}
      <Flower x={22} y={22} r={7} petals={6} color={A} />
      <circle cx="120" cy="88" r="3" fill={B} />
      <circle cx="88" cy="120" r="3" fill={B} />
    </>
  ),
  bracket: () => (
    <>
      <path d="M6 110 V6 H110" {...stroke(1.6)} />
      <path d="M16 90 V16 H90" {...stroke(1, 0.6)} />
      <Diamond x={16} y={16} r={8} fill={A} />
      <Diamond x={16} y={16} r={3} fill="var(--bg)" />
      <Diamond x={6} y={118} r={4} fill={A} />
      <Diamond x={118} y={6} r={4} fill={A} />
      <path d="M30 30 H60 M30 30 V60" {...stroke(1, 0.5)} />
    </>
  ),
  cloud: () => (
    <>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M4 ${70 - i * 18} C4 ${30 - i * 12} ${30 - i * 12} 4 ${70 - i * 18} 4`} {...stroke(1.6 - i * 0.3, 1 - i * 0.2)} />
      ))}
      <path d="M70 4 c18 0 26 14 16 24 c-8 8 -20 0 -14 -8" {...stroke(1.4)} />
      <path d="M4 70 c0 18 14 26 24 16 c8 -8 0 -20 -8 -14" {...stroke(1.4)} />
      <circle cx="18" cy="18" r="6" fill={B} opacity="0.85" />
    </>
  ),
  tribal: () => (
    <>
      <path d="M4 4 H100 M4 4 V100" {...stroke(2)} />
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i}>
          <path d={`M${12 + i * 14} 4 l7 10 l7 -10`} fill={i % 2 ? B : A} opacity="0.9" />
          <path d={`M4 ${12 + i * 14} l10 7 l-10 7`} fill={i % 2 ? B : A} opacity="0.9" />
        </g>
      ))}
      <path d="M30 30 c14 0 14 18 2 18 c-8 0 -8 -10 -1 -10" {...stroke(1.6)} />
    </>
  ),
  deco: () => (
    <>
      <path d="M4 120 V4 H120" {...stroke(1.8)} />
      <path d="M14 100 V14 H100" {...stroke(1)} />
      <path d="M24 80 V24 H80" {...stroke(1, 0.6)} />
      {[0, 15, 30, 45, 60, 75, 90].map((a) => (
        <path key={a} d="M24 24 L24 54" transform={`rotate(${-a} 24 24)`} {...stroke(0.9, 0.7)} />
      ))}
    </>
  ),
};

export function Corner({ type, className, style }) {
  const Draw = CORNERS[type];
  if (!Draw) return null;
  return (
    <svg viewBox="0 0 124 124" className={className} style={style} aria-hidden="true">
      <Draw />
    </svg>
  );
}

/** Section divider: thin rules with a small emblem in the middle. */
export function Divider({ motif, className = "" }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 sm:w-16" style={{ background: "var(--accent)", opacity: 0.45 }} />
      <Emblem motif={motif} className="h-7 w-12" />
      <span className="h-px w-12 sm:w-16" style={{ background: "var(--accent)", opacity: 0.45 }} />
    </div>
  );
}

/* ---------------------------------------------------------------- Patterns */

const TILES = {
  melati: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='${b}'>${[0, 72, 144, 216, 288].map((r) => `<ellipse cx='24' cy='18' rx='3' ry='6' transform='rotate(${r} 24 24)'/>`).join("")}</g><circle cx='24' cy='24' r='2' fill='${a}'/><circle cx='0' cy='0' r='1.5' fill='${a}'/><circle cx='48' cy='48' r='1.5' fill='${a}'/><circle cx='48' cy='0' r='1.5' fill='${a}'/><circle cx='0' cy='48' r='1.5' fill='${a}'/></svg>`,
  megamendung: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='60'><g fill='none' stroke='${a}' stroke-width='1.2'><path d='M6 40 C6 30 16 26 22 32 C24 22 38 20 42 30 C48 22 60 24 60 34 C68 32 72 40 68 46 H8Z'/><path d='M14 42 C14 36 20 34 24 38 C26 32 34 30 38 36 C42 32 50 34 50 40Z'/></g><path d='M70 10 c4 -6 12 -4 10 2' stroke='${b}' fill='none' stroke-width='1.2'/></svg>`,
  surosowan: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><g fill='none' stroke='${a}' stroke-width='1'><rect x='6' y='6' width='28' height='28'/><rect x='13' y='13' width='14' height='14'/></g><rect x='18' y='18' width='4' height='4' fill='${a}'/></svg>`,
  bilik: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><g fill='${a}'><rect x='0' y='2' width='14' height='4'/><rect x='18' y='0' width='4' height='14'/><rect x='16' y='18' width='14' height='4'/><rect x='2' y='16' width='4' height='14'/></g></svg>`,
  kawung: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'><g fill='none' stroke='${a}' stroke-width='1.1'><ellipse cx='22' cy='10' rx='6' ry='10'/><ellipse cx='22' cy='34' rx='6' ry='10'/><ellipse cx='10' cy='22' rx='10' ry='6'/><ellipse cx='34' cy='22' rx='10' ry='6'/></g><circle cx='22' cy='22' r='2.5' fill='${b}'/><circle cx='0' cy='0' r='2' fill='${a}'/><circle cx='44' cy='44' r='2' fill='${a}'/><circle cx='44' cy='0' r='2' fill='${a}'/><circle cx='0' cy='44' r='2' fill='${a}'/></svg>`,
  sidomukti: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M20 0 L40 20 L20 40 L0 20Z' fill='none' stroke='${a}' stroke-width='1'/><path d='M20 12 L28 20 L20 28 L12 20Z' fill='${b}'/><circle cx='20' cy='20' r='1.8' fill='${a}'/></svg>`,
  patra: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='40'><g fill='none' stroke='${a}' stroke-width='1.1'><path d='M4 30 C10 10 30 10 28 24 C27 32 18 30 20 24'/><path d='M32 30 C38 10 58 10 56 24'/></g></svg>`,
  rabuang: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='36'><path d='M12 2 L22 34 H2Z' fill='none' stroke='${a}' stroke-width='1'/><path d='M12 14 L17 32 H7Z' fill='${b}'/></svg>`,
  ulos: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><rect y='0' width='40' height='3' fill='${b}'/><rect y='6' width='40' height='1' fill='${a}'/><path d='M0 20 L5 15 L10 20 L15 15 L20 20 L25 15 L30 20 L35 15 L40 20' fill='none' stroke='${a}' stroke-width='1'/><rect y='30' width='40' height='1' fill='${a}'/></svg>`,
  sabbe: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><rect x='0' y='16' width='40' height='8' fill='${b}'/><rect x='16' y='0' width='8' height='40' fill='${b}'/><rect x='0' y='19' width='40' height='2' fill='${a}'/><rect x='19' y='0' width='2' height='40' fill='${a}'/></svg>`,
  dayak: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56'><g fill='none' stroke='${a}' stroke-width='1.6' stroke-linecap='round'><path d='M28 28 C20 28 16 16 8 16 C2 16 2 24 8 26'/><path d='M28 28 C36 28 40 40 48 40 C54 40 54 32 48 30'/></g><path d='M28 22 L34 28 L28 34 L22 28Z' fill='${a}'/></svg>`,
  songket: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36'><path d='M18 4 L32 18 L18 32 L4 18Z' fill='none' stroke='${a}' stroke-width='1'/><path d='M18 10 L20 16 L26 18 L20 20 L18 26 L16 20 L10 18 L16 16Z' fill='${b}'/></svg>`,
  gigibalang: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='28'><path d='M0 0 L6 12 L12 0Z' fill='${a}'/><path d='M12 0 L18 12 L24 0Z' fill='${b}'/><circle cx='12' cy='22' r='1.6' fill='${a}'/></svg>`,
  waves: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='24'><path d='M0 12 q12 -10 24 0 t24 0' fill='none' stroke='${a}' stroke-width='1.1'/></svg>`,
  ikat: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M20 4 L36 20 L20 36 L4 20Z' fill='none' stroke='${a}' stroke-width='1.2'/><path d='M20 13 L27 20 L20 27 L13 20Z' fill='${b}'/><path d='M36 20 l4 -4 M4 20 l-4 4 M20 4 l4 -4 M20 36 l-4 4' stroke='${a}' stroke-width='1.2'/></svg>`,
  asmat: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='32'><path d='M8 16 c0 -8 12 -8 12 0 s12 8 12 0 s12 -8 12 0' fill='none' stroke='${a}' stroke-width='1.4'/></svg>`,
  leaves: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><path d='M12 30 Q18 18 12 6 Q6 18 12 30Z' fill='${b}'/><path d='M36 42 Q46 38 46 28 Q36 32 36 42Z' fill='${a}'/></svg>`,
  pinstripe: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14'><rect x='0' width='1' height='14' fill='${a}'/></svg>`,
  petals: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56'><ellipse cx='14' cy='14' rx='4' ry='8' transform='rotate(30 14 14)' fill='${b}'/><ellipse cx='42' cy='40' rx='3' ry='6' transform='rotate(-40 42 40)' fill='${a}'/></svg>`,
  damask: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='${a}' stroke-width='1'><path d='M24 6 C32 14 32 18 24 24 C16 18 16 14 24 6Z'/><path d='M24 42 C32 34 32 30 24 24 C16 30 16 34 24 42Z'/><path d='M6 24 C14 16 18 16 24 24 C18 32 14 32 6 24Z'/><path d='M42 24 C34 16 30 16 24 24 C30 32 34 32 42 24Z'/></g><circle cx='24' cy='24' r='2' fill='${a}'/></svg>`,
  arches: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M6 36 V22 A14 14 0 0 1 34 22 V36' fill='none' stroke='${a}' stroke-width='1.1'/></svg>`,
  stars: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='70' height='70'><path d='M14 8 L15.5 12.5 L20 14 L15.5 15.5 L14 20 L12.5 15.5 L8 14 L12.5 12.5Z' fill='${a}'/><circle cx='50' cy='22' r='1.2' fill='${b}'/><circle cx='34' cy='54' r='1.6' fill='${a}'/><circle cx='60' cy='60' r='1' fill='${b}'/></svg>`,
  dots: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><circle cx='11' cy='11' r='1.4' fill='${a}'/></svg>`,
  geo: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='52' height='60'><path d='M26 2 L50 16 V44 L26 58 L2 44 V16Z' fill='none' stroke='${a}' stroke-width='1'/></svg>`,
  marble: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><g fill='none' stroke='${a}' stroke-width='0.9'><path d='M-10 40 C30 50 40 20 80 30 S130 70 170 50'/><path d='M-10 120 C20 100 60 130 90 110 S140 90 170 120'/><path d='M60 30 C70 60 50 80 60 110' stroke-width='0.5'/></g></svg>`,
  sparkle: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><path d='M14 6 L15 13 L22 14 L15 15 L14 22 L13 15 L6 14 L13 13Z' fill='${a}'/><circle cx='44' cy='40' r='1.6' fill='${b}'/><circle cx='36' cy='12' r='1' fill='${a}'/></svg>`,
  lattice: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M0 20 H10 V10 H30 V30 H20 V40 M20 0 V10 M40 20 H30' fill='none' stroke='${a}' stroke-width='1.2'/></svg>`,
  azulejo: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><rect width='48' height='48' fill='none' stroke='${a}' stroke-width='0.8'/><circle cx='24' cy='24' r='9' fill='none' stroke='${a}' stroke-width='1.2'/><path d='M24 6 Q30 18 24 24 Q18 18 24 6Z M24 42 Q30 30 24 24 Q18 30 24 42Z M6 24 Q18 18 24 24 Q18 30 6 24Z M42 24 Q30 18 24 24 Q30 30 42 24Z' fill='${a}'/><circle cx='24' cy='24' r='2.4' fill='${b}'/></svg>`,
  deco: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='24'><path d='M0 24 A20 20 0 0 1 40 24 M8 24 A12 12 0 0 1 32 24 M16 24 A4 4 0 0 1 24 24' fill='none' stroke='${a}' stroke-width='1'/></svg>`,
  trellis: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><path d='M0 0 L32 32 M32 0 L0 32' stroke='${a}' stroke-width='0.8'/><circle cx='16' cy='16' r='2' fill='${a}'/></svg>`,
  seigaiha: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='20'><g fill='none' stroke='${a}' stroke-width='1'><path d='M0 20 A20 20 0 0 1 40 20'/><path d='M6 20 A14 14 0 0 1 34 20'/><path d='M12 20 A8 8 0 0 1 28 20'/></g></svg>`,
  zellige: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'><rect x='12' y='12' width='20' height='20' fill='none' stroke='${a}' stroke-width='1.1'/><rect x='12' y='12' width='20' height='20' transform='rotate(45 22 22)' fill='none' stroke='${a}' stroke-width='1.1'/><circle cx='22' cy='22' r='3' fill='${b}'/></svg>`,
  paisley: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><path d='M18 34 C6 34 6 16 20 12 C30 9 34 22 26 26 C22 28 18 24 22 22' fill='none' stroke='${a}' stroke-width='1.2'/><circle cx='38' cy='38' r='2' fill='${b}'/></svg>`,
  maple: (a) => `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><path d='M20 8 L22 14 L27 12 L25 17 L30 19 L25 21 L26 26 L21 24 L20 30 L19 24 L14 26 L15 21 L10 19 L15 17 L13 12 L18 14Z' fill='${a}'/></svg>`,
  vine: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56'><path d='M0 28 Q14 18 28 28 T56 28' fill='none' stroke='${a}' stroke-width='1'/><circle cx='28' cy='34' r='2.4' fill='${b}'/><circle cx='25' cy='38' r='2.4' fill='${b}'/><circle cx='31' cy='38' r='2.4' fill='${b}'/></svg>`,
  pasura: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'><rect x='2' y='2' width='40' height='40' fill='none' stroke='${a}' stroke-width='1'/><circle cx='22' cy='22' r='9' fill='none' stroke='${a}' stroke-width='1.2'/><path d='M22 13 V31 M13 22 H31' stroke='${a}' stroke-width='1.2'/><circle cx='22' cy='22' r='2.6' fill='${b}'/><path d='M2 2 L8 8 M42 2 L36 8 M2 42 L8 36 M42 42 L36 36' stroke='${b}' stroke-width='1.2'/></svg>`,
  tapis: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='40'><rect y='0' width='48' height='2' fill='${a}'/><rect y='18' width='48' height='4' fill='${b}'/><path d='M6 14 H30 L26 9 H10Z M18 9 V3 L26 9' fill='none' stroke='${a}' stroke-width='1'/><path d='M0 32 L6 26 L12 32 L18 26 L24 32 L30 26 L36 32 L42 26 L48 32' fill='none' stroke='${a}' stroke-width='1'/></svg>`,
  sasirangan: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36'><path d='M6 0 L12 9 L6 18 L12 27 L6 36' fill='none' stroke='${a}' stroke-width='1.4'/><path d='M24 0 L30 9 L24 18 L30 27 L24 36' fill='none' stroke='${b}' stroke-width='1.4'/><circle cx='18' cy='9' r='1.2' fill='${a}'/><circle cx='18' cy='27' r='1.2' fill='${b}'/></svg>`,
  // Kept for reference only: Javanese custom avoids parang at weddings, so no wedding theme uses it.
  parang: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M-10 30 L30 -10 M10 50 L50 10' stroke='${a}' stroke-width='1.2'/><path d='M4 24 C8 16 16 16 14 22 C12 28 20 28 24 20' fill='none' stroke='${b}' stroke-width='1.1'/><circle cx='30' cy='30' r='1.6' fill='${a}'/></svg>`,
  tumpal: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='36'><path d='M2 34 L14 6 L26 34Z' fill='none' stroke='${a}' stroke-width='1'/><path d='M14 16 L20 32 H8Z' fill='${b}'/></svg>`,
  /* Truntum: small blossoms, the batik worn by the couple's parents */
  truntum: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36'><path d='M5 9 H13 M9 5 V13 M6.2 6.2 L11.8 11.8 M11.8 6.2 L6.2 11.8 M23 27 H31 M27 23 V31 M24.2 24.2 L29.8 29.8 M29.8 24.2 L24.2 29.8' stroke='${a}' stroke-width='0.9' stroke-linecap='round'/><circle cx='9' cy='9' r='1.3' fill='${b}'/><circle cx='27' cy='27' r='1.3' fill='${b}'/><circle cx='27' cy='9' r='0.9' fill='${a}'/><circle cx='9' cy='27' r='0.9' fill='${a}'/></svg>`,
  /* Gajah oling: the curling trunk of Banyuwangi batik */
  gajaholing: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='none' stroke='${a}' stroke-width='1.1' stroke-linecap='round'><path d='M6 22 C6 8 22 4 26 12 C29 18 22 22 18 18'/><path d='M42 26 C42 40 26 44 22 36 C19 30 26 26 30 30'/></g><circle cx='18' cy='18' r='1.4' fill='${b}'/><circle cx='30' cy='30' r='1.4' fill='${b}'/></svg>`,
  /* Corak insang: the fish-gill arcs of Pontianak Malay cloth */
  insang: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='28'><g fill='none' stroke='${a}' stroke-width='1'><path d='M0 28 Q20 6 40 28'/><path d='M7 28 Q20 13 33 28'/></g><circle cx='20' cy='22' r='1.3' fill='${b}'/></svg>`,
  /* Delft: blue-and-white tile with corner quarters */
  delft: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56'><rect width='56' height='56' fill='none' stroke='${a}' stroke-width='0.7'/><g fill='none' stroke='${a}' stroke-width='0.9'><path d='M0 9 A9 9 0 0 0 9 0 M47 0 A9 9 0 0 0 56 9 M56 47 A9 9 0 0 0 47 56 M9 56 A9 9 0 0 0 0 47'/></g><g fill='${b}'><ellipse cx='28' cy='22' rx='2.6' ry='5'/><ellipse cx='28' cy='34' rx='2.6' ry='5'/><ellipse cx='22' cy='28' rx='5' ry='2.6'/><ellipse cx='34' cy='28' rx='5' ry='2.6'/></g><circle cx='28' cy='28' r='2.2' fill='${a}'/></svg>`,
  /* Talavera: bold star rosette with quarter fans */
  talavera: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='52' height='52'><path d='M26 10 L30 22 L42 26 L30 30 L26 42 L22 30 L10 26 L22 22Z' fill='none' stroke='${a}' stroke-width='1.1'/><circle cx='26' cy='26' r='3' fill='${b}'/><g fill='${b}' opacity='0.7'><path d='M0 0 H8 A8 8 0 0 1 0 8Z M52 0 V8 A8 8 0 0 1 44 0Z M52 52 H44 A8 8 0 0 1 52 44Z M0 52 V44 A8 8 0 0 1 8 52Z'/></g></svg>`,
  /* Iznik: small tulip sprays set in a half-drop */
  iznik: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='64'><g fill='${a}'><path d='M12 22 C7 20 6 12 8 7 Q10 11 12 8 Q14 11 16 7 C18 12 17 20 12 22Z'/><path d='M36 54 C31 52 30 44 32 39 Q34 43 36 40 Q38 43 40 39 C42 44 41 52 36 54Z'/></g><g fill='none' stroke='${b}' stroke-width='1'><path d='M12 22 V30 M12 28 Q6 26 4 20 M36 54 V62 M36 60 Q42 58 44 52'/></g></svg>`,
  /* Karawo: openwork grid with tiny drawn-thread blossoms */
  karawo: (a, b) => `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><path d='M0 0 H28 M0 0 V28' stroke='${a}' stroke-width='0.5' opacity='0.6'/><g fill='${b}'><rect x='12' y='8' width='4' height='4'/><rect x='12' y='16' width='4' height='4'/><rect x='8' y='12' width='4' height='4'/><rect x='16' y='12' width='4' height='4'/></g></svg>`,
};

/** Returns a CSS background-image value for the pattern, or "none". */
export function patternImage(pattern, a, b) {
  const tile = TILES[pattern];
  if (!tile) return "none";
  return `url("data:image/svg+xml,${encodeURIComponent(tile(a, b || a))}")`;
}

export const MOTIF_NAMES = Object.keys(EMBLEMS);
