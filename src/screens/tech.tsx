import { useEffect, useRef, useState } from "react";
import { MapPin, Phone, Clock, CheckCircle, WarningCircle, ArrowRight, Camera, Plus, Microphone, Sparkle, ShieldWarning, FirstAid, Receipt, FileText, Warning, XCircle, Note, Play, Pause, Barcode, Wrench, Image as ImageIcon } from "@phosphor-icons/react";
import { useNav } from "../navigation/nav";
import { useStore } from "../navigation/store";
import { AppBar, Page, Card, Section, Badge, Button, ListRow, Gate, Empty, Banner, SheetBody, Check_, QtyStepper, Field, TextArea, TextInput, SelectField, Segmented, Tabs, KV, Chip, ChipRow, IconBtn, EviTag, Toggle, FormSection } from "../components/ui";
import { SyncPill } from "./../layouts/AppShell";
import { JobCard, QuickContact } from "./shared";
import { STATUS_TONE, PARTS, customerByName, money, type Job } from "../mock-data/data";

const ME = "Chris Walker";
const STEP = (j: Job) => (j.status === "Completed" ? "done" : j.status === "Cancelled" ? "cancelled" : j.status === "Incomplete" ? "incomplete" : j.status === "On site" ? (j.started ? "complete" : "start") : j.status === "En route" ? "arrive" : "go");
const LABEL: Record<string, string> = { go: "On my way", arrive: "I've arrived", start: "Start work", complete: "Complete job", done: "Completed", incomplete: "Visit not finished", cancelled: "Job cancelled" };
const missing = (j: Job) => [...j.checklist.filter(c => c.required && !c.done).map(c => c.text), ...(j.signedBy ? [] : ["customer sign-off"])];

function useAdvance() {
  const { mut } = useStore(); const nav = useNav();
  return (j: Job) => { const st = STEP(j); if (st === "complete") return nav.push("tech-job", { id: String(j.id) }); mut(d => { const x = d.jobs.find(y => y.id === j.id)!; if (st === "go") x.status = "En route"; else if (st === "arrive") x.status = "On site"; else if (st === "start") x.started = true; }); nav.toast(st === "go" ? "On the way. Customer sees “On the way”" : st === "arrive" ? "Arrived. Timer ready" : "Work started"); };
}
const StatusDot = ({ j }: { j: Job }) => <Badge tone={STATUS_TONE[j.status]}>{j.status}</Badge>;

