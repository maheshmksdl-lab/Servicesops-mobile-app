import { useState } from "react";
import { Receipt, PaperPlaneTilt, CurrencyDollar, Prohibit, NotePencil, ArrowsClockwise, Download, Sparkle, Play, Stop, Robot, Check, X, Info } from "@phosphor-icons/react";
import { useNav } from "../navigation/nav";
import { useStore } from "../navigation/store";
import { AppBar, Page, Card, Section, Badge, Button, SearchBar, ChipRow, Chip, ListRow, Gate, Empty, Tabs, KV, Field, TextInput, TextArea, SelectField, MoreBtn, Banner, SheetBody, Kpi, Bars, HBars, Donut, Line, Progress, EviTag, Toggle, Segmented } from "../components/ui";
import { SyncPill } from "../layouts/AppShell";
import { EstimateCard } from "./work";
import { useFilters, ResultCount } from "./shared";
import { money, sees, TIME_ENTRIES, TECHS, REVENUE_WEEK, READY_TO_INVOICE, PARTNER_PAYABLES, canOpen, type Invoice } from "../mock-data/data";

const INV_TONE = { Draft: "neutral", Sent: "info", "Partially paid": "warning", Paid: "success", Overdue: "error", Void: "neutral" } as const;
const bal = (i: Invoice) => i.status === "Void" ? 0 : i.amount - i.paid - i.credit;

export function BillingScreen() {
  const { s, mut } = useStore(); const nav = useNav(); const [tab, setTab] = useState("invoices"); const [q, setQ] = useState(""); const [st, setSt] = useState("All"); const mgr = sees.money(nav.role);
  const outstanding = s.invoices.reduce((a, i) => a + bal(i), 0); const overdue = s.invoices.filter(i => i.status === "Overdue").reduce((a, i) => a + bal(i), 0); const collected = s.invoices.reduce((a, i) => a + i.paid, 0);
  const list = s.invoices.filter(i => (st === "All" || i.status === st) && (!q || (i.number + i.customer).toLowerCase().includes(q.toLowerCase())));
  const ready = READY_TO_INVOICE.filter(r => !s.readyDone.includes(r.job));
  return (<><AppBar menu={nav.tab === "dispatch" || nav.tab === "more"} title="Billing" subtitle="Invoices, estimates and payables" actions={<SyncPill />} /><Page>
    <div className="kpi-grid"><Kpi label="Outstanding" value={money(outstanding)} /><Kpi label="Overdue" value={money(overdue)} tone="error" trend={overdue ? "Needs follow-up" : ""} /><Kpi label="Collected" value={money(collected)} tone="success" /><Kpi label="Ready to invoice" value={ready.length} /></div>
    <Tabs value={tab} onChange={setTab} tabs={[{ key: "billable", label: "Billable jobs", count: ready.length }, { key: "invoices", label: "Invoices" }, { key: "estimates", label: "Estimates" }, ...(mgr ? [{ key: "payables", label: "Partner payables" }] : [])]} />
    {tab === "billable" && <Gate isEmpty={ready.length === 0} empty={<Empty icon={<Check size={32} />} title="Nothing to invoice" body="Completed jobs ready to bill appear here." />}>{ready.map(r => <Card key={r.job}><div className="spread"><span className="small muted">{r.job}</span><span className="strong num">{money(r.amount)}</span></div><div className="row-title">{r.customer}</div>{r.problems.length > 0 && <Banner tone="warning">An invoice is only raised when nothing on it would be blank or wrong: {r.problems.join(", ")}.</Banner>}<Button full style={{ marginTop: 10 }} disabled={r.problems.length > 0} onClick={() => { mut(d => { d.readyDone.push(r.job); d.invoices.unshift({ number: `INV-${10482 + d.invoices.length - 7}`, customer: r.customer, job: r.job, wo: "WO-2033", amount: r.amount, paid: 0, credit: 0, issued: "Dec 15", due: "Jan 14", status: "Draft", lines: [{ item: "Service work", qty: 1, rate: r.amount }], payments: [] }); }); nav.toast("Invoice drafted"); setTab("invoices"); }}>{r.problems.length ? "Fix issues to invoice" : "Raise invoice"}</Button></Card>)}</Gate>}
    {tab === "invoices" && <><SearchBar value={q} onChange={setQ} placeholder="Search invoices" /><ChipRow>{["All", "Sent", "Partially paid", "Paid", "Overdue", "Void"].map(c => <Chip key={c} label={c} selected={st === c} onClick={() => setSt(c)} />)}</ChipRow>
      <Gate isEmpty={list.length === 0} empty={<Empty icon={<Receipt size={32} />} title="No invoices found" body="Try a different filter." />}><ResultCount n={list.length} />{list.map(i => <Card key={i.number} onClick={() => nav.push("invoice", { id: i.number })}><div className="spread"><span className="small muted num">{i.number} · due {i.due}</span><Badge tone={INV_TONE[i.status]}>{i.status}</Badge></div><div className="row-title">{i.customer}</div><div className="row-meta"><b className="num strong">{money(i.amount)}</b>{bal(i) > 0 && bal(i) !== i.amount && <span className="small muted">Balance {money(bal(i))}</span>}</div></Card>)}</Gate></>}
    {tab === "estimates" && <Gate isEmpty={s.estimates.length === 0} empty={<Empty title="No estimates" />}>{s.estimates.map(e => <div key={e.id}><EstimateCard e={e} />{e.status === "Sent" && (e.staleDays ?? 0) >= 3 && <p className="small c-warning" style={{ margin: "4px 4px 0" }}>Unanswered for {e.staleDays} days.</p>}</div>)}</Gate>}
    {tab === "payables" && PARTNER_PAYABLES.map(p => <Card key={p.id}><div className="spread"><span className="small muted">{p.id} · {p.kind}</span><Badge tone={p.status === "Paid" ? "success" : p.status === "Approved" ? "info" : "warning"}>{p.status}</Badge></div><div className="row-title">{p.partner}</div><div className="row-sub">{p.ref} · <b className="num strong">{money(p.amount)}</b></div></Card>)}
  </Page></>);
}

