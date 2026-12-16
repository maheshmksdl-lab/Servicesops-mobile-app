import { useState } from "react";
import { Bell, MagnifyingGlass, Plus, Sparkle, Warning, CalendarCheck, Star, Tray, ClipboardText, Wrench, Buildings, Cube, Handshake, PhoneCall, PencilSimpleLine, SignOut, Moon, Sun, CaretRight, Question, ChatsCircle, PaperPlaneRight, Check, Gear, Info } from "@phosphor-icons/react";
import { useNav } from "../navigation/nav";
import { useStore } from "../navigation/store";
import { AppBar, Page, Card, Section, Badge, Button, IconBtn, Kpi, Bars, Donut, Progress, ListRow, Gate, Empty, SearchBar, SheetBody, Toggle, Segmented, Avatar, EviTag, TextArea, Field, Chip, ChipRow, KV, Banner } from "../components/ui";
import { SyncPill } from "../layouts/AppShell";
import { JobCard } from "./shared";
import { canOpen, sees, money, REVENUE_WEEK, CUSTOMERS, ROLE_BLURB, ROLES, TECHS, type Role } from "../mock-data/data";

export type Att = { level: "red" | "amber" | "blue"; title: string; detail: string; to: string; cta: string };
export function useAttention(): Att[] {
  const { s } = useStore(); const { role } = useNav(); const out: Att[] = [];
  out.push({ level: "red", title: "Stop work: JOB-4106 · Metro Hospital", detail: "Sarah Wilson reported an unsafe condition: refrigerant odour in plant room.", to: "jobs/106", cta: "Review" });
  const inc = s.jobs.filter(j => j.status === "Incomplete").length;
  if (inc) out.push({ level: "amber", title: `${inc} visit could not be finished`, detail: "Decide whether to rebook, charge a call-out fee or cancel", to: "followup", cta: "Decide" });
  s.jobs.filter(j => j.slaBreached).forEach(j => out.push({ level: "red", title: `${j.jobId} · ${j.customer}`, detail: "SLA breached 20 minutes ago", to: `jobs/${j.id}`, cta: "Open job" }));
  const rts = s.workOrders.filter(w => w.status === "Ready to schedule").length; if (rts) out.push({ level: "amber", title: `${rts} work orders ready to schedule`, detail: "No visit booked yet", to: "dispatch", cta: "Dispatch" });
  const nr = s.requests.filter(r => r.status === "New").length; if (nr) out.push({ level: "blue", title: `${nr} new requests`, detail: "Review and convert to work orders", to: "requests", cta: "Review" });
  if (sees.money(role)) { const od = s.invoices.filter(i => i.status === "Overdue"); if (od.length) out.push({ level: "red", title: `${od.length} invoices overdue`, detail: `${money(od.reduce((a, i) => a + i.amount - i.paid, 0))} outstanding`, to: "billing", cta: "Collect" }); }
  const st = s.estimates.filter(e => e.status === "Sent" && (e.staleDays ?? 0) >= 3).length; if (st) out.push({ level: "blue", title: `${st} estimate unanswered 3+ days`, detail: "Follow up with the customer", to: "billing", cta: "Follow up" });
  return out;
}
export const openPath = (nav: ReturnType<typeof useNav>, to: string) => {
  if (to === "followup") nav.openIn("dispatch", "followup"); else if (to === "dispatch") nav.openIn("dispatch"); else if (to === "billing") nav.openIn("more", "billing"); else if (to === "requests") nav.openIn("work"); else nav.go(to);
};

function AttentionItem({ a }: { a: Att }) {
  const nav = useNav();
  return (<div className={`attn ${a.level}`}><div style={{ flex: 1, minWidth: 0 }}><div className="row-title">{a.title}</div><div className="row-sub">{a.detail}</div></div><Button size="sm" variant="secondary" onClick={() => openPath(nav, a.to)}>{a.cta}</Button></div>);
}

