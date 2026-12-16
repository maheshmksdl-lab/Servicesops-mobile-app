import { useState } from "react";
import { Sparkle, Warning, Lock, LockOpen, Trash, ArrowsClockwise, CaretRight, MapPin, Check, Truck } from "@phosphor-icons/react";
import { useNav } from "../navigation/nav";
import { useStore } from "../navigation/store";
import { AppBar, Page, Card, Section, Badge, Button, Segmented, ListRow, Gate, Empty, Banner, Avatar, SheetBody, Chip, ChipRow, Toggle, Kpi, EviTag, Field, SelectField, DateField, TradeDot, PriorityBadge, SkeletonList } from "../components/ui";
import { SyncPill } from "../layouts/AppShell";
import { JobCard, WOCard } from "./shared";
import { AssignSheet } from "./work";
import { TECHS, STATUS_TONE, TRADE_COLOR, canOpen, type Job } from "../mock-data/data";

export function DispatchScreen() {
  const nav = useNav(); const { s, mut } = useStore(); const view = s.ui.dispatchView; const setView = (v: string) => mut(d => { d.ui.dispatchView = v; });
  const [day, setDay] = useState(15); const queue = s.workOrders.filter(w => w.status === "Ready to schedule"); const fu = s.jobs.filter(j => j.status === "Incomplete");
  const dayName = (d: number) => (d === 15 ? "Today" : d === 16 ? "Tomorrow" : `Dec ${d}`); const jobsOn = s.jobs.filter(j => j.day === dayName(day) || (day === 15 && j.day === "Today"));
  return (
    <>
      <AppBar menu title="Dispatch" subtitle="Mon, Dec 15" actions={<SyncPill />} />
      <div style={{ padding: "12px 16px 0" }}><Segmented value={view} onChange={setView} options={[{ key: "queue", label: "Queue" }, { key: "schedule", label: "Schedule" }, { key: "timeline", label: "Timeline" }, { key: "map", label: "Map" }]} /></div>
      <Page>
        <div style={{ display: "flex", gap: 8 }}><Button full variant="secondary" icon={<Sparkle size={18} color="var(--primary)" weight="fill" />} onClick={() => nav.push("optimize")}>Optimize the day</Button><Button full variant="secondary" icon={<Warning size={18} />} onClick={() => nav.push("followup")}>Follow-up{fu.length ? ` (${fu.length})` : ""}</Button></div>
        {view === "queue" && <Gate isEmpty={queue.length === 0} empty={<Empty icon={<Check size={32} />} title="Queue is clear" body="Every approved work order has a visit booked." />}>
          <Banner tone="warning">2 alerts: JOB-4106 passed SLA; Sarah Wilson is at 7h of 8h.</Banner>
          <Section title={`Ready to schedule · ${queue.length}`}>{queue.map(w => <Card key={w.id}><div onClick={() => nav.push("wo", { id: String(w.id) })}><div className="spread"><span className="small muted">{w.number} · prefers {w.preferred}</span><PriorityBadge p={w.priority} /></div><div className="row-title">{w.title}</div><div className="row-sub">{w.customer} · {w.trade}</div></div><Button full size="sm" style={{ marginTop: 10 }} onClick={() => nav.openSheet(<AssignSheet woId={w.id} />)}>Schedule</Button></Card>)}</Section></Gate>}
        {view === "schedule" && <>
          <div className="daystrip">{[15, 16, 17, 18, 19].map(d => <button key={d} className={day === d ? "sel" : ""} onClick={() => setDay(d)}><span>{["Mon", "Tue", "Wed", "Thu", "Fri"][d - 15]}</span><b>{d}</b></button>)}</div>
          <Gate isEmpty={jobsOn.length === 0} empty={<Empty title="No visits this day" body="Schedule from the Queue tab." />}>
            {TECHS.map(t => { const js = jobsOn.filter(j => j.tech === t.name); return js.length || t.avail === "Available" ? <Section key={t.name} title={`${t.name} · ${t.hours}h`}>{js.length ? js.map(j => <JobCard key={j.id} j={j} showTech={false} />) : <Card><span className="muted small">Free all day · {t.avail}</span></Card>}</Section> : null; })}
          </Gate></>}
        {view === "timeline" && <Gate skeleton={<SkeletonList n={4} />}><Timeline /></Gate>}
        {view === "map" && <DispatchMap />}
      </Page>
    </>
  );
}

