import { useState, useMemo, useEffect } from "react";

const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vShcupevQ-lcoaklkLw_2yyUnMCMVP9aqW0ZccBHV2fDfcEYWNG2tq2Cu5IkV0c9EyGRgC-NNAgRsf7/pub?gid=0&single=true&output=csv";

const FALLBACK_DATA = [
  { network: "Ionna", location: "Fenton, MO @Wally's", trash: 3, distance: 2, speed: 2, amenities: 2, pricing: 2, extraShots: 1, total: 12, notes: "Also Tesla on-site" },
  { network: "Ionna", location: "Festus, MO @Schnuck's", trash: 3, distance: 2, speed: 2, amenities: 2, pricing: 2, extraShots: 0, total: 11, notes: "" },
  { network: "Tesla", location: "Pontiac, IL @Wally's", trash: 2, distance: 2, speed: 2, amenities: 2, pricing: 1, extraShots: 1, total: 10, notes: "Also Ionna on-site" },
  { network: "MB", location: "Springfield, MO @Buc-ee's", trash: 2, distance: 2, speed: 2, amenities: 2, pricing: 1, extraShots: 1, total: 10, notes: "Also Tesla on-site" },
  { network: "Ionna", location: "Warrenton, MO @Schnuck's", trash: 3, distance: 2, speed: 2, amenities: 1, pricing: 2, extraShots: 0, total: 10, notes: "" },
  { network: "PFJ/GM Energy", location: "Granite City, IL", trash: 3, distance: 2, speed: 2, amenities: 2, pricing: 1, extraShots: 0, total: 10, notes: "" },
  { network: "PFJ/GM Energy", location: "Madison/ESL, IL", trash: 2, distance: 2, speed: 2, amenities: 2, pricing: 1, extraShots: 0, total: 9, notes: "" },
  { network: "PFJ/GM Energy", location: "Cahokia Heights, IL", trash: 2, distance: 2, speed: 2, amenities: 2, pricing: 1, extraShots: 0, total: 9, notes: "" },
  { network: "PFJ/GM Energy", location: "Troy, IL @Pilot", trash: 1, distance: 2, speed: 2, amenities: 2, pricing: 1, extraShots: 0, total: 8, notes: "" },
  { network: "Tesla", location: "Bridgeton, MO @Target", trash: 1, distance: 1, speed: 2, amenities: 1, pricing: 1, extraShots: 1, total: 7, notes: "16 stall site, hard to believe it's ever full" },
  { network: "Tesla", location: "St Robert, MO @Casey's", trash: 1, distance: 1, speed: 2, amenities: 2, pricing: 1, extraShots: 0, total: 7, notes: "" },
  { network: "Tesla", location: "Columbia, MO @Bandana's", trash: 1, distance: 2, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 7, notes: "" },
  { network: "EA", location: "St Charles, MO @WM", trash: 1, distance: 2, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 7, notes: "" },
  { network: "EA", location: "Collinsville, IL @WM", trash: 1, distance: 2, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 7, notes: "" },
  { network: "Tesla", location: "Lake St Louis, MO @Dierberg's", trash: 0, distance: 2, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 6, notes: "" },
  { network: "Chargepoint", location: "Springfield, IL @Jiffi Stop", trash: 1, distance: 2, speed: 0, amenities: 2, pricing: 1, extraShots: 0, total: 6, notes: "Would not use, old equipment, slow charging" },
  { network: "EA", location: "Bloomington, IL @WM", trash: 1, distance: 1, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 6, notes: "" },
  { network: "EA", location: "St Louis @IKEA", trash: 0, distance: 2, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 6, notes: "" },
  { network: "Rivian Adv. Net", location: "Columbia, MO", trash: 0, distance: 2, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 6, notes: "" },
  { network: "Tesla", location: "Columbia, MO @Hy-Vee", trash: 1, distance: 1, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 6, notes: "" },
  { network: "EA", location: "Sullivan, MO @WM", trash: 0, distance: 2, speed: 1, amenities: 1, pricing: 1, extraShots: 0, total: 5, notes: "" },
  { network: "Tesla", location: "Burr Ridge, IL", trash: 0, distance: 1, speed: 2, amenities: 1, pricing: 1, extraShots: 0, total: 5, notes: "" },
  { network: "EA", location: "St Peters, MO @Mid-Rivers", trash: 0, distance: 2, speed: 2, amenities: 1, pricing: 0, extraShots: 0, total: 5, notes: "" },
  { network: "EA", location: "Chesterfield, MO @Outlet Mall", trash: 1, distance: 0, speed: 2, amenities: 0, pricing: 1, extraShots: 0, total: 4, notes: "If you're at the mall, good choice, distance from highway hurts." },
];