export function HomeScreen() {
  const nav = useNav(); const { s } = useStore(); const { role, push, openIn, openSheet } = nav; const unread = s.notifications.filter(n => n.unread).length;
  const att = useAttention(); const w = s.homeWidgets; const today = s.jobs.filter(j => j.day === "Today").sort((a, b) => a.time.localeCompare(b.time));
  const money_ = sees.money(role);
  return (
    <>
      <AppBar menu title="Home" subtitle="Mon, Dec 15 · 10:15" actions={<><SyncPill /><IconBtn label="Search" onClick={() => push("search")}><MagnifyingGlass size={22} /></IconBtn><IconBtn label="Notifications" badge={unread} onClick={() => push("notifications")}><Bell size={22} /></IconBtn></>} />
      <Page>
        <div className="greeting"><div className="title-lg">Good morning, Alex</div><p>{att.filter(a => a.level === "red").length} urgent · {today.length} visits today</p></div>
        <div style={{ display: "flex", gap: 8 }}><Button full icon={<Plus size={18} weight="bold" />} onClick={() => openSheet(<CreateSheet />)}>Create</Button><Button full variant="secondary" icon={<Sparkle size={18} weight="fill" color="var(--primary)" />} onClick={() => push("evi")}>Ask EVI</Button></div>
        <Gate skeleton={<><div className="skeleton" style={{ height: 96 }} /><div className="skeleton" style={{ height: 200 }} /></>}>
          <Section title="Today in numbers">
            <div className="kpi-grid">
              <Kpi label="Visits today" value={today.length} trend={`${today.filter(j => j.status === "Completed").length} done`} onClick={() => openIn("work")} />
              <Kpi label="In progress" value={s.jobs.filter(j => ["En route", "On site"].includes(j.status)).length} trend="techs on the road / on site" />
              <Kpi label="New requests" value={s.requests.filter(r => r.status === "New").length} trend="awaiting review" onClick={() => openIn("work")} />
              <Kpi label="Techs free" value={TECHS.filter(t => t.avail === "Available").length} trend={`of ${TECHS.length}`} />
            </div>
          </Section>
          {w.includes("attention") && <Section title="Needs attention" action={<button className="strong small" onClick={() => push("attention")}>View all ({att.length})</button>}>{att.slice(0, 3).map((a, i) => <AttentionItem key={i} a={a} />)}</Section>}
          {w.includes("visits") && <Section title="Today's visits" action={<button className="strong small" onClick={() => openIn("work")}>All jobs</button>}>{today.slice(0, 3).map(j => <JobCard key={j.id} j={j} />)}</Section>}
          {w.includes("money") && money_ && (
            <Section title="Money collected"><Card><div className="spread"><div><div className="kpi-v num" style={{ fontSize: 26 }}>{money(28100)}</div><div className="small muted">this week · goal {money(40000)}</div></div><Badge tone="success">70%</Badge></div><div style={{ margin: "10px 0" }}><Progress value={70} /></div><Bars data={REVENUE_WEEK} height={110} fmt={n => `${(n / 1000).toFixed(1)}k`} highlight={4} /></Card></Section>
          )}
          {w.includes("agents") && canOpen(role, "agents") && (
            <Section title="AI agents" action={<EviTag />}><Card pad={false}><div style={{ padding: "0 14px" }}>{s.agents.filter(a => a.on).slice(0, 3).map(a => <ListRow key={a.key} title={a.name} sub={a.findings[0]?.title ?? "Nothing to review"} onClick={() => openIn("more", "agent", { id: a.key })} />)}</div></Card></Section>
          )}
          {w.includes("activity") && (
            <Section title="Recent activity"><Card><div className="tl">{[["Estimate approved · EST-3312", "Today 09:30"], ["Job JOB-4102 on site", "Today 09:40"], ["Request REQ-1042 received", "Today 08:42"], ["Invoice INV-10481 sent", "Dec 12"]].map(([a, b]) => <div className="tl-i" key={a}><b>{a}</b><span>{b}</span></div>)}</div></Card></Section>
          )}
          {w.includes("favorites") && s.favorites.length > 0 && <Section title="Favorites"><ChipRow>{s.favorites.map(f => <Chip key={f} label={f} onClick={() => { const m = f.toLowerCase(); openIn(m === "dispatch" ? "dispatch" : "more", m === "dispatch" ? undefined : m); }} />)}</ChipRow></Section>}
        </Gate>
        <Button variant="text" icon={<Gear size={18} />} onClick={() => openSheet(<CustomizeHome />)}>Customize Home</Button>
      </Page>
    </>
  );
}

