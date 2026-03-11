import { useState, useEffect, useRef } from "react";

const DATA = {
  climate: {
    label: "Global Temperature Anomaly",
    unit: "°C",
    color: "#ff4d00",
    accent: "#ffb347",
    years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
    values: [-0.16,-0.03,-0.03,0.26,0.44,0.42,0.72,0.98,1.17],
    insight: "Earth has warmed +1.17°C since pre-industrial baseline",
  },
  co2: {
    label: "Atmospheric CO₂",
    unit: "ppm",
    color: "#00d4aa",
    accent: "#7fffdf",
    years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
    values: [311,317,325,339,354,369,390,414,421],
    insight: "CO₂ crossed 420ppm — highest in 3 million years",
  },
  seaLevel: {
    label: "Sea Level Rise",
    unit: "mm",
    color: "#0099ff",
    accent: "#66ccff",
    years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
    values: [-80,-55,-30,0,25,55,90,140,175],
    insight: "Seas risen 175mm above 1980 baseline — accelerating",
  },
};

const PROJECTS = [
  { id: "climate", title: "Thermal Drift", tag: "Climate Science" },
  { id: "co2", title: "Carbon Pulse", tag: "Atmospheric Data" },
  { id: "seaLevel", title: "Rising Tide", tag: "Oceanography" },
];

function SparkLine({ data, color, accent, width = 320, height = 120, animated = false }) {
  const [progress, setProgress] = useState(animated ? 0 : 1);
  const rafRef = useRef();

  useEffect(() => {
    if (!animated) return;
    let start = null;
    const duration = 1400;
    const animate = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setProgress(p < 1 ? p : 1);
      if (p < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [animated]);

  const vals = data.values;
  const min = Math.min(...vals), max = Math.max(...vals);
  const px = (v) => 20 + ((v - min) / (max - min)) * (width - 40);
  const py = (v) => height - 20 - ((v - min) / (max - min)) * (height - 40);

  const pts = vals.map((v, i) => [px(v), py(v), i]);
  const cutIdx = Math.floor(progress * (pts.length - 1));
  const visible = pts.slice(0, cutIdx + 1);

  const line = visible.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const area = visible.length > 1
    ? `${line} L${visible[visible.length - 1][0]},${height - 20} L${visible[0][0]},${height - 20} Z`
    : "";

  const gradId = `grad-${data.label.replace(/\s/g,"")}`;

  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {area && <path d={area} fill={`url(#${gradId})`} />}
      {visible.length > 1 && (
        <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {visible.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === visible.length - 1 ? 5 : 3}
          fill={i === visible.length - 1 ? accent : color}
          opacity={i === visible.length - 1 ? 1 : 0.5}
        />
      ))}
      {data.years.map((yr, i) => i % 2 === 0 && (
        <text key={i} x={px(vals[i])} y={height - 4} textAnchor="middle"
          fontSize="9" fill="#ffffff33" fontFamily="'DM Mono', monospace">{yr}</text>
      ))}
    </svg>
  );
}

function DataCard({ project, isActive, onClick }) {
  const d = DATA[project.id];
  return (
    <div onClick={onClick} style={{
      cursor: "pointer",
      background: isActive ? `linear-gradient(135deg, ${d.color}18, ${d.color}08)` : "rgba(255,255,255,0.03)",
      border: isActive ? `1px solid ${d.color}55` : "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16,
      padding: "20px 24px",
      transition: "all 0.35s cubic-bezier(.4,0,.2,1)",
      transform: isActive ? "scale(1.01)" : "scale(1)",
      boxShadow: isActive ? `0 8px 40px ${d.color}22` : "none",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: d.color, fontFamily: "'DM Mono', monospace", marginBottom: 4, textTransform: "uppercase" }}>{project.tag}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", lineHeight: 1.2 }}>{project.title}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: d.accent, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>
            {d.values[d.values.length - 1]}{d.unit}
          </div>
          <div style={{ fontSize: 10, color: "#ffffff55", marginTop: 2 }}>2023</div>
        </div>
      </div>
      <SparkLine data={d} color={d.color} accent={d.accent} width={300} height={90} animated={isActive} />
    </div>
  );
}

function BigChart({ project }) {
  const d = DATA[project.id];
  const W = 560, H = 260;
  const vals = d.values, yrs = d.years;
  const min = Math.min(...vals), max = Math.max(...vals);
  const px = (v) => 40 + ((v - min) / (max - min)) * (W - 60);
  const py = (v) => H - 40 - ((v - min) / (max - min)) * (H - 60);
  const pts = vals.map((v) => [px(v), py(v)]);
  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const area = `${line} L${pts[pts.length - 1][0]},${H - 40} L${pts[0][0]},${H - 40} Z`;
  const gridLines = 4;
  const [hov, setHov] = useState(null);
  const gid = `bg-${project.id}`;

  return (
    <svg width={W} height={H} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={d.color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={d.color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: gridLines }).map((_, i) => {
        const y = 30 + i * ((H - 60) / (gridLines - 1));
        const val = max - i * ((max - min) / (gridLines - 1));
        return (
          <g key={i}>
            <line x1={40} y1={y} x2={W - 20} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth={1} />
            <text x={34} y={y + 4} textAnchor="end" fontSize={9} fill="#ffffff44" fontFamily="'DM Mono', monospace">
              {val.toFixed(0)}{d.unit}
            </text>
          </g>
        );
      })}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={d.color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <g key={i} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}>
          <circle cx={x} cy={y} r={hov === i ? 9 : 5} fill={hov === i ? d.accent : d.color} style={{ transition: "r 0.2s", cursor: "crosshair" }} />
          {hov === i && (
            <g>
              <rect x={x - 34} y={y - 38} width={68} height={26} rx={6} fill="#0f0f0f" stroke={d.color} strokeWidth={1} />
              <text x={x} y={y - 21} textAnchor="middle" fontSize={11} fill={d.accent} fontFamily="'DM Mono', monospace" fontWeight="700">
                {vals[i]}{d.unit}
              </text>
            </g>
          )}
        </g>
      ))}
      {yrs.map((yr, i) => (
        <text key={i} x={pts[i][0]} y={H - 18} textAnchor="middle" fontSize={9} fill="#ffffff55" fontFamily="'DM Mono', monospace">{yr}</text>
      ))}
    </svg>
  );
}