function Timeline() {
  const nav = useNav(); const { s } = useStore(); const hrs = Array.from({ length: 11 }, (_, i) => 8 + i); const px = 64;
  return (
    <Card pad={false}><div style={{ overflowX: "auto" }}><div style={{ minWidth: 110 + hrs.length * px }}>
      <div style={{ display: "flex", borderBottom: "1px solid var(--border)", position: "sticky", top: 0 }}><div style={{ width: 110, flex: "none", padding: 8, position: "sticky", left: 0, background: "var(--surface)", zIndex: 2 }} />{hrs.map(h => <div key={h} className="small muted" style={{ width: px, flex: "none", padding: "8px 0 8px 4px", borderLeft: "1px solid var(--border-soft)" }}>{h}:00</div>)}</div>
      {TECHS.filter(t => !["On leave"].includes(t.avail)).map(t => (
        <div key={t.name} style={{ display: "flex", borderBottom: "1px solid var(--border-soft)", height: 56 }}>
          <div style={{ width: 110, flex: "none", padding: "8px", position: "sticky", left: 0, background: "var(--surface)", zIndex: 2, fontSize: 13, fontWeight: 600, color: "var(--text)", display: "flex", alignItems: "center" }}>{t.name.split(" ")[0]}<br /></div>
          <div style={{ position: "relative", flex: 1 }}>
            {s.jobs.filter(j => j.tech === t.name && j.day === "Today" && /^\d/.test(j.time)).map(j => { const [h, m] = j.time.split(":").map(Number); const left = ((h - 8) + m / 60) * px; return <button key={j.id} onClick={() => nav.push("job", { id: String(j.id) })} style={{ position: "absolute", left, top: 8, width: px * 1.8, height: 40, borderRadius: 8, padding: "2px 8px", textAlign: "left", fontSize: 11, lineHeight: "14px", fontWeight: 600, overflow: "hidden", background: `${TRADE_COLOR[j.trade]}22`, borderLeft: `4px solid ${TRADE_COLOR[j.trade]}`, color: "var(--text)" }}>{j.customer}<br /><span style={{ fontWeight: 400 }}>{j.time}</span></button>; })}
            {t.avail === "Off today" && <div className="small muted" style={{ padding: 18 }}>Off today</div>}
          </div>
        </div>))}
    </div></div></Card>
  );
}

function DispatchMap() {
  const nav = useNav(); const { s } = useStore(); const [sel, setSel] = useState<Job | null>(null);
  const pos: Record<number, [number, number]> = { 101: [30, 28], 102: [72, 40], 103: [24, 62], 104: [55, 78], 105: [40, 45], 106: [80, 68], 107: [64, 20] };
  return (<>
    <div className="map" role="img" aria-label="Map of today's jobs">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 40 Q30 30 50 50 T100 55" stroke="#C9D3C4" strokeWidth="3" fill="none" /><path d="M20 0 Q35 40 30 100" stroke="#D8D6CC" strokeWidth="2" fill="none" /><path d="M0 80 L100 70" stroke="#D8D6CC" strokeWidth="2" fill="none" /><path d="M60 0 L75 100" stroke="#D8D6CC" strokeWidth="2" fill="none" /></svg>
      {s.jobs.filter(j => pos[j.id]).map(j => <button key={j.id} className={`pin ${j.status === "On site" ? "green" : j.status === "En route" ? "blue" : ""}`} style={{ left: `${pos[j.id][0]}%`, top: `${pos[j.id][1]}%` }} onClick={() => setSel(j)} aria-label={`${j.customer}, ${j.status}`}><span>{j.time}</span><i /></button>)}
    </div>
    <div className="row-flex small muted"><i className="trade-dot" style={{ background: "var(--primary)" }} />Scheduled <i className="trade-dot" style={{ background: "var(--info-solid)" }} />En route <i className="trade-dot" style={{ background: "var(--success-solid)" }} />On site</div>
    {sel ? <JobCard j={sel} /> : <p className="small muted">Tap a pin to see the visit. Map positions are approximate when an address has not been geocoded.</p>}
  </>);
}