export function CustomizeHome() {
  const { s, mut } = useStore(); const { closeSheet, toast, role } = useNav();
  const all = [["attention", "Needs attention"], ["visits", "Today's visits"], ["money", "Money collected"], ["activity", "Recent activity"], ["agents", "AI agents"], ["favorites", "Favorites"]];
  return (<SheetBody title="Customize Home" footer={<Button full onClick={() => { closeSheet(); toast("Home updated"); }}>Done</Button>}>
    <p className="small muted" style={{ marginBottom: 8 }}>Choose what shows on Home. Saved on this device. Managers can also assign a dashboard to a role in Settings.</p>
    {all.filter(([k]) => k !== "money" || sees.money(role)).map(([k, l]) => <Toggle key={k} label={l} on={s.homeWidgets.includes(k)} onChange={b => mut(d => { d.homeWidgets = b ? [...d.homeWidgets, k] : d.homeWidgets.filter(x => x !== k); })} />)}
  </SheetBody>);
}

export function AttentionScreen() {
  const att = useAttention(); const [lvl, setLvl] = useState("all");
  const list = att.filter(a => lvl === "all" || a.level === lvl);
  return (<><AppBar title="Needs attention" subtitle={`${att.length} items, most urgent first`} /><Page>
    <ChipRow>{[["all", "All"], ["red", "Urgent"], ["amber", "Soon"], ["blue", "FYI"]].map(([k, l]) => <Chip key={k} label={l} selected={lvl === k} onClick={() => setLvl(k)} />)}</ChipRow>
    <Gate isEmpty={list.length === 0} empty={<Empty icon={<Check size={32} />} title="All clear" body="Nothing needs your attention right now." />}>{list.map((a, i) => <AttentionItem key={i} a={a} />)}</Gate></Page></>);
}

export function CreateSheet() {
  const nav = useNav(); const { role, openIn, push, closeSheet } = nav;
  const items: { l: string; i: React.ReactNode; show: boolean; f: () => void }[] = [
    { l: "New request", i: <Tray size={22} />, show: canOpen(role, "requests"), f: () => nav.go("requests/new") },
    { l: "New work order", i: <ClipboardText size={22} />, show: role !== "Technician", f: () => nav.go("wo/new") },
    { l: "New job", i: <Wrench size={22} />, show: role !== "Technician", f: () => nav.go("jobs/new") },
    { l: "New customer", i: <Buildings size={22} />, show: canOpen(role, "customers"), f: () => nav.go("customers/new") },
    { l: "Log a call", i: <PhoneCall size={22} />, show: canOpen(role, "customers"), f: () => openIn("more", "log-call") },
    { l: "Draft request from notes", i: <PencilSimpleLine size={22} />, show: canOpen(role, "requests"), f: () => openIn("work", "draft-notes") },
    { l: "New asset", i: <Cube size={22} />, show: true, f: () => openIn("records", "asset-new") },
    { l: "New partner", i: <Handshake size={22} />, show: canOpen(role, "partners"), f: () => openIn("records", "partner-new") },
  ];
  return <SheetBody title="Create">{items.filter(i => i.show).map(i => <button key={i.l} className="action-row" onClick={() => { closeSheet(); i.f(); }}>{i.i}{i.l}</button>)}</SheetBody>;
}

export function NotificationsScreen() {
  const { s, mut } = useStore(); const nav = useNav(); const unread = s.notifications.filter(n => n.unread).length;
  return (<><AppBar title="Notifications" subtitle={unread ? `${unread} unread` : "All caught up"} actions={<Button variant="text" size="sm" disabled={!unread} onClick={() => { mut(d => d.notifications.forEach(n => (n.unread = false))); nav.toast("Marked all as read"); }}>Mark all read</Button>} />
    <Page gap={8}><Gate isEmpty={s.notifications.length === 0} empty={<Empty icon={<Bell size={32} />} title="No notifications" body="Messages for your role appear here." />}>
      {s.notifications.map(n => (<Card key={n.id} onClick={() => { mut(d => { const x = d.notifications.find(y => y.id === n.id); if (x) x.unread = false; }); openPath(nav, n.to); }}>
        <div className="row-flex" style={{ alignItems: "flex-start" }}>{n.unread && <i className="trade-dot" style={{ background: "var(--primary)", marginTop: 8 }} />}<div style={{ flex: 1 }}><div className="spread"><div className="row-title">{n.title}</div><span className="small muted">{n.at}</span></div><div className="row-sub">{n.body}</div></div></div></Card>))}
    </Gate></Page></>);
}