export function InvoiceDetail({ params }: { params: Record<string, string> }) {
  const { s, mut } = useStore(); const nav = useNav(); const i = s.invoices.find(x => x.number === params.id);
  if (!i) return <><AppBar title="Invoice" /><Empty title="Invoice not found" /></>; const mgr = nav.role === "Administrator" || nav.role === "Service manager"; const b = bal(i);
  return (<><AppBar title={i.number} subtitle={i.customer} actions={<MoreBtn actions={[{ label: "Record payment", icon: <CurrencyDollar size={22} />, disabled: b <= 0 || i.status === "Draft", onClick: () => nav.openSheet(<PaySheet n={i.number} />) }, { label: "Send payment link", icon: <PaperPlaneTilt size={22} />, disabled: b <= 0, onClick: () => nav.toast("Payment link sent to customer") }, { label: "Credit note", icon: <NotePencil size={22} />, disabled: i.status === "Void", onClick: () => nav.openSheet(<CreditSheet n={i.number} />) }, { label: mgr ? "Void invoice" : "Void (managers only)", icon: <Prohibit size={22} />, danger: true, disabled: !mgr || i.status === "Void", onClick: () => nav.confirm({ title: "Void this invoice?", body: "A sent invoice is never edited. Money already received stays as customer credit or is refunded by a recorded entry. You can reissue a corrected one (-R1).", confirm: "Void invoice", tone: "danger", reason: { label: "Reason", required: true }, onConfirm: () => {}, onReason: () => { mut(d => (d.invoices.find(x => x.number === i.number)!.status = "Void")); nav.toast(`${i.number} voided`); } }) }]} />} />
    <Page footer={b > 0 && i.status !== "Draft" ? <><Button variant="secondary" full onClick={() => nav.toast("Payment link sent to customer")}>Send link</Button><Button full onClick={() => nav.openSheet(<PaySheet n={i.number} />)}>Record payment</Button></> : i.status === "Draft" ? <Button full icon={<PaperPlaneTilt size={18} />} onClick={() => { mut(d => (d.invoices.find(x => x.number === i.number)!.status = "Sent")); nav.toast("Invoice sent"); }}>Send invoice</Button> : i.status === "Void" ? <Button full variant="secondary" icon={<ArrowsClockwise size={18} />} onClick={() => nav.toast(`Reissued as ${i.number}-R1`)}>Reissue corrected invoice</Button> : undefined}>
      <Card><div className="spread"><Badge tone={INV_TONE[i.status]}>{i.status}</Badge><span className="small muted">Due {i.due}</span></div><div className="kpi-v num" style={{ marginTop: 6 }}>{money(b)}</div><div className="small muted">balance of {money(i.amount)}</div>{i.status !== "Void" && <div style={{ marginTop: 8 }}><Progress value={(i.paid / i.amount) * 100} tone="success" /></div>}</Card>
      {i.status === "Overdue" && <Banner tone="error">Overdue. Send a reminder or record a payment.</Banner>}
      <Section title="Lines"><Card>{i.lines.map(l => <div className="kv" key={l.item}><span>{l.item} × {l.qty}</span><b className="num">{money(l.qty * l.rate)}</b></div>)}<div className="kv"><span className="strong">Total</span><b className="num">{money(i.amount)}</b></div></Card></Section>
      <Section title="Payments and credits">{i.payments.length || i.credit ? <Card>{i.payments.map(p => <div className="kv" key={p.ref}><span>{p.method} · {p.at}<br /><small>{p.ref}</small></span><b className="num">{money(p.amount)}</b></div>)}{i.credit > 0 && <div className="kv"><span>Credit note CN-00001</span><b className="num">−{money(i.credit)}</b></div>}</Card> : <Card><p className="small muted">No payments yet.</p></Card>}</Section>
      <Card><KV k="Job" v={i.job} /><KV k="Work order" v={i.wo} /><KV k="Issued" v={i.issued} /></Card>
    </Page></>);
}
function PaySheet({ n }: { n: string }) {
  const { s, mut } = useStore(); const nav = useNav(); const i = s.invoices.find(x => x.number === n)!; const [a, setA] = useState(String(bal(i))); const [m, setM] = useState("Card"); const [r, setR] = useState(""); const amt = Number(a); const err = !amt ? "Enter an amount" : amt > bal(i) ? `Can't exceed the balance (${money(bal(i))})` : "";
  return <SheetBody title="Record payment" footer={<><Button variant="secondary" full onClick={nav.closeSheet}>Cancel</Button><Button full disabled={!!err} onClick={() => { mut(d => { const x = d.invoices.find(y => y.number === n)!; x.paid += amt; x.payments.push({ amount: amt, method: m, ref: r || "—", at: "Today" }); x.status = x.paid + x.credit >= x.amount ? "Paid" : "Partially paid"; }); nav.closeSheet(); nav.toast("Payment recorded"); }}>Save payment</Button></>}><div className="stack"><Field label="Amount" required error={err || undefined}><TextInput value={a} onChange={v => setA(v.replace(/[^\d.]/g, ""))} prefix="$" /></Field><Field label="Method"><SelectField value={m} onChange={setM} options={["Card", "Bank transfer", "Cash", "Cheque"]} /></Field><Field label="Reference"><TextInput value={r} onChange={setR} /></Field></div></SheetBody>;
}
function CreditSheet({ n }: { n: string }) {
  const { mut } = useStore(); const nav = useNav(); const [a, setA] = useState(""); const [r, setR] = useState("");
  return <SheetBody title="Credit note" footer={<><Button variant="secondary" full onClick={nav.closeSheet}>Cancel</Button><Button full disabled={!Number(a) || r.trim().length < 3} onClick={() => { mut(d => (d.invoices.find(x => x.number === n)!.credit += Number(a))); nav.closeSheet(); nav.toast("Credit note CN-00002 issued"); }}>Issue credit</Button></>}><div className="stack"><Field label="Amount" required><TextInput value={a} onChange={v => setA(v.replace(/[^\d.]/g, ""))} prefix="$" /></Field><Field label="Reason" required><TextArea rows={3} value={r} onChange={setR} /></Field></div></SheetBody>;
}