export function FollowUpScreen() {
  const { s, mut } = useStore(); const nav = useNav(); const list = s.jobs.filter(j => j.status === "Incomplete");
  const act = (j: Job, kind: string) => { mut(d => { const x = d.jobs.find(y => y.id === j.id)!; if (kind === "cancel") x.status = "Cancelled"; else { x.status = "Scheduled"; x.day = "Tomorrow"; x.time = "09:00"; x.failReason = undefined; } }); nav.closeSheet(); nav.toast(kind === "rebook" ? "Rebooked for tomorrow 09:00" : kind === "fee" ? "Call-out fee added; rebooked" : "Job cancelled"); };
  return (<><AppBar title="Failed-visit follow-up" subtitle="Visits that could not be finished" /><Page>
    <Gate isEmpty={list.length === 0} empty={<Empty icon={<Check size={32} />} title="Nothing to follow up" body="Visits that can't be finished appear here for a decision." />}>
      {list.map(j => <Card key={j.id}><div className="spread"><span className="small muted">{j.jobId} · {j.day}</span><Badge tone="warning">Incomplete</Badge></div><div className="row-title">{j.customer}</div><div className="row-sub">{j.name}</div><Banner tone="warning">{j.failReason}. {j.notes[0]}</Banner><div style={{ height: 10 }} /><Button full onClick={() => nav.openSheet(<SheetBody title="Choose next step"><ListRow title="Rebook" sub="Tomorrow 09:00 with the same technician" onClick={() => act(j, "rebook")} /><ListRow title="Charge call-out fee and rebook" sub="Per company rules (Settings → Payments)" onClick={() => act(j, "fee")} /><ListRow title="Cancel the job" sub="Customer is not charged" onClick={() => act(j, "cancel")} /></SheetBody>)}>Decide next step</Button></Card>)}
    </Gate></Page></>);
}

