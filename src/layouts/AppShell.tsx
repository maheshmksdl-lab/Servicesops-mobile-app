import { useEffect, type ReactNode } from "react";
import { SquaresFour, Wrench, Truck, Buildings, List, Receipt, Package, Clock, Van, Sun, ListChecks, WifiSlash, CloudCheck, Star } from "@phosphor-icons/react";
import { useNav, roleTabsFor, ROOTS, type Tab } from "../navigation/nav";
import { useStore } from "../navigation/store";
import { canOpen } from "../mock-data/data";
import { modulesFor, type Mod } from "../navigation/modules";
import { ConfirmDialog, Toasts, Avatar } from "../components/ui";
import { SCREENS } from "../screens";
import logo from "../assets/logo.png";
import logoLight from "../assets/logo-light.png";
import { AuthFlow } from "../screens/auth";

const TAB_META = (role: string): Record<Tab, { label: string; icon: ReactNode }> => ({
  home: { label: "Home", icon: <SquaresFour size={24} /> }, work: { label: "Work", icon: <Wrench size={24} /> },
  dispatch: canOpen(role as never, "dispatch") ? { label: "Dispatch", icon: <Truck size={24} /> } : { label: "Billing", icon: <Receipt size={24} /> },
  records: { label: "Records", icon: <Buildings size={24} /> }, more: { label: "More", icon: <List size={24} /> },
  today: { label: "Today", icon: <Sun size={24} /> }, jobs: { label: "Jobs", icon: <Wrench size={24} /> }, van: { label: "Van", icon: <Van size={24} /> }, time: { label: "Time", icon: <Clock size={24} /> },
});

export function BottomNav() {
  const { tab, role, setTab, setDrawer, route } = useNav(); const { s } = useStore();
  const tabs = roleTabsFor(role); const meta = TAB_META(role);
  const badge = (t: Tab) => t === "work" ? s.workOrders.filter(w => w.status === "New").length : t === "dispatch" && canOpen(role, "dispatch") ? s.workOrders.filter(w => w.status === "Ready to schedule").length : 0;
  return (
    <nav className="bottomnav" aria-label="Primary">
      {tabs.map(t => (
        <button key={t} className={tab === t ? "sel" : ""} aria-current={tab === t ? "page" : undefined} onClick={() => (t === "more" ? (tab === "more" ? setTab("more") : setTab("more")) : setTab(t))}>
          <span className="pill">{meta[t].icon}{badge(t) > 0 && <span className="nav-badge">{badge(t)}</span>}</span>{meta[t].label}
        </button>
      ))}
    </nav>
  );
}

export function Drawer() {
  const { drawer, setDrawer, role, openIn, tab, route, setRole } = useNav(); const { s, mut } = useStore();
  if (!drawer) return null;
  const mods = modulesFor(role); const groups = Array.from(new Set(mods.map(m => m.group)));
  const open = (m: Mod) => { if (m.target.seg) mut(d => { d.ui[m.target.seg![0]] = m.target.seg![1]; }); openIn(m.target.tab, m.target.name); };
  const counts: Record<string, number> = { wo: s.workOrders.filter(w => w.status === "New").length, dispatch: s.workOrders.filter(w => w.status === "Ready to schedule").length, requests: s.requests.filter(r => r.status === "New").length };
  const cur = (m: Mod) => tab === m.target.tab && (m.target.name ? route.name === m.target.name : !m.target.seg || s.ui[m.target.seg[0]] === m.target.seg[1]);
  return (
    <>
      <div className="scrim" style={{ zIndex: 89 }} onClick={() => setDrawer(false)} />
      <aside className="drawer" aria-label="Navigation drawer">
        <div className="drawer-head"><img className="light-logo" src={logo} alt="ServiceOps" /><img className="dark-logo" src={logoLight} alt="ServiceOps" /></div>
        <div className="drawer-scroll">
          {s.favorites.length > 0 && role !== "Technician" && <><div className="drawer-group">Favorites</div>{s.favorites.map(f => { const m = mods.find(x => x.label === f); return m ? <button key={f} className="drawer-item" onClick={() => open(m)}><Star size={22} weight="fill" color="var(--primary)" />{f}</button> : null; })}</>}
          {groups.map(g => (
            <div key={g}>{g && <div className="drawer-group">{g}</div>}
              {mods.filter(m => m.group === g).map(m => <button key={m.key} className={`drawer-item ${cur(m) ? "sel" : ""}`} onClick={() => open(m)}>{m.icon()}{m.label}{counts[m.key] ? <span className="cnt">{counts[m.key]}</span> : null}</button>)}
            </div>
          ))}
        </div>
        <div className="drawer-foot"><button className="drawer-item" style={{ padding: 0 }} onClick={() => { setDrawer(false); openIn("more", "profile"); }}><Avatar name={role === "Technician" ? "Chris Walker" : "Alex Morgan"} /><span style={{ lineHeight: "18px" }}>{role === "Technician" ? "Chris Walker" : "Alex Morgan"}<br /><small className="muted">{role}</small></span></button></div>
      </aside>
    </>
  );
}

export function SyncPill() {
  const { online, setOnline, openSheet, toast } = useNav();
  return (
    <button className="sync" style={{ background: online ? "var(--success-bg)" : "var(--warning-bg)", color: online ? "var(--success)" : "var(--warning)" }} aria-label={online ? "Synced" : "Offline, changes saved on this device"}
      onClick={() => { setOnline(!online); toast(online ? "Offline: changes are kept on this phone" : "Back online: 3 changes synced", online ? "info" : "success"); }}>
      {online ? <CloudCheck size={14} weight="fill" /> : <WifiSlash size={14} weight="fill" />}<span className="sync-t">{online ? "Synced" : "Offline"}</span>
    </button>
  );
}

export function PhoneContent() {
  const { stage, route, stack, dir, sheet, closeSheet, drawer, setStage, role } = useNav();
  if (stage !== "app") return <AuthFlow />;
  const Screen = SCREENS[route.name] ?? (() => <div className="body"><p>Screen "{route.name}" not found.</p></div>);
  const root = stack.length === 1;
  return (
    <>
      <div className={`screen ${dir === "back" ? "back" : ""}`} key={route.key}><Screen params={route.params ?? {}} /></div>
      {root && <BottomNav />}
      <Drawer />
      {sheet && <><div className="scrim" onClick={closeSheet} /><div className="sheet" role="dialog" aria-modal="true">{sheet}</div></>}
      <ConfirmDialog />
      <Toasts />
    </>
  );
}