export function SearchScreen() {
  const { s } = useStore(); const nav = useNav(); const [q, setQ] = useState(""); const t = q.trim().toLowerCase();
  const groups = t.length < 2 ? [] : [
    { g: "Customers", r: s.customers.filter(c => c.name.toLowerCase().includes(t)).map(c => ({ t: c.name, s: c.location, to: `customers/${c.id}` })) },
    { g: "Jobs", r: s.jobs.filter(j => (j.jobId + j.customer + j.name).toLowerCase().includes(t)).map(j => ({ t: `${j.jobId} · ${j.customer}`, s: j.name, to: `jobs/${j.id}` })) },
    { g: "Work orders", r: s.workOrders.filter(w => (w.number + w.customer + w.title).toLowerCase().includes(t)).map(w => ({ t: `${w.number} · ${w.customer}`, s: w.title, to: `wo/${w.id}` })) },
    { g: "Assets", r: s.assets.filter(a => (a.name + a.serial + a.customer).toLowerCase().includes(t)).map(a => ({ t: a.name, s: a.customer, to: `assets/${a.id}` })) },
    ...(canOpen(nav.role, "billing") ? [{ g: "Invoices", r: s.invoices.filter(i => (i.number + i.customer).toLowerCase().includes(t)).map(i => ({ t: i.number, s: i.customer, to: `billing/${i.number}` })) }] : []),
  ].filter(x => x.r.length);
  return (<><AppBar title="Search" /><Page>
    <div className="searchbar"><div className="search-in"><MagnifyingGlass size={18} /><input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Customers, jobs, work orders, assets…" aria-label="Search" /></div></div>
    {t.length < 2 ? <><p className="small muted">Recent</p><ChipRow>{["Acme", "JOB-4102", "Chiller", "INV-10481"].map(x => <Chip key={x} label={x} onClick={() => setQ(x)} />)}</ChipRow></>
      : groups.length === 0 ? <Empty icon={<MagnifyingGlass size={32} />} title={`No results for “${q}”`} body="Search by number, customer or equipment name." />
      : groups.map(g => <Section key={g.g} title={g.g}><div className="list-card">{g.r.map(r => <ListRow key={r.to} title={r.t} sub={r.s} onClick={() => nav.go(r.to)} />)}</div></Section>)}
  </Page></>);
}

const EVI_ANSWERS = (role: Role, s: ReturnType<typeof useStore>["s"]) => (q: string): { a: string; src: string } => {
  const t = q.toLowerCase();
  if (/attention|urgent|priority/.test(t)) return { a: "3 things need you: Stop work on JOB-4106 (Metro Hospital), a visit that could not be finished, and 2 work orders ready to schedule.", src: "Jobs, Work orders · live records" };
  if (/free|available|who/.test(t)) return { a: "Available now: Ravi Kumar, Chris Walker, James Lee. Michael Thomas, Sarah Wilson and Emily Johnson are on jobs.", src: "Technician schedule · today" };
  if (/overdue|invoice|owe|money/.test(t)) return sees.money(role) ? { a: "2 invoices are overdue: INV-10480 City Facilities ($12,400) and INV-10479 Lakeside Resort ($9,200).", src: "Billing · invoices" } : { a: "I can't show money figures for your role.", src: "Role access" };
  if (/stock|part|low/.test(t)) return { a: "Low stock: Contactor 40A (1 left, reorder at 4) and Elevator door sensor (2 left, reorder at 3).", src: "Inventory · parts" };
  if (/schedule|ready/.test(t)) return { a: "WO-2040 (Acme, High) and WO-2034 (Harbor View, Low) are ready to schedule.", src: "Work orders" };
  return { a: "I can't answer that yet. Try “what needs attention”, “who is free”, “overdue invoices” or “low stock”.", src: "No matching records" };
};
export function EviScreen() {
  const { s } = useStore(); const { role } = useNav(); const [q, setQ] = useState(""); const [msgs, setMsgs] = useState<{ me?: string; a?: string; src?: string }[]>([{ a: "Hi, I'm EVI. I answer from your company's own records and only what your role may open. I change, send and book nothing.", src: "ServiceOps assistant" }]);
  const ask = (text: string) => { if (!text.trim()) return; const r = EVI_ANSWERS(role, s)(text); setMsgs(m => [...m, { me: text }, { a: r.a, src: r.src }]); setQ(""); };
  return (<><AppBar title="Ask EVI" subtitle="Answers from your records" actions={<EviTag />} />
    <div className="body"><div className="chat">{msgs.map((m, i) => m.me ? <div key={i} className="bubble me">{m.me}</div> : <div key={i} className="bubble evi">{m.a}<small>Source: {m.src}</small></div>)}</div>
      <ChipRow>{["What needs attention?", "Who is free?", "Overdue invoices", "Low stock"].map(x => <Chip key={x} label={x} onClick={() => ask(x)} />)}</ChipRow></div>
    <div className="footer-bar"><div className="search-in" style={{ flex: 1, height: 48, display: "flex" }}><input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && ask(q)} placeholder="Ask a question" aria-label="Ask EVI" style={{ flex: 1, border: 0, outline: 0, background: "none" }} /></div><button className="icon-btn" style={{ background: "var(--primary)" }} aria-label="Send" onClick={() => ask(q)}><PaperPlaneRight size={20} weight="fill" /></button></div></>);
}