function parseCSV(text) {
  const lines = text.trim().split("\n");
  return lines.slice(1).map(line => {
    const cols = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') { inQ = !inQ; }
      else if (c === "," && !inQ) { cols.push(cur.trim()); cur = ""; }
      else { cur += c; }
    }
    cols.push(cur.trim());
    const n = (i) => parseFloat(cols[i]) || 0;
    return {
      network: cols[0]?.trim() || "",
      location: cols[1]?.trim() || "",
      trash: n(2), distance: n(3), speed: n(4),
      amenities: n(5), pricing: n(6), extraShots: n(7),
      total: n(8),
      notes: cols[9]?.replace(/^"|"$/g, "").trim() || "",
    };
  }).filter(d => d.network && d.location);
}

const networkColors = {
  "Ionna":           { bg: "#0f3d2e", accent: "#22c55e", badge: "#16a34a" },
  "Tesla":           { bg: "#1a1a2e", accent: "#e11d48", badge: "#be123c" },
  "EA":              { bg: "#1e1b4b", accent: "#818cf8", badge: "#6366f1" },
  "PFJ/GM Energy":   { bg: "#1c1917", accent: "#f59e0b", badge: "#d97706" },
  "PFJ":             { bg: "#1c1917", accent: "#f59e0b", badge: "#d97706" },
  "MB":              { bg: "#0c1a2e", accent: "#38bdf8", badge: "#0284c7" },
  "Chargepoint":     { bg: "#1a0a2e", accent: "#a78bfa", badge: "#7c3aed" },
  "Rivian Adv. Net": { bg: "#0a1a1a", accent: "#2dd4bf", badge: "#0d9488" },
  "Rivian":          { bg: "#0a1a1a", accent: "#2dd4bf", badge: "#0d9488" },
};

const getNetworkColor = (network) => {
  const key = Object.keys(networkColors).find(k => network.trim().startsWith(k));
  return networkColors[key] || { bg: "#111827", accent: "#6b7280", badge: "#4b5563" };
};

const getRankEmoji = (rank) => rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null;

const ScoreBar = ({ value, max = 3, color }) => (
  <div style={{ display: "flex", gap: "3px" }}>
    {Array.from({ length: max }, (_, i) => (
      <div key={i} style={{
        width: 10, height: 10, borderRadius: 2,
        background: i < value ? color : "rgba(255,255,255,0.1)"
      }} />
    ))}
  </div>
);