export function InsightsScreen() {
  const nav = useNav(); const funnel = [{ d: "Requests", v: 42 }, { d: "Work orders", v: 36 }, { d: "Estimates sent", v: 28 }, { d: "Approved", v: 21 }, { d: "Jobs completed", v: 18 }, { d: "Invoiced", v: 16 }];
  return (<><AppBar menu title="Insights" subtitle="What is earning, stuck and coming" /><Page><Gate>
    <Section title="From request to invoice (30 days)"><Card><HBars data={funnel} max={42} /></Card></Section>
    <Section title="Earning"><div className="kpi-grid"><Kpi label="Invoiced" value={money(48200)} trend="+8% vs last 30 days" tone="success" /><Kpi label="Collected" value={money(39800)} /></div></Section>
    <Section title="Stuck"><Card><KV k="Estimates waiting 3+ days" v="1 · $3,720" /><KV k="Jobs not invoiced" v="3 · $6,710" /><KV k="Overdue invoices" v="2 · $21,600" /></Card></Section>
    <Section title="Coming"><Card><KV k="Maintenance due in 30 days" v="3 plans" /><KV k="Visits scheduled this week" v="24" /></Card></Section>
  </Gate></Page></>);
}

const REPORTS = [
  { key: "jobs-status", group: "Operations", title: "Jobs by status", q: "Where does the current workload stand?", kind: "hbar", unit: "jobs", data: [{ d: "Scheduled", v: 9 }, { d: "In progress", v: 4 }, { d: "Incomplete", v: 1 }, { d: "Completed", v: 22 }, { d: "Cancelled", v: 2 }] },
  { key: "completion", group: "Operations", title: "Job completion", q: "Are we completing more or less work than before?", kind: "bar", unit: "visits", data: [{ d: "W1", v: 18 }, { d: "W2", v: 22 }, { d: "W3", v: 19 }, { d: "W4", v: 26 }] },
  { key: "sla", group: "Operations", title: "SLA performance", q: "Are we responding within the agreed time?", kind: "bar", unit: "% within SLA", data: [{ d: "W1", v: 91 }, { d: "W2", v: 94 }, { d: "W3", v: 88 }, { d: "W4", v: 93 }] },
  { key: "response", group: "Operations", title: "Response time", q: "How long do customers wait for a technician?", kind: "line", unit: "hours", data: [{ d: "W1", v: 3.8 }, { d: "W2", v: 3.2 }, { d: "W3", v: 3.6 }, { d: "W4", v: 2.9 }] },
  { key: "first-time-fix", group: "Team", title: "First-time fix", q: "How often is the job done in one visit?", kind: "hbar", unit: "% first-time fix", data: [{ d: "Emily Johnson", v: 94 }, { d: "Michael Thomas", v: 90 }, { d: "Sarah Wilson", v: 88 }, { d: "Ravi Kumar", v: 83 }] },
  { key: "utilization", group: "Team", title: "Technician utilization", q: "Who has capacity this week?", kind: "hbar", unit: "% of shift booked", data: TECHS.filter(t => t.hours).map(t => ({ d: t.name, v: Math.round((t.hours / 8) * 100) })) },
  { key: "customers", group: "Customers", title: "Service activity by customer", q: "Which customers need the most service?", kind: "hbar", unit: "visits", data: [{ d: "Metro Hospital", v: 14 }, { d: "ABC Manufacturing", v: 11 }, { d: "City Facilities", v: 9 }, { d: "Riverside Office", v: 6 }] },
  { key: "parts", group: "Parts & billing", title: "Parts usage", q: "Which parts are we consuming fastest?", kind: "hbar", unit: "units · 30 days", data: [{ d: "Pleated filter", v: 62 }, { d: "Pump seal 22mm", v: 18 }, { d: "Breaker 60A", v: 9 }] },
  { key: "billable", group: "Parts & billing", title: "Billable service activity", q: "How much service work are we billing?", kind: "bar", unit: "invoiced", data: REVENUE_WEEK.slice(0, 5).map(x => ({ d: x.d, v: x.v })) },
];
export function ReportsScreen() {
  const nav = useNav(); const [q, setQ] = useState(""); const groups = Array.from(new Set(REPORTS.map(r => r.group)));
  return (<><AppBar menu title="Reports" subtitle="Weekly manager reports" /><Page>
    <Card accent><div className="row-flex"><Sparkle size={20} weight="fill" color="var(--primary)" /><b className="strong">Ask a question</b><EviTag /></div><div style={{ marginTop: 8 }}><TextInput value={q} onChange={setQ} placeholder="e.g. Which technician has the best first-time fix?" /></div><Button full style={{ marginTop: 8 }} disabled={q.length < 5} onClick={() => nav.push("report", { id: /fix|technician/i.test(q) ? "first-time-fix" : /sla/i.test(q) ? "sla" : "jobs-status", ask: q })}>Ask</Button></Card>
    {groups.map(g => <Section key={g} title={g}><div className="list-card">{REPORTS.filter(r => r.group === g).map(r => <ListRow key={r.key} title={r.title} sub={r.q} onClick={() => nav.push("report", { id: r.key })} />)}</div></Section>)}
  </Page></>);
}
export function ReportDetail({ params }: { params: Record<string, string> }) {
  const nav = useNav(); const r = REPORTS.find(x => x.key === params.id) ?? REPORTS[0]; const [range, setRange] = useState("30");
  return (<><AppBar title={r.title} subtitle={r.unit} actions={<MoreBtn actions={[{ label: "Export CSV", icon: <Download size={22} />, onClick: () => nav.toast("CSV exported (demo)") }]} />} /><Page>
    {params.ask && <Banner tone="info">“{params.ask}” — the numbers below come from your records. <EviTag /></Banner>}
    <p className="muted">{r.q}</p><Segmented value={range} onChange={setRange} options={[{ key: "7", label: "7 days" }, { key: "30", label: "30 days" }, { key: "90", label: "90 days" }]} />
    <Gate><Card>{r.kind === "bar" ? <Bars data={r.data} height={160} fmt={n => (r.key === "billable" ? `${(n / 1000).toFixed(1)}k` : String(n))} /> : r.kind === "line" ? <><Line data={r.data.map(d => d.v)} height={140} /><div className="spread small muted">{r.data.map(d => <span key={d.d}>{d.d}</span>)}</div></> : <HBars data={r.data} max={r.unit.startsWith("%") ? 100 : undefined} fmt={n => (r.unit.startsWith("%") ? `${n}%` : String(n))} />}</Card>
      <Section title="Data"><div className="list-card">{r.data.map(d => <ListRow key={d.d} title={d.d} trailing={<b className="num strong">{d.v}</b>} chevron={false} />)}</div></Section></Gate>
  </Page></>);
}
export function ProfitabilityScreen() {
  const nav = useNav(); const [by, setBy] = useState("customer"); const rows: Record<string, { d: string; rev: number; cost: number }[]> = { customer: [{ d: "Metro Hospital", rev: 18400, cost: 11200 }, { d: "ABC Manufacturing", rev: 12100, cost: 9900 }, { d: "City Facilities", rev: 9800, cost: 8700 }], trade: [{ d: "HVAC", rev: 21000, cost: 12600 }, { d: "Electrical", rev: 11000, cost: 8800 }, { d: "Elevator", rev: 8200, cost: 7700 }], tech: [{ d: "Emily Johnson", rev: 15000, cost: 9100 }, { d: "Sarah Wilson", rev: 13000, cost: 9800 }] };
  const list = rows[by] ?? rows.customer; const rev = list.reduce((a, x) => a + x.rev, 0), cost = list.reduce((a, x) => a + x.cost, 0);
  return (<><AppBar menu title="Profitability" subtitle="Margin by job, customer and trade" actions={<MoreBtn actions={[{ label: "Export CSV", icon: <Download size={22} />, onClick: () => nav.toast("CSV exported (demo)") }]} />} /><Page><Gate>
    <div className="kpi-grid"><Kpi label="Revenue" value={money(rev)} /><Kpi label="Cost" value={money(cost)} /><Kpi label="Margin" value={money(rev - cost)} tone="success" /><Kpi label="Margin %" value={`${Math.round(((rev - cost) / rev) * 100)}%`} /></div>
    <Segmented value={by} onChange={setBy} options={[{ key: "customer", label: "Customer" }, { key: "trade", label: "Trade" }, { key: "tech", label: "Technician" }]} />
    <Card>{list.map(x => { const m = Math.round(((x.rev - x.cost) / x.rev) * 100); return <div key={x.d} className="spread" style={{ padding: "8px 0" }}><div><div className="row-title" style={{ fontSize: 14 }}>{x.d}</div><div className="small muted">{money(x.rev)} revenue</div></div><Badge tone={m < 20 ? "error" : m < 35 ? "warning" : "success"}>{m}%</Badge></div>; })}</Card>
    <Section title="Why is margin low?"><Card><div className="row-flex"><Info size={18} /><span style={{ fontSize: 14 }}>2 flags: labour over plan on JOB-4066 (+3.1h) and parts not billed on JOB-4091.</span></div><Button variant="secondary" full style={{ marginTop: 10 }} icon={<Sparkle size={16} />} onClick={() => nav.openSheet(<SheetBody title="Explain this"><Banner tone="warning">Demo AI. It may only quote figures our code worked out.</Banner><p style={{ marginTop: 10 }}>Margin is lowest where labour hours ran over plan. Rebilling the unbilled parts on JOB-4091 would add about $410.</p></SheetBody>)}>Explain this</Button></Card></Section>
  </Gate></Page></>);
}
export function TimesheetsScreen() {
  const { s, mut } = useStore(); const nav = useNav(); const tech = nav.role === "Technician";
  return (<><AppBar menu={tech || nav.tab === "more"} title="Timesheet" subtitle="Hours worked" actions={<SyncPill />} /><Page footer={<Button size="lg" full variant={s.clockedIn ? "dark" : "primary"} icon={s.clockedIn ? <Stop size={20} weight="fill" /> : <Play size={20} weight="fill" />} onClick={() => { mut(d => (d.clockedIn = !d.clockedIn)); nav.toast(s.clockedIn ? "Clocked out. 2h 17m today" : "Clocked in 10:15"); }}>{s.clockedIn ? "Clock out" : "Clock in"}</Button>}>
    <Card accent={s.clockedIn}><div className="spread"><div><div className="small muted">{s.clockedIn ? "Clocked in since 07:58" : "Not clocked in"}</div><div className="kpi-v num">{s.clockedIn ? "2h 17m" : "0h 00m"}</div></div><Badge tone={s.clockedIn ? "success" : "neutral"}>{s.clockedIn ? "On the clock" : "Off"}</Badge></div></Card>
    <div className="kpi-grid"><Kpi label="This week" value="34.4h" /><Kpi label="Overtime" value="0h" /></div>
    <Section title="Recent days" action={!tech ? <Button size="sm" variant="text" icon={<Download size={16} />} onClick={() => nav.toast("Timesheet exported (demo)")}>Export</Button> : undefined}><div className="list-card">{TIME_ENTRIES.map(t => <ListRow key={t.day} title={t.day} sub={`${t.in} – ${t.out} · ${t.job}`} chevron={false} trailing={<b className="num strong">{t.hours}h</b>} />)}</div></Section></Page></>);
}

