import { useEffect, useState, type CSSProperties } from "react";
import { useNav, type DemoState } from "../navigation/nav";
import { useStore } from "../navigation/store";
import { ROLES, ROLE_BLURB } from "../mock-data/data";
import { PhoneContent } from "./AppShell";
import logo from "../assets/logo.png";

interface Dev { key: string; label: string; w: number; h: number; sat: number; sab: number; os: "ios" | "android" }
export const DEVICES: Dev[] = [
  { key: "se", label: "iPhone SE · 375×667", w: 375, h: 667, sat: 20, sab: 0, os: "ios" },
  { key: "i15", label: "iPhone 15 · 393×852", w: 393, h: 852, sat: 47, sab: 34, os: "ios" },
  { key: "i15max", label: "iPhone 15 Pro Max · 430×932", w: 430, h: 932, sat: 54, sab: 34, os: "ios" },
  { key: "small", label: "Small Android · 360×640", w: 360, h: 640, sat: 24, sab: 16, os: "android" },
  { key: "s24", label: "Galaxy S24 · 360×780", w: 360, h: 780, sat: 28, sab: 16, os: "android" },
  { key: "pixel", label: "Pixel 8 · 412×915", w: 412, h: 915, sat: 30, sab: 16, os: "android" },
];
const JUMPS: [string, string][] = [
  ["Home dashboard", "home"], ["Needs attention", "attention"], ["Requests", "requests"], ["New request", "requests/new"], ["Request detail", "requests/REQ-1042"], ["Work order", "wo/2040"], ["New work order", "wo/new"],
  ["Job detail", "jobs/101"], ["New job", "jobs/new"], ["Dispatch", "dispatch"], ["Optimize the day", "optimize"], ["Customer", "customers/acme-industrial"], ["Asset", "assets/1"],
  ["Invoice", "billing/INV-10481"], ["Billing", "billing"], ["Reports", "reports"], ["Settings", "settings"], ["Notifications", "notifications"], ["Technician job", "tech/102"],
];

function StatusIcons({ online }: { online: boolean }) {
  return (
    <span className="sb-icons">
      {!online && (
        <svg width="15" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" /></svg>
      )}
      {online && (
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
      )}
      {online && (
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
          <path d="M7.5 2.2c2.1 0 4 .8 5.5 2.1l1.1-1.1A9.3 9.3 0 0 0 7.5.6 9.3 9.3 0 0 0 .9 3.2L2 4.3a7.8 7.8 0 0 1 5.5-2.1z" />
          <path d="M7.5 5.3c1.3 0 2.4.5 3.3 1.2l1.1-1.1A6.3 6.3 0 0 0 7.5 3.7c-1.7 0-3.2.6-4.4 1.7l1.1 1.1c.9-.7 2-1.2 3.3-1.2z" />
          <path d="M7.5 8.3c.5 0 .9.2 1.2.4L7.5 10 6.3 8.7c.3-.2.7-.4 1.2-.4z" />
        </svg>
      )}
      <svg width="26" height="12" viewBox="0 0 26 12" fill="none">
        <rect x="0.5" y="0.5" width="22" height="11" rx="3" stroke="currentColor" opacity=".4" />
        <rect x="2" y="2" width="17" height="8" rx="1.8" fill="currentColor" />
        <path d="M24 4v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".45" />
      </svg>
    </span>
  );
}

export function Workspace() {
  const { theme, setTheme, brand, statusBlock, role, setRole, demoState, setDemoState, stage, setStage, go, openIn, online } = useNav(); const { reset } = useStore();
  const [dev, setDev] = useState(DEVICES[1]); const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => { const f = () => setWin({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.dataset.brand = brand; }, [brand]);
  useEffect(() => { document.documentElement.dataset.statusStyle = statusBlock ? "block" : "soft"; }, [statusBlock]);
  const full = win.w < 520; const d = full ? { ...dev, w: win.w, h: win.h } : dev;
  // stage padding (24px each side) + panel width (300px + 1px border) must be subtracted so the frame never overflows
  const pad = full ? 0 : dev.os === "ios" ? 12 : 10; const avail = win.h - 48;
  const scale = full ? 1 : Math.min(1, avail / (d.h + pad * 2), (win.w - 349) / (d.w + pad * 2));
  const style = { "--sat": `${d.sat}px`, "--sab": `${d.sab}px`, width: d.w, height: d.h } as CSSProperties;
  const jump = (p: string) => { if (stage !== "app") setStage("app"); setTimeout(() => (p === "attention" ? openIn("home", "attention") : p === "optimize" ? openIn("dispatch", "optimize") : p === "requests" ? (openIn("work")) : go(p)), 0); };
  const time = "10:15";
  return (
    <div className={`ws ${full ? "fullbleed" : ""}`}>
      <aside className="ws-panel" aria-label="Prototype controls">
        <img className="logo" src={logo} alt="ServiceOps" />
        <div><h1>ServiceOps Mobile</h1><p className="muted small" style={{ marginTop: 4 }}>High-fidelity design prototype</p></div>
        <div className="warn">Design prototype only. Mock data, no backend. Not the production Flutter app.</div>
        <div><h4>Device</h4><div className="ws-opts">{DEVICES.map(x => <button key={x.key} className={dev.key === x.key ? "sel" : ""} onClick={() => setDev(x)}>{x.label}</button>)}</div></div>
        <div><h4>Role (demo switch)</h4><div className="ws-opts">{ROLES.map(r => <button key={r} className={role === r ? "sel" : ""} onClick={() => { setRole(r); if (stage !== "app") setStage("app"); }} title={ROLE_BLURB[r]}>{r}</button>)}</div></div>
        <div><h4>Theme</h4><div className="ws-opts">{(["light", "dark"] as const).map(t => <button key={t} className={theme === t ? "sel" : ""} onClick={() => setTheme(t)}>{t}</button>)}</div></div>
        <div><h4>Screen state (lists & details)</h4><div className="ws-opts">{(["normal", "loading", "empty", "error"] as DemoState[]).map(t => <button key={t} className={demoState === t ? "sel" : ""} onClick={() => setDemoState(t)}>{t}</button>)}</div></div>
        <div><h4>Flow</h4><div className="ws-opts"><button onClick={() => setStage("splash")}>Restart (splash)</button><button onClick={() => setStage("login")}>Login</button><button onClick={() => setStage("onboarding")}>Onboarding</button><button onClick={() => { reset(); }}>Reset data</button></div></div>
        <div><h4>Jump to screen</h4><div className="ws-jump">{JUMPS.map(([l, p]) => <button key={p} onClick={() => jump(p)}>{l}</button>)}</div></div>
      </aside>
      <main className="ws-stage">
        <div style={{ width: (d.w + pad * 2) * scale, height: (d.h + pad * 2) * scale }}>
          <div className={`device ${dev.os}`} style={{ width: d.w + pad * 2, height: d.h + pad * 2, transform: `scale(${scale})`, transformOrigin: "top left", padding: pad }}>
            <div className="notch" />
            <div className={`phone ${dev.os}`} style={style} data-device={dev.key}>
              <div className="statusbar" aria-hidden="true"><span className="sb-time">{time}</span><StatusIcons online={online} /></div>
              <div className="view"><PhoneContent /></div>
              {d.sab > 0 && <div className="homebar" />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