const CupBar = ({ total, max, color }) => (
  <div style={{ position: "relative", height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden", marginTop: 6 }}>
    <div style={{
      position: "absolute", left: 0, top: 0, bottom: 0,
      width: `${(total / max) * 100}%`,
      background: `linear-gradient(90deg, ${color}99, ${color})`,
      borderRadius: 99, transition: "width 0.5s ease"
    }} />
  </div>
);

export default function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [search, setSearch] = useState("");
  const [filterNetwork, setFilterNetwork] = useState("All");

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(SHEET_CSV_URL + "&t=" + Date.now());
      if (!res.ok) throw new Error();
      const text = await res.text();
      const parsed = parseCSV(text);
      if (parsed.length === 0) throw new Error();
      setData(parsed.sort((a, b) => b.total - a.total));
      setIsLive(true);
      setLastUpdated(new Date());
    } catch {
      // Fall back to embedded snapshot
      setData([...FALLBACK_DATA].sort((a, b) => b.total - a.total));
      setIsLive(false);
      setLastUpdated(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const networks = useMemo(() =>
    ["All", ...Array.from(new Set(data.map(d => d.network.trim())))], [data]);

  const maxTotal = useMemo(() => Math.max(...data.map(d => d.total), 12), [data]);

  const filtered = useMemo(() => data.filter(d => {
    const q = search.toLowerCase();
    return (
      (d.location.toLowerCase().includes(q) || d.network.toLowerCase().includes(q) || d.notes.toLowerCase().includes(q)) &&
      (filterNetwork === "All" || d.network.trim() === filterNetwork)
    );
  }), [search, filterNetwork, data]);

  const getRank = (location) => data.findIndex(d => d.location === location) + 1;

  return (
    <div style={{ minHeight: "100vh", background: "#080c10", fontFamily: "'Georgia','Times New Roman',serif", color: "#e2e8f0", paddingBottom: 60 }}>

      {/* Header */}
      <div style={{
        padding: "48px 24px 32px", textAlign: "center",
        background: "linear-gradient(180deg,#0d1117 0%,#080c10 100%)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        position: "relative", overflow: "hidden"
      }}>
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "radial-gradient(ellipse 60% 40% at 50% 0%,rgba(251,191,36,0.07) 0%,transparent 70%)",
          pointerEvents: "none"
        }} />
        <div style={{ fontSize: 13, letterSpacing: "0.25em", textTransform: "uppercase", color: "#f59e0b", marginBottom: 12, fontFamily: "monospace" }}>☕ EV Charging Station Review</div>
        <h1 style={{ fontSize: "clamp(28px,5vw,52px)", fontWeight: 400, margin: 0, lineHeight: 1.1, letterSpacing: "-0.02em", color: "#f8fafc" }}>
          The Amped Americano Index
        </h1>
        <p style={{ color: "#94a3b8", fontSize: 15, fontStyle: "italic", maxWidth: 480, margin: "12px auto 0" }}>
          Ranking EV chargers so you know where to plug in — ranked by total cups of coffee
        </p>

        {!loading && (
          <div style={{ display: "flex", gap: 12, marginTop: 28, justifyContent: "center", flexWrap: "wrap" }}>
            {[
              { label: "Stations Reviewed", val: data.length },
              { label: "Networks", val: networks.length - 1 },
              { label: "Top Score", val: `${data[0]?.total ?? "--"} cups` }
            ].map(s => (
              <div key={s.label} style={{
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 10, padding: "10px 20px", textAlign: "center"
              }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#f8fafc" }}>{s.val}</div>
                <div style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Live / fallback indicator */}
        <div style={{ marginTop: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <div style={{
            width: 7, height: 7, borderRadius: "50%",
            background: loading ? "#f59e0b" : isLive ? "#22c55e" : "#94a3b8",
            boxShadow: `0 0 6px ${loading ? "#f59e0b" : isLive ? "#22c55e" : "#94a3b8"}`
          }} />
          <span style={{ fontSize: 11, fontFamily: "monospace", color: "#475569" }}>
            {loading
              ? "Fetching live data…"
              : isLive
                ? `Live · refreshed ${lastUpdated?.toLocaleTimeString()}`
                : "Showing saved snapshot · deploy publicly for live updates"}
          </span>
          {!loading && (
            <button onClick={fetchData} style={{
              background: "none", border: "none", color: "#475569", cursor: "pointer",
              fontSize: 11, fontFamily: "monospace", textDecoration: "underline", padding: 0
            }}>refresh</button>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "80px 24px", color: "#475569" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>☕</div>
          <div style={{ fontSize: 16 }}>Brewing your data…</div>
        </div>
      ) : (
        <>
          {/* Controls */}
          <div style={{ padding: "24px 24px 16px", maxWidth: 900, margin: "0 auto" }}>
            <input
              type="text"
              placeholder="Search by location, network, or notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: "100%", padding: "14px 18px",
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12, color: "#f8fafc", fontSize: 15, outline: "none",
                boxSizing: "border-box", fontFamily: "inherit", marginBottom: 14
              }}
              onFocus={e => e.target.style.borderColor = "rgba(245,158,11,0.5)"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {networks.map(n => (
                <button key={n} onClick={() => setFilterNetwork(n)} style={{
                  padding: "6px 14px", borderRadius: 99, border: "1px solid",
                  borderColor: filterNetwork === n ? "#f59e0b" : "rgba(255,255,255,0.12)",
                  background: filterNetwork === n ? "rgba(245,158,11,0.15)" : "transparent",
                  color: filterNetwork === n ? "#f59e0b" : "#94a3b8",
                  fontSize: 13, cursor: "pointer", fontFamily: "monospace", letterSpacing: "0.05em"
                }}>{n}</button>
              ))}
            </div>
            <div style={{ marginTop: 12, fontSize: 13, color: "#475569" }}>
              Showing {filtered.length} of {data.length} stations · sorted by total cups
            </div>
          </div>

          {/* Cards */}
          <div style={{
            maxWidth: 900, margin: "0 auto", padding: "0 24px",
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16
          }}>
            {filtered.map((d) => {
              const rank = getRank(d.location);
              const colors = getNetworkColor(d.network);
              const isTop3 = rank <= 3;
              return (
                <div key={d.location} style={{
                  background: `linear-gradient(145deg,${colors.bg} 0%,#0d1117 100%)`,
                  border: `1px solid ${isTop3 ? colors.accent + "40" : "rgba(255,255,255,0.07)"}`,
                  borderRadius: 16, padding: "20px", position: "relative", overflow: "hidden",
                  transition: "transform 0.2s,box-shadow 0.2s",
                  boxShadow: isTop3 ? `0 4px 24px ${colors.accent}18` : "none"
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 8px 32px ${colors.accent}25`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = isTop3 ? `0 4px 24px ${colors.accent}18` : "none"; }}
                >
                  {isTop3 && <div style={{ position: "absolute", top: 0, left: "20%", right: "20%", height: 1, background: `linear-gradient(90deg,transparent,${colors.accent}80,transparent)` }} />}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ fontFamily: "monospace", fontSize: 13, color: isTop3 ? colors.accent : "#475569", fontWeight: 700, minWidth: 28 }}>
                        {getRankEmoji(rank) || `#${rank}`}
                      </div>
                      <span style={{
                        background: colors.badge + "33", color: colors.accent,
                        border: `1px solid ${colors.accent}44`, borderRadius: 6,
                        padding: "2px 9px", fontSize: 11, fontFamily: "monospace", fontWeight: 700
                      }}>{d.network}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
                      <span style={{ fontSize: 26, fontWeight: 700, color: colors.accent, lineHeight: 1 }}>{d.total}</span>
                      <span style={{ fontSize: 11, color: "#475569", fontFamily: "monospace" }}>/ {maxTotal}</span>
                    </div>
                  </div>

                  <div style={{ fontSize: 16, fontWeight: 600, color: "#f1f5f9", lineHeight: 1.3, marginBottom: 4 }}>{d.location}</div>
                  <CupBar total={d.total} max={maxTotal} color={colors.accent} />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    {[
                      { label: "Trash/Squeegee/Canopy", val: d.trash, max: 3 },
                      { label: "Distance", val: d.distance, max: 2 },
                      { label: "Speed", val: d.speed, max: 2 },
                      { label: "Amenities", val: d.amenities, max: 2 },
                      { label: "Pricing", val: d.pricing, max: 2 },
                      { label: "Extra Shots", val: d.extraShots, max: 1 },
                    ].map(s => (
                      <div key={s.label}>
                        <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4, fontFamily: "monospace" }}>{s.label}</div>
                        <ScoreBar value={s.val} max={s.max} color={colors.accent} />
                      </div>
                    ))}
                  </div>

                  {d.notes && (
                    <div style={{
                      marginTop: 14, padding: "8px 12px",
                      background: "rgba(255,255,255,0.04)", borderRadius: 8,
                      borderLeft: `2px solid ${colors.accent}60`,
                      fontSize: 12, color: "#94a3b8", fontStyle: "italic", lineHeight: 1.5
                    }}>{d.notes}</div>
                  )}
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 24px", color: "#475569" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>☕</div>
              <div>No stations match your search.</div>
            </div>
          )}

          {/* Legend */}
          <div style={{ maxWidth: 900, margin: "32px auto 0", padding: "0 24px" }}>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "16px 20px" }}>
              <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: "0.15em", fontFamily: "monospace", marginBottom: 12 }}>Scoring Key</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", fontSize: 12, color: "#64748b" }}>
                <span>🗑️ Trash/Squeegee/Canopy: 0–3 pts</span>
                <span>📍 Distance from highway: 0–2 pts</span>
                <span>⚡ Charging speed: 0–2 pts</span>
                <span>🏪 Nearby amenities: 0–2 pts</span>
                <span>💰 Pricing: 0–2 pts</span>
                <span>☕ Extra shots (bonus): 0–1 pts</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