export function AgentsHub() {
  const { s, mut } = useStore(); const nav = useNav();
  return (<><AppBar menu title="AI hub" subtitle="Agents never act on their own" actions={<EviTag />} /><Page><Gate>
    <Banner tone="info">Rule-based agents list what needs a person. They change, send and book nothing. Company AI is off by default.</Banner>
    <Section title="Agents">{s.agents.map(a => { const open = a.findings.filter(f => !s.dismissedFindings.includes(f.id)).length; return <Card key={a.key} onClick={() => nav.push("agent", { id: a.key })}><div className="spread"><div className="row-flex"><Robot size={22} color="var(--primary-text)" /><b className="strong">{a.name}</b></div>{open > 0 ? <Badge tone="warning">{open} to review</Badge> : <Badge tone="neutral">{a.on ? "Nothing to review" : "Off"}</Badge>}</div><p className="row-sub" style={{ marginTop: 4 }}>{a.blurb}</p></Card>; })}</Section>
    <Section title="Planned (not available yet)"><div className="list-card">{["Phone and SMS receptionist", "Remote video expert", "Review import and posting", "Agents on a timer"].map(x => <ListRow key={x} title={x} sub="Planned · demo with sample data only" chevron={false} trailing={<Badge tone="neutral" dot={false}>Planned</Badge>} />)}</div></Section>
  </Gate></Page></>);
}
export function AgentDetail({ params }: { params: Record<string, string> }) {
  const { s, mut } = useStore(); const nav = useNav(); const a = s.agents.find(x => x.key === params.id)!; const mgr = nav.role === "Administrator" || nav.role === "Service manager"; const [why, setWhy] = useState<string | null>(null);
  return (<><AppBar title={a.name} subtitle="Rule-based · fixed guardrails" /><Page>
    <Card><Toggle label="Enabled" sub={mgr ? "Managers can switch agents on or off" : "Only managers can change this"} on={a.on} disabled={!mgr} onChange={b => mut(d => (d.agents.find(x => x.key === a.key)!.on = b))} /><Button full variant="secondary" disabled={!a.on} icon={<Play size={16} />} onClick={() => nav.toast("Agent ran. Findings updated")}>Run now</Button></Card>
    <Section title="Findings">{a.findings.filter(f => !s.dismissedFindings.includes(f.id)).map(f => <Card key={f.id}><div className="row-title">{f.title}</div>{why === f.id && <p className="small muted" style={{ margin: "6px 0" }}>{f.why}</p>}<div style={{ display: "flex", gap: 8, marginTop: 8 }}><Button size="sm" variant="text" onClick={() => setWhy(why === f.id ? null : f.id)}>Ask why</Button><Button size="sm" variant="secondary" onClick={() => { mut(d => d.dismissedFindings.push(f.id)); nav.toast("Dismissed and logged in the audit trail"); }}>Dismiss</Button><Button size="sm" onClick={() => { mut(d => d.dismissedFindings.push(f.id)); nav.toast("Approved and logged"); }}>Approve</Button></div></Card>)}
      {a.findings.filter(f => !s.dismissedFindings.includes(f.id)).length === 0 && <Empty icon={<Check size={32} />} title="Nothing to review" body={a.on ? "This agent found nothing that needs a person." : "Switch this agent on to see findings."} />}</Section></Page></>);
}