export function ProfileScreen() {
  const { role, setRole, theme, setTheme, push, setStage, toast, openIn } = useNav(); const { s, mut } = useStore(); const tech = role === "Technician";
  return (<><AppBar title="Profile" /><Page>
    <Card><div className="row-flex"><Avatar name={tech ? "Chris Walker" : "Alex Morgan"} size={56} /><div><div className="title-lg" style={{ fontSize: 18 }}>{tech ? "Chris Walker" : "Alex Morgan"}</div><div className="row-sub">{tech ? "chris.walker@serviceops.com" : "demo@serviceops.dev"}</div><Badge tone="primary" dot={false}>{role}</Badge></div></div></Card>
    <Section title="Switch role (demo)"><Card pad={false}><div style={{ padding: "0 14px" }}>{ROLES.map(r => <ListRow key={r} title={r} sub={ROLE_BLURB[r]} chevron={false} trailing={r === role ? <Check size={20} color="var(--primary-text)" weight="bold" /> : undefined} onClick={() => { setRole(r); toast(`Now viewing as ${r}`, "info"); }} />)}</div></Card></Section>
    <div className="list-card">
      <ListRow title="Preferences" sub="Appearance, notifications, sync" onClick={() => push("preferences")} />
      <ListRow title="Help and support" onClick={() => push("help")} />
      <ListRow title="Notifications" onClick={() => push("notifications")} />
    </div>
    <Toggle label="Dark mode" on={theme === "dark"} onChange={b => setTheme(b ? "dark" : "light")} />
    {tech && <Toggle label="Share my location" sub="Working hours only. Customers see “On the way” while you travel." on={s.shareLocation} onChange={b => { mut(d => (d.shareLocation = b)); toast(b ? "Location sharing on" : "Location sharing off", "info"); }} />}
    <Button variant="secondary" icon={<SignOut size={18} />} onClick={() => setStage("login")}>Sign out</Button>
  </Page></>);
}

export function PreferencesScreen() {
  const { theme, setTheme, toast } = useNav(); const [layout, setLayout] = useState("clean"); const [size, setSize] = useState("md"); const [n, setN] = useState({ push: true, sla: true, assign: true, bill: false }); const [brand, setBrand] = useState("amber");
  return (<><AppBar title="Preferences" /><Page>
    <Section title="Appearance"><Card><Field label="Theme"><Segmented value={theme} onChange={v => setTheme(v as "light" | "dark")} options={[{ key: "light", label: "Light" }, { key: "dark", label: "Dark" }]} /></Field>
      <div style={{ height: 12 }} /><Field label="Home layout"><Segmented value={layout} onChange={setLayout} options={[{ key: "classic", label: "Classic" }, { key: "compact", label: "Compact" }, { key: "clean", label: "Clean" }, { key: "minimal", label: "Minimal" }]} /></Field>
      <div style={{ height: 12 }} /><Field label="Text size"><Segmented value={size} onChange={setSize} options={[{ key: "sm", label: "Small" }, { key: "md", label: "Default" }, { key: "lg", label: "Large" }]} /></Field>
      <div style={{ height: 12 }} /><Field label="Company colour theme" helper="Set by a manager in Settings → Appearance. Light mode only."><ChipRow>{["amber", "blue", "green", "red"].map(c => <Chip key={c} label={c} selected={brand === c} onClick={() => setBrand(c)} />)}</ChipRow></Field></Card></Section>
    <Section title="Notifications"><Card><Toggle label="Push notifications" on={n.push} onChange={b => setN({ ...n, push: b })} /><Toggle label="SLA at risk" on={n.sla} onChange={b => setN({ ...n, sla: b })} /><Toggle label="Job assigned or changed" on={n.assign} onChange={b => setN({ ...n, assign: b })} /><Toggle label="Billing updates" on={n.bill} onChange={b => setN({ ...n, bill: b })} /></Card></Section>
    <Button onClick={() => toast("Preferences saved")}>Save preferences</Button>
  </Page></>);
}