export function TechToday() {
  const { s } = useStore(); const nav = useNav(); const adv = useAdvance(); const mine = s.jobs.filter(j => j.tech === ME && j.day === "Today").sort((a, b) => a.time.localeCompare(b.time));
  const focus = mine.find(j => !["Completed", "Cancelled", "Incomplete"].includes(j.status)); const done = mine.filter(j => j.status === "Completed").length; const rest = mine.filter(j => j !== focus); const cust = focus && customerByName(focus.customer); const blocked = focus && STEP(focus) === "complete" ? missing(focus) : [];
  return (<><AppBar menu title="Today" subtitle={`Mon, Dec 15 · ${done} of ${mine.length} done`} actions={<><SyncPill /><IconBtn label="Ask for help" onClick={() => nav.push("field-chat")}><Sparkle size={22} weight="fill" color="var(--primary)" /></IconBtn></>} />
    <Page>
      <Banner tone="warning">Job JOB-4103 was reassigned to Michael Thomas. Your unsaved notes are kept on this phone.</Banner>
      <Gate isEmpty={mine.length === 0} empty={<Empty icon={<CheckCircle size={32} />} title="Nothing scheduled today" body="New jobs appear here when dispatch assigns them." />}>
        {focus ? <section className="tech-hero" aria-label="Next job"><div className="spread"><span className="eyebrow">{STEP(focus) === "go" ? "Up next" : "In progress"}</span><StatusDot j={focus} /></div>
          <div><div className="title-lg" style={{ fontSize: 22 }}>{focus.customer}</div><div>{focus.name}</div><div className="row-flex muted" style={{ marginTop: 4 }}><Clock size={16} />{focus.time} · {focus.jobId}</div></div>
          {cust && <><QuickContact phone={cust.phone} address={`${cust.street}, ${cust.location}`} /><p className="small muted">{cust.street}, {cust.location}</p></>}
          <Button size="lg" full icon={STEP(focus) === "complete" ? <ArrowRight size={18} weight="bold" /> : undefined} onClick={() => adv(focus)}>{STEP(focus) === "complete" ? "Finish and sign off" : LABEL[STEP(focus)]}</Button>
          {blocked.length > 0 && <p className="small c-warning row-flex"><WarningCircle size={14} />Before completing: {blocked.join(", ").toLowerCase()}.</p>}
          <button className="strong" style={{ minHeight: 44, color: "var(--info)" }} onClick={() => nav.push("tech-job", { id: String(focus.id) })}>Open job details</button></section>
          : <Card><div style={{ textAlign: "center" }}><CheckCircle size={36} weight="fill" color="var(--success-solid)" /><div className="title-lg" style={{ fontSize: 18 }}>All done for today</div></div></Card>}
        {rest.length > 0 && <Section title="Later today">{rest.map(j => <button key={j.id} className="card tap" style={{ textAlign: "left", display: "flex", gap: 12, alignItems: "center" }} onClick={() => nav.push("tech-job", { id: String(j.id) })}><div style={{ width: 48, textAlign: "center" }}><b className="strong">{j.time}</b></div><div style={{ flex: 1, minWidth: 0 }}><div className="row-title">{j.customer}</div><div className="row-sub">{j.name}</div></div><StatusDot j={j} /></button>)}</Section>}
      </Gate>
    </Page></>);
}
export function TechJobs() {
  const { s } = useStore(); const nav = useNav(); const [t, setT] = useState("today"); const mine = s.jobs.filter(j => j.tech === ME || j.tech === "Sarah Wilson" && j.id === 109);
  const list = mine.filter(j => t === "today" ? j.day === "Today" : t === "later" ? ["Tomorrow"].includes(j.day) : ["Completed", "Incomplete", "Cancelled"].includes(j.status));
  return (<><AppBar menu title="My jobs" actions={<SyncPill />} /><Page><Tabs value={t} onChange={setT} tabs={[{ key: "today", label: "Today" }, { key: "later", label: "Upcoming" }, { key: "past", label: "Past" }]} />
    <Gate isEmpty={list.length === 0} empty={<Empty title="No jobs here" body="Jobs assigned to you appear in this list." />}>{list.map(j => <JobCard key={j.id} j={j} showTech={false} onClick={() => nav.push("tech-job", { id: String(j.id) })} />)}</Gate></Page></>);
}

