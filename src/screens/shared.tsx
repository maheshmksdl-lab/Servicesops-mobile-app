import { useState, type ReactNode } from "react";
import { Phone, MapPin, Clock, CaretRight } from "@phosphor-icons/react";
import { useNav } from "../navigation/nav";
import { Badge, Button, Card, Chip, ChipRow, PriorityBadge, SheetBody, TradeDot, Section } from "../components/ui";
import { STATUS_TONE, WO_TONE, REQ_TONE, TRADE_COLOR, type Job, type WorkOrder, type Request } from "../mock-data/data";

export const JobCard = ({ j, onClick, showTech = true }: { j: Job; onClick?: () => void; showTech?: boolean }) => {
  const { push } = useNav();
  return (
    <Card onClick={onClick ?? (() => push("job", { id: String(j.id) }))}>
      <div className="spread"><span className="small muted num">{j.jobId} · {j.day} {j.time !== "—" ? j.time : ""}</span><Badge tone={STATUS_TONE[j.status]}>{j.status}</Badge></div>
      <div className="row-title" style={{ marginTop: 4 }}>{j.customer}</div>
      <div className="row-sub">{j.name}</div>
      <div className="row-meta"><span className="row-flex small"><TradeDot color={TRADE_COLOR[j.trade]} />{j.trade}</span><PriorityBadge p={j.priority} />{showTech && <span className="small muted">{j.tech}</span>}{j.slaBreached && <Badge tone="error">SLA breached</Badge>}</div>
    </Card>
  );
};
export const WOCard = ({ w, onClick }: { w: WorkOrder; onClick?: () => void }) => {
  const { push } = useNav();
  return (
    <Card onClick={onClick ?? (() => push("wo", { id: String(w.id) }))}>
      <div className="spread"><span className="small muted num">{w.number} · {w.requested}</span><Badge tone={WO_TONE[w.status]}>{w.status}</Badge></div>
      <div className="row-title" style={{ marginTop: 4 }}>{w.title}</div><div className="row-sub">{w.customer}</div>
      <div className="row-meta"><span className="row-flex small"><TradeDot color={TRADE_COLOR[w.trade]} />{w.trade}</span><span className="small muted">{w.workType}</span><PriorityBadge p={w.priority} /></div>
    </Card>
  );
};
export const RequestCard = ({ r, onClick }: { r: Request; onClick?: () => void }) => {
  const { push } = useNav();
  return (
    <Card onClick={onClick ?? (() => push("request", { id: r.number }))}>
      <div className="spread"><span className="small muted num">{r.number} · {r.created}</span><Badge tone={REQ_TONE[r.status]}>{r.status}</Badge></div>
      <div className="row-title" style={{ marginTop: 4 }}>{r.title}</div><div className="row-sub">{r.customer} · via {r.source}</div>
      <div className="row-meta"><span className="row-flex small"><TradeDot color={TRADE_COLOR[r.trade]} />{r.trade}</span><span className="small muted">{r.workType}</span><PriorityBadge p={r.priority} /></div>
    </Card>
  );
};

export interface FilterGroup { key: string; label: string; options: string[] }
export function useFilters(groups: FilterGroup[]) {
  const [f, setF] = useState<Record<string, string[]>>({});
  const { openSheet, closeSheet } = useNav();
  const count = Object.values(f).reduce((n, a) => n + a.length, 0);
  const match = (get: (k: string) => string) => groups.every(g => !(f[g.key]?.length) || f[g.key].includes(get(g.key)));
  const open = () => openSheet(<FilterSheet groups={groups} value={f} onApply={v => { setF(v); closeSheet(); }} />);
  return { f, setF, count, open, match };
}
function FilterSheet({ groups, value, onApply }: { groups: FilterGroup[]; value: Record<string, string[]>; onApply: (v: Record<string, string[]>) => void }) {
  const [v, setV] = useState(value);
  const tog = (k: string, o: string) => setV(p => ({ ...p, [k]: p[k]?.includes(o) ? p[k].filter(x => x !== o) : [...(p[k] ?? []), o] }));
  return (
    <SheetBody title="Filters" footer={<><Button variant="secondary" full onClick={() => setV({})}>Clear all</Button><Button full onClick={() => onApply(v)}>Show results</Button></>}>
      {groups.map(g => <div key={g.key} style={{ margin: "8px 0 12px" }}><div className="field-l" style={{ marginBottom: 8 }}>{g.label}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{g.options.map(o => <Chip key={o} label={o} selected={v[g.key]?.includes(o)} onClick={() => tog(g.key, o)} />)}</div></div>)}
    </SheetBody>
  );
}
export type SortOpt = { key: string; label: string };
export function useSort(opts: SortOpt[]) {
  const [sort, setSort] = useState(opts[0].key); const { openSheet, closeSheet } = useNav();
  const open = () => openSheet(<SheetBody title="Sort by">{opts.map(o => <button key={o.key} className="action-row" onClick={() => { setSort(o.key); closeSheet(); }}>{o.label}{sort === o.key && <b style={{ marginLeft: "auto", color: "var(--primary-text)" }}>✓</b>}</button>)}</SheetBody>);
  return { sort, open, label: opts.find(o => o.key === sort)!.label };
}
export const QuickContact = ({ phone, address }: { phone?: string; address?: string }) => {
  const { toast } = useNav();
  return (<div className="grid2">
    <Button variant="secondary" icon={<MapPin size={18} />} onClick={() => toast(`Opening maps: ${address}`, "info")}>Directions</Button>
    <Button variant="secondary" icon={<Phone size={18} />} onClick={() => toast(`Calling ${phone}`, "info")}>Call</Button>
  </div>);
};
export const ResultCount = ({ n, sortLabel, onSort }: { n: number; sortLabel?: string; onSort?: () => void }) => (
  <div className="spread small muted" style={{ flex: "none" }}><span>{n} result{n === 1 ? "" : "s"}</span>{onSort && <button className="strong row-flex" onClick={onSort}>Sort: {sortLabel}<CaretRight size={12} style={{ transform: "rotate(90deg)" }} /></button>}</div>
);
export const Chain = ({ steps }: { steps: { label: string; on: boolean; icon: ReactNode }[] }) => (
  <div className="chain">{steps.map((s, i) => <span key={s.label} style={{ display: "contents" }}>{i > 0 && <span className={`chain-l ${s.on ? "on" : ""}`} />}<div className={`chain-i ${s.on ? "on" : ""}`}><span>{s.icon}</span>{s.label}</div></span>)}</div>
);
export { Section, Clock, ChipRow };