interface Row { id: number; job: string; customer: string; tech: string; time: string; why: string; alts: string[]; flags: string[]; locked: boolean }
const PLAN: Row[] = [
  { id: 1, job: "WO-2040", customer: "Acme Industrial Systems", tech: "Sarah Wilson", time: "Tue 08:00", why: "Only technician with Mechanical skill and a hydraulic certification, in the South zone.", alts: ["Michael Thomas: skill match, but 1.5h more driving", "Emily Johnson: no Mechanical certification"], flags: ["Customer window 08:00–10:00"], locked: false },
  { id: 2, job: "WO-2034", customer: "Harbor View Hotel", tech: "Ravi Kumar", time: "Tue 13:00", why: "Free after lunch, has Preventive skill, 6 min from the previous stop.", alts: ["James Lee: also free, but certification expires Dec 31"], flags: [], locked: false },
];
export function OptimizeScreen() {
  const nav = useNav(); const { s, mut } = useStore(); const [stage, setStage] = useState<"setup" | "loading" | "plan" | "done">(s.optimizeApplied ? "done" : "setup"); const [rows, setRows] = useState(PLAN); const [day, setDay] = useState("Tomorrow, Dec 16");
  return (<><AppBar title="Optimize the day" subtitle="Proposes a plan. Nothing changes until you apply." actions={<EviTag />} /><Page footer={stage === "plan" ? <><Button variant="secondary" full onClick={() => setStage("setup")}>Discard</Button><Button full disabled={rows.length === 0} onClick={() => nav.confirm({ title: `Apply ${rows.length} assignments?`, body: "Normal checks run again for each one. You can undo the last apply.", confirm: "Apply plan", onConfirm: () => { mut(d => { d.optimizeApplied = true; d.workOrders.forEach(w => { if (rows.some(r => r.job === w.number)) { w.status = "Scheduled"; w.activity.unshift({ label: "Scheduled by Optimize the day, reviewed by Alex Morgan", at: "Just now" }); } }); }); setStage("done"); nav.toast("Plan applied"); } })}>Apply plan</Button></> : stage === "setup" ? <Button full icon={<Sparkle size={18} weight="fill" />} onClick={() => { setStage("loading"); setTimeout(() => setStage("plan"), 1100); }}>Build plan</Button> : undefined}>
    {stage === "setup" && <><Field label="Day"><SelectField value={day} onChange={setDay} options={["Today, Dec 15", "Tomorrow, Dec 16", "Wed, Dec 17"]} /></Field><Card><div className="row-title">Rules in use</div><ul className="small muted" style={{ paddingLeft: 18, margin: "6px 0 0" }}><li>Skills, shifts and certifications</li><li>Daily limit 8h; overtime off</li><li>Visits under way are never moved</li><li>Hours spread fairly across technicians</li></ul><p className="small muted" style={{ marginTop: 8 }}>Managers change these in Settings → Dispatch rules.</p></Card></>}
    {stage === "loading" && <SkeletonList n={3} />}
    {stage === "plan" && <><Banner tone="info">Proposed plan for {day}. Review, lock, re-time or remove rows before applying.</Banner>
      {rows.map(r => <Card key={r.id}><div className="spread"><div className="row-title">{r.job} · {r.customer}</div><button aria-label={r.locked ? "Unlock" : "Lock"} onClick={() => setRows(rows.map(x => (x.id === r.id ? { ...x, locked: !x.locked } : x)))}>{r.locked ? <Lock size={20} weight="fill" /> : <LockOpen size={20} />}</button></div><div className="row-flex" style={{ margin: "6px 0" }}><Avatar name={r.tech} size={28} /><b className="strong">{r.tech}</b><span className="muted">· {r.time}</span></div><p style={{ fontSize: 14 }}>{r.why}</p>{r.flags.map(f => <div key={f} style={{ marginTop: 6 }}><Badge tone="warning">{f}</Badge></div>)}<details style={{ marginTop: 8 }}><summary className="small strong" style={{ cursor: "pointer", minHeight: 32 }}>Why not the others?</summary>{r.alts.map(a => <p key={a} className="small muted" style={{ margin: "4px 0" }}>• {a}</p>)}</details><div className="grid2" style={{ marginTop: 8 }}><Button size="sm" variant="secondary" onClick={() => nav.toast("Reassign sheet (demo)", "info")}>Change</Button><Button size="sm" variant="secondary" icon={<Trash size={16} />} disabled={r.locked} onClick={() => setRows(rows.filter(x => x.id !== r.id))}>Remove</Button></div></Card>)}
      <Section title="Held back"><Card><div className="row-title">WO-2036 · City Facilities</div><div className="row-sub">Waiting for customer approval (estimate sent Dec 12).</div></Card></Section></>}
    {stage === "done" && <><Empty icon={<Check size={32} />} title="Plan applied" body="Work orders and job activity say “Scheduled by Optimize the day, reviewed by Alex Morgan”." action={<Button variant="secondary" icon={<ArrowsClockwise size={16} />} onClick={() => nav.confirm({ title: "Undo the last apply?", body: "Previous times are restored and created visits are removed.", confirm: "Undo", tone: "danger", onConfirm: () => { mut(d => { d.optimizeApplied = false; }); setRows(PLAN); setStage("setup"); nav.toast("Last apply undone"); } })}>Undo last apply</Button>} /></>}
  </Page></>);
}