export function TechJob({ params }: { params: Record<string, string> }) {
  const { s, mut } = useStore(); const nav = useNav(); const adv = useAdvance(); const j = s.jobs.find(x => String(x.id) === params.id); const [secs, setSecs] = useState(4800); const [run, setRun] = useState(true); const [note, setNote] = useState(""); const [paid, setPaid] = useState("Card");
  useEffect(() => { if (!run || !j?.started) return; const t = setInterval(() => setSecs(x => x + 1), 1000); return () => clearInterval(t); }, [run, j?.started]);
  if (!j) return <><AppBar title="Job" /><Empty title="Job not found" /></>;
  const cust = customerByName(j.customer); const step = STEP(j); const stopped = j.stopped; const done = j.checklist.filter(c => c.done).length; const hh = String(Math.floor(secs / 3600)).padStart(2, "0"), mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  const upd = (fn: (x: Job) => void) => mut(d => fn(d.jobs.find(y => y.id === j.id)!));
  return (
    <>
      <AppBar title={j.customer} subtitle={`${j.jobId} · ${j.time}`} actions={<><SyncPill /></>} />
      <Page footer={step !== "done" && step !== "cancelled" && step !== "incomplete" ? <Button size="lg" full disabled={!!stopped} icon={step === "complete" ? <ArrowRight size={18} weight="bold" /> : undefined} onClick={() => step === "complete" ? nav.push("signoff", { id: String(j.id) }) : adv(j)}>{stopped ? "Work stopped: unsafe" : step === "complete" ? "Finish and sign off" : LABEL[step]}</Button> : undefined}>
        {stopped && <Banner tone="error"><b>Work stopped.</b> The office has been told. A manager must clear this before you continue.</Banner>}
        {step === "incomplete" && <Banner tone="warning">Visit not finished: {j.failReason}. The office will choose the next step.</Banner>}
        {step === "done" && <Banner tone="success">Completed. Signed off by {j.signedBy ?? "customer"}.</Banner>}
        <Card><div className="spread"><Badge tone={STATUS_TONE[j.status]}>{j.status}</Badge><span className="small muted">{j.sla}</span></div><div className="title-lg" style={{ marginTop: 6 }}>{j.name}</div><p className="row-sub">{cust?.street}, {cust?.location}</p>{cust && <div style={{ marginTop: 10 }}><QuickContact phone={cust.phone} address={`${cust.street}, ${cust.location}`} /></div>}{cust && <p className="small muted" style={{ marginTop: 8 }}><b>Access:</b> {cust.access}</p>}</Card>
        {j.started && step !== "done" && <Card><div className="spread"><div><div className="small muted">Work timer</div><div className="kpi-v num">{hh}:{mm}:{ss}</div></div><Button variant="secondary" icon={run ? <Pause size={18} /> : <Play size={18} />} onClick={() => setRun(!run)}>{run ? "Pause" : "Resume"}</Button></div></Card>}
        <Section title={`Checklist · ${done}/${j.checklist.length}`} action={<Button size="sm" variant="text" icon={<Microphone size={16} />} onClick={() => nav.push("handsfree", { id: String(j.id) })}>Hands-free</Button>}><Card>
          {j.checklist.map(c => <Check_ key={c.id} on={c.done} required={c.required} label={c.text} onChange={b => upd(x => (x.checklist.find(y => y.id === c.id)!.done = b))} />)}
          {j.checklist.some(c => c.required && !c.done) && <p className="small muted" style={{ marginTop: 6 }}>Required steps can't be skipped.</p>}</Card></Section>
        <Section title={`Photos · ${j.photos}`}><div className="photo-grid">{Array.from({ length: j.photos }).map((_, i) => <div className="photo" key={i}><ImageIcon size={24} /></div>)}<button className="photo add" aria-label="Add photo" onClick={() => { upd(x => x.photos++); nav.toast("Photo added"); }}><Camera size={24} /></button></div></Section>
        <Section title="Parts used" action={<Button size="sm" variant="text" onClick={() => nav.openSheet(<PartPicker jobId={j.id} />)}>Add part</Button>}><Card>{j.parts.length === 0 ? <p className="small muted">No parts used. Parts from your van reduce van stock.</p> : j.parts.map(p => { const pt = PARTS.find(x => x.partNo === p.partNo)!; return <div key={p.partNo} className="spread" style={{ padding: "4px 0" }}><div><div className="row-title" style={{ fontSize: 14 }}>{pt.name}</div><div className="small muted">{p.partNo} · van {pt.van[ME] ?? 0}</div></div><QtyStepper value={p.qty} onChange={n => upd(x => { x.parts = n === 0 ? x.parts.filter(y => y.partNo !== p.partNo) : x.parts.map(y => (y.partNo === p.partNo ? { ...y, qty: n } : y)); })} /></div>; })}<Button variant="text" size="sm" icon={<Barcode size={16} />} onClick={() => nav.push("nameplate")}>Scan equipment nameplate</Button></Card></Section>
        <Section title="Notes"><Card>{j.notes.map((n, i) => <p key={i} style={{ fontSize: 14, margin: "0 0 6px" }}>• {n}</p>)}<div className="row-flex"><div style={{ flex: 1 }}><TextInput value={note} onChange={setNote} placeholder="Add a note" /></div><Button variant="secondary" disabled={!note.trim()} onClick={() => { upd(x => x.notes.push(note)); setNote(""); nav.toast("Note saved"); }}>Add</Button></div></Card></Section>
        {j.started && <Section title="Payment on site"><Card><Field label="Method"><SegmentedPay value={paid} onChange={setPaid} /></Field><Button variant="secondary" full style={{ marginTop: 8 }} onClick={() => nav.toast(`${paid} payment recorded on the invoice`)}>Record payment</Button></Card></Section>}
        <Section title="Invoice and report"><div className="list-card"><ListRow title="Drafted invoice" sub="Technicians can't create invoices; the office raises it" leading={<Receipt size={20} />} chevron={false} /><ListRow title="Service report" sub="Printable summary with sign-off" leading={<FileText size={20} />} onClick={() => nav.push("report", { id: String(j.id) })} /></div></Section>
        {step !== "done" && step !== "cancelled" && <Section title="Problems"><div className="stack"><Button variant="secondary" icon={<XCircle size={18} />} onClick={() => nav.openSheet(<FailSheet jobId={j.id} />)}>I can't finish this visit</Button><Button variant="secondary" icon={<ShieldWarning size={18} />} onClick={() => nav.openSheet(<StopSheet jobId={j.id} />)}>Stop work, unsafe</Button><Button variant="secondary" icon={<Plus size={18} />} onClick={() => nav.openSheet(<ExtraSheet jobId={j.id} />)}>Request extra work</Button></div></Section>}
        <Button variant="text" icon={<Sparkle size={16} weight="fill" />} onClick={() => nav.push("field-chat", { id: String(j.id) })}>Ask for help <EviTag /></Button>
      </Page>
    </>
  );
}
const SegmentedPay = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <Segmented value={value} onChange={onChange} options={[{ key: "Card", label: "Card" }, { key: "Cash", label: "Cash" }, { key: "Cheque", label: "Cheque" }]} />;

function PartPicker({ jobId }: { jobId: number }) {
  const { mut } = useStore(); const nav = useNav(); const [q, setQ] = useState("");
  return <SheetBody title="Add part"><TextInput value={q} onChange={setQ} placeholder="Search parts" />{PARTS.filter(p => (p.name + p.partNo).toLowerCase().includes(q.toLowerCase())).map(p => { const have = p.van[ME] ?? 0; return <ListRow key={p.partNo} title={p.name} sub={`${p.partNo} · in your van: ${have}`} chevron={false} trailing={have === 0 ? <Badge tone="warning">Request</Badge> : undefined} onClick={() => { if (have === 0) { nav.closeSheet(); nav.toast("Not in your van. Part request sent to the warehouse", "info"); return; } mut(d => { const j = d.jobs.find(x => x.id === jobId)!; const ex = j.parts.find(x => x.partNo === p.partNo); if (ex) ex.qty++; else j.parts.push({ partNo: p.partNo, qty: 1 }); }); nav.closeSheet(); nav.toast(`${p.name} added. Van stock updated`); }} />; })}</SheetBody>;
}
function FailSheet({ jobId }: { jobId: number }) {
  const { mut } = useStore(); const nav = useNav(); const [r, setR] = useState(""); const [n, setN] = useState(""); const bad = !r || (r === "Other" && n.trim().length < 3);
  return <SheetBody title="I can't finish this visit" footer={<><Button variant="secondary" full onClick={nav.closeSheet}>Cancel</Button><Button full variant="danger" disabled={bad} onClick={() => { mut(d => { const j = d.jobs.find(x => x.id === jobId)!; j.status = "Incomplete"; j.failReason = r; if (n) j.notes.push(n); }); nav.closeSheet(); nav.toast("Visit marked not finished. The office will decide next steps"); nav.popToRoot(); }}>Confirm</Button></>}>
    <div className="stack"><Field label="Reason" required><SelectField value={r} onChange={setR} options={["No access to the site", "Customer not available", "Parts needed", "Equipment unsafe", "Needs a second technician", "Other"]} /></Field><Field label="Note" required={r === "Other"}><TextArea value={n} onChange={setN} rows={3} /></Field></div></SheetBody>;
}
function StopSheet({ jobId }: { jobId: number }) {
  const { mut } = useStore(); const nav = useNav(); const [n, setN] = useState("");
  return <SheetBody title="Stop work, unsafe" footer={<><Button variant="secondary" full onClick={nav.closeSheet}>Cancel</Button><Button full variant="danger" disabled={n.trim().length < 3} onClick={() => { mut(d => (d.jobs.find(x => x.id === jobId)!.stopped = n)); nav.closeSheet(); nav.toast("Work stopped. Managers have been alerted", "error"); }}>Stop work and alert office</Button></>}>
    <Banner tone="error">This flags the job and alerts managers. Work can't continue until a manager clears it.</Banner><div style={{ height: 12 }} /><Field label="What is unsafe?" required><TextArea value={n} onChange={setN} rows={3} /></Field></SheetBody>;
}
function ExtraSheet({ jobId }: { jobId: number }) {
  const nav = useNav(); const [n, setN] = useState(""); const [p, setP] = useState("Medium");
  return <SheetBody title="Request extra work" footer={<><Button variant="secondary" full onClick={nav.closeSheet}>Cancel</Button><Button full disabled={n.trim().length < 3} onClick={() => { nav.closeSheet(); nav.toast("Request REQ-1043 sent to the office (source: Technician)"); }}>Send request</Button></>}>
    <p className="small muted" style={{ marginBottom: 10 }}>Creates a Request for the office. Technicians can't create work orders or invoices.</p><div className="stack"><Field label="Describe the extra work" required><TextArea value={n} onChange={setN} rows={3} /></Field><Field label="Priority"><Segmented value={p} onChange={setP} options={["High", "Medium", "Low"].map(x => ({ key: x, label: x }))} /></Field><Button variant="secondary" icon={<Camera size={18} />} onClick={() => nav.toast("Photo attached")}>Attach photo</Button></div></SheetBody>;
}

export function SignOff({ params }: { params: Record<string, string> }) {
  const { s, mut } = useStore(); const nav = useNav(); const j = s.jobs.find(x => String(x.id) === params.id)!; const [kind, setKind] = useState("customer"); const [name, setName] = useState(""); const [role, setRole] = useState(""); const [note, setNote] = useState(""); const [signed, setSigned] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null); const drawing = useRef(false);
  const pos = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const start = (e: React.PointerEvent) => { drawing.current = true; const c = cv.current!; c.width = c.clientWidth; c.height = c.clientHeight; const x = c.getContext("2d")!; x.lineWidth = 2.5; x.lineCap = "round"; x.strokeStyle = "#111"; const [px, py] = pos(e); x.beginPath(); x.moveTo(px, py); };
  const move = (e: React.PointerEvent) => { if (!drawing.current) return; const x = cv.current!.getContext("2d")!; const [px, py] = pos(e); x.lineTo(px, py); x.stroke(); setSigned(true); };
  const clear = () => { const c = cv.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); setSigned(false); };
  const unattendedOk = j.trade !== "Elevator" && j.trade !== "Electrical";
  const problem = kind === "customer" ? (signed ? null : "The customer has not signed") : kind === "other" ? (signed && name.trim() && role.trim() ? null : "Name, role and signature are needed") : kind === "refused" ? (note.trim().length >= 3 ? null : "Say why the customer refused to sign") : !unattendedOk ? `${j.trade} work cannot be completed with nobody on site` : note.trim().length >= 3 ? null : "Say why nobody was on site";
  const req = missing({ ...j, signedBy: "x" });
  return (<><AppBar title="Sign-off" subtitle={`${j.jobId} · ${j.customer}`} /><Page footer={<Button size="lg" full disabled={!!problem || req.length > 0} onClick={() => { mut(d => { const x = d.jobs.find(y => y.id === j.id)!; x.status = "Completed"; x.signedBy = kind === "customer" ? "Customer" : kind === "other" ? `${name} (${role})` : kind === "refused" ? "Customer refused" : "Nobody on site"; }); nav.toast("Job completed. The report is ready"); nav.popToRoot(); }}>Complete job</Button>}>
    {req.length > 0 && <Banner tone="warning">Finish the required checklist steps first: {req.join(", ").toLowerCase()}.</Banner>}
    <Field label="Who is signing off?"><SelectField value={kind} onChange={v => { setKind(v); clear(); }} options={[{ value: "customer", label: "Customer signature" }, { value: "other", label: "Another person on site" }, { value: "refused", label: "Customer refused to sign" }, { value: "unattended", label: "Nobody on site" }]} /></Field>
    {(kind === "customer" || kind === "other") && <>{kind === "other" && <div className="grid2"><Field label="Name" required><TextInput value={name} onChange={setName} /></Field><Field label="Role" required><TextInput value={role} onChange={setRole} /></Field></div>}<Field label="Signature" required helper="Sign with your finger"><div className="sig"><canvas ref={cv} onPointerDown={start} onPointerMove={move} onPointerUp={() => (drawing.current = false)} onPointerLeave={() => (drawing.current = false)} />{!signed && <div className="ph">Sign here</div>}</div></Field><Button variant="text" size="sm" onClick={clear}>Clear signature</Button></>}
    {(kind === "refused" || kind === "unattended") && <Field label="Reason" required><TextArea value={note} onChange={setNote} rows={3} /></Field>}
    {problem && <p className="small c-warning row-flex"><WarningCircle size={14} />{problem}</p>}
    <p className="small muted">The service report will state how this job was signed off.</p>
  </Page></>);
}
export function ServiceReport({ params }: { params: Record<string, string> }) {
  const { s } = useStore(); const nav = useNav(); const j = s.jobs.find(x => String(x.id) === params.id)!;
  return (<><AppBar title="Service report" subtitle={j.jobId} actions={<Button size="sm" variant="text" onClick={() => nav.toast("Report shared (demo)", "info")}>Share</Button>} /><Page><Card><div className="title-lg" style={{ fontSize: 18 }}>{j.customer}</div><p className="row-sub">{j.name}</p><KV k="Technician" v={j.tech} /><KV k="Visit" v={`${j.day} ${j.time}`} /><KV k="Checklist" v={`${j.checklist.filter(c => c.done).length}/${j.checklist.length} done`} /><KV k="Parts" v={j.parts.map(p => `${p.partNo} ×${p.qty}`).join(", ") || "None"} /><KV k="Sign-off" v={j.signedBy ?? "Not signed off"} /></Card></Page></>);
}
export function HandsFree({ params }: { params: Record<string, string> }) {
  const { s, mut } = useStore(); const nav = useNav(); const j = s.jobs.find(x => String(x.id) === params.id) ?? s.jobs.find(x => x.id === 101)!; const [i, setI] = useState(0); const [listening, setListening] = useState(true); const c = j.checklist[i];
  const say = (cmd: string) => { if (cmd === "done") { mut(d => (d.jobs.find(x => x.id === j.id)!.checklist[i].done = true)); setI(Math.min(i + 1, j.checklist.length - 1)); } else if (cmd === "next" || cmd === "skip") { if (cmd === "skip" && c.required) return nav.toast("Required steps can't be skipped", "error"); setI(Math.min(i + 1, j.checklist.length - 1)); } else if (cmd === "back") setI(Math.max(0, i - 1)); else if (cmd === "photo") nav.toast("Photo taken"); else if (cmd === "problem") nav.toast("Opening problem options", "info"); };
  return (<><AppBar title="Hands-free checklist" subtitle={`Step ${i + 1} of ${j.checklist.length}`} /><Page>
    <Banner tone="info">The phone reads each step and you answer by voice. Depends on your phone's speech support.</Banner>
    <Card accent><div className="eyebrow">{c.required ? "Required step" : "Optional step"}</div><div className="title-lg" style={{ marginTop: 6 }}>{c.text}</div></Card>
    <div style={{ textAlign: "center" }}><button className="icon-btn" style={{ width: 88, height: 88, background: listening ? "var(--primary)" : "var(--border)", margin: "8px auto" }} aria-label={listening ? "Listening" : "Start listening"} onClick={() => setListening(!listening)}><Microphone size={40} weight="fill" /></button><p className="small muted">{listening ? "Listening… say “done”" : "Tap to listen"}</p></div>
    <div className="chip-row" style={{ flexWrap: "wrap" }}>{["done", "next", "skip", "repeat", "back", "note", "photo", "problem", "stop"].map(x => <Chip key={x} label={`“${x}”`} onClick={() => x === "stop" ? nav.pop() : say(x)} />)}</div></Page></>);
}
export function Nameplate() {
  const nav = useNav(); const [stage, setStage] = useState(0); const [v, setV] = useState({ make: "Hydra-Tech", model: "HP-450", serial: "HT450-22-0918", year: "2024" });
  return (<><AppBar title="Scan nameplate" actions={<EviTag />} /><Page footer={stage === 1 ? <><Button variant="secondary" full onClick={() => setStage(0)}>Rescan</Button><Button full onClick={() => { nav.toast("Values saved to the asset"); nav.pop(); }}>Save to asset</Button></> : undefined}>
    {stage === 0 ? <><div className="photo" style={{ aspectRatio: "4/3", fontSize: 14 }}><div style={{ textAlign: "center" }}><Camera size={40} /><p>Point at the data plate</p></div></div><Button size="lg" full icon={<Camera size={20} />} onClick={() => setStage(1)}>Capture</Button><p className="small muted">Live reading needs an AI key; this demo shows an example.</p></> : <><Banner tone="warning">Check every value before saving.</Banner><Card><div className="stack"><Field label="Make"><TextInput value={v.make} onChange={x => setV({ ...v, make: x })} /></Field><Field label="Model"><TextInput value={v.model} onChange={x => setV({ ...v, model: x })} /></Field><Field label="Serial"><TextInput value={v.serial} onChange={x => setV({ ...v, serial: x })} /></Field><Field label="Year"><TextInput value={v.year} onChange={x => setV({ ...v, year: x })} /></Field></div></Card></>}
  </Page></>);
}
export function FieldChat() {
  const [q, setQ] = useState(""); const [m, setM] = useState([{ a: "Describe the fault and I'll suggest next checks, parts to look at and safety points. I never give part numbers or prices.", src: "Troubleshooting helper" }] as { me?: string; a?: string; src?: string }[]);
  const send = (t: string) => { if (!t.trim()) return; setM(x => [...x, { me: t }, { a: "Next checks: 1) confirm lock-out is applied, 2) measure voltage across the contactor coil, 3) inspect for pitted contacts. Safety: never work on a live panel.", src: "Demo AI · built-in rules" }]); setQ(""); };
  return (<><AppBar title="Ask for help" subtitle="Troubleshooting" actions={<EviTag />} /><div className="body"><div className="chat">{m.map((x, i) => x.me ? <div key={i} className="bubble me">{x.me}</div> : <div key={i} className="bubble evi">{x.a}<small>{x.src}</small></div>)}</div><ChipRow>{["Breaker keeps tripping", "Compressor won't start"].map(x => <Chip key={x} label={x} onClick={() => send(x)} />)}</ChipRow></div>
    <div className="footer-bar"><div className="search-in" style={{ flex: 1 }}><input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && send(q)} placeholder="Describe the problem" aria-label="Describe the problem" /></div><Button onClick={() => send(q)}>Send</Button></div></>);
}