export default function Portfolio() {
  const [active, setActive] = useState("climate");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(t);
  }, []);

  const current = DATA[active];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;800&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080808; }
        ::-webkit-scrollbar { width: 4px; background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
      `}</style>
      <div style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#fff",
        fontFamily: "'DM Sans', sans-serif",
        opacity: loaded ? 1 : 0,
        transition: "opacity 0.6s",
        padding: "0 0 60px 0",
      }}>
        {/* Header */}
        <div style={{
          borderBottom: "1px solid rgba(255,255,255,0.07)",
          padding: "28px 48px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 4, color: "#ffffff44", fontFamily: "'DM Mono', monospace", marginBottom: 4, textTransform: "uppercase" }}>Data Visualization</div>
            <div style={{ fontSize: 26, fontWeight: 700, fontFamily: "'Playfair Display', serif", letterSpacing: -0.5 }}>Signal & Noise</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {["Climate", "Carbon", "Ocean"].map((t, i) => (
              <span key={i} style={{
                padding: "5px 14px", borderRadius: 20, fontSize: 11,
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "#ffffff88", fontFamily: "'DM Mono', monospace", letterSpacing: 1,
              }}>{t}</span>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 0, minHeight: "calc(100vh - 90px)" }}>
          {/* Sidebar */}
          <div style={{
            width: 380, padding: "36px 28px", borderRight: "1px solid rgba(255,255,255,0.06)",
            display: "flex", flexDirection: "column", gap: 14,
          }}>
            <div style={{ fontSize: 10, letterSpacing: 3, color: "#ffffff33", fontFamily: "'DM Mono', monospace", marginBottom: 6, textTransform: "uppercase" }}>Datasets</div>
            {PROJECTS.map((p) => (
              <DataCard key={p.id} project={p} isActive={active === p.id} onClick={() => setActive(p.id)} />
            ))}
          </div>

          {/* Main */}
          <div style={{ flex: 1, padding: "40px 52px" }}>
            <div key={active} style={{ animation: "fadeSlide 0.4s ease" }}>
              <style>{`@keyframes fadeSlide { from { opacity:0; transform: translateY(12px); } to { opacity:1; transform: translateY(0); } }`}</style>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
                <div>
                  <div style={{ fontSize: 11, letterSpacing: 3, color: current.color, fontFamily: "'DM Mono', monospace", marginBottom: 8, textTransform: "uppercase" }}>
                    {DATA[active] && PROJECTS.find(p => p.id === active)?.tag}
                  </div>
                  <h1 style={{ fontSize: 42, fontWeight: 800, fontFamily: "'Playfair Display', serif", lineHeight: 1.1, letterSpacing: -1, marginBottom: 12 }}>
                    {PROJECTS.find(p => p.id === active)?.title}
                  </h1>
                  <p style={{ fontSize: 14, color: "#ffffff66", maxWidth: 400, lineHeight: 1.7 }}>
                    {current.insight}
                  </p>
                </div>
                <div style={{
                  background: `linear-gradient(135deg, ${current.color}22, transparent)`,
                  border: `1px solid ${current.color}44`,
                  borderRadius: 20, padding: "24px 32px", textAlign: "center",
                }}>
                  <div style={{ fontSize: 52, fontWeight: 800, color: current.accent, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>
                    {current.values[current.values.length - 1]}{current.unit}
                  </div>
                  <div style={{ fontSize: 10, color: "#ffffff44", marginTop: 8, fontFamily: "'DM Mono', monospace", letterSpacing: 2 }}>LATEST READING</div>
                </div>
              </div>

              <div style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 20, padding: "28px 32px", marginBottom: 28,
              }}>
                <div style={{ fontSize: 10, letterSpacing: 3, color: "#ffffff33", fontFamily: "'DM Mono', monospace", marginBottom: 20, textTransform: "uppercase" }}>
                  1950–2023 Trend
                </div>
                <BigChart project={PROJECTS.find(p => p.id === active)} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                {[
                  { label: "Change", val: `${(current.values[current.values.length-1] - current.values[0]).toFixed(2)}${current.unit}` },
                  { label: "Rate / decade", val: `${((current.values[current.values.length-1] - current.values[0]) / 7.3).toFixed(2)}${current.unit}` },
                  { label: "Datapoints", val: `${current.years.length}` },
                ].map((stat, i) => (
                  <div key={i} style={{
                    background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 14, padding: "18px 22px",
                  }}>
                    <div style={{ fontSize: 9, letterSpacing: 3, color: "#ffffff33", fontFamily: "'DM Mono', monospace", marginBottom: 8, textTransform: "uppercase" }}>{stat.label}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: current.color, fontFamily: "'DM Mono', monospace" }}>{stat.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
