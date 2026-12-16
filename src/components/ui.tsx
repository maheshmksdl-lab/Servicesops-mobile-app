import { useEffect, useState, type ReactNode, type CSSProperties } from "react";
import { ArrowLeft, CaretRight, CaretDown, MagnifyingGlass, X, Check, WarningCircle, CheckCircle, Info, Tray, CalendarBlank, CaretLeft, DotsThreeVertical, ArrowsClockwise } from "@phosphor-icons/react";
import { useNav } from "../navigation/nav";

export type Tone = "neutral" | "info" | "success" | "warning" | "error" | "primary";
const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");

/* ───────── App bar / page ───────── */
export function AppBar({ title, subtitle, onBack, back = true, actions, menu, large }: { title: string; subtitle?: string; onBack?: () => void; back?: boolean; actions?: ReactNode; menu?: boolean; large?: boolean }) {
  const { pop, setDrawer } = useNav();
  return (
    <header className={cx("appbar", large && "large")}>
      {menu ? <button className="icon-btn" aria-label="Open navigation menu" onClick={() => setDrawer(true)}><span className="hamburger" /></button>
        : back ? <button className="icon-btn" aria-label="Back" onClick={onBack ?? pop}><ArrowLeft size={22} /></button> : <span style={{ width: 8 }} />}
      <div className="appbar-title"><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      <div className="appbar-actions">{actions}</div>
    </header>
  );
}
export function Page({ children, footer, pad = true, gap = 12 }: { children: ReactNode; footer?: ReactNode; pad?: boolean; gap?: number }) {
  return (<><div className="body" style={{ padding: pad ? undefined : 0, gap }}>{children}</div>{footer && <div className="footer-bar">{footer}</div>}</>);
}
export const IconBtn = ({ children, label, onClick, badge }: { children: ReactNode; label: string; onClick?: () => void; badge?: number }) => (
  <button className="icon-btn" aria-label={label} onClick={onClick}>{children}{!!badge && <span className="dot-badge">{badge > 9 ? "9+" : badge}</span>}</button>
);

/* ───────── Buttons ───────── */
export function Button({ children, variant = "primary", size = "md", icon, loading, disabled, full, onClick, type = "button", style }: { children?: ReactNode; variant?: "primary" | "secondary" | "text" | "danger" | "dark"; size?: "sm" | "md" | "lg"; icon?: ReactNode; loading?: boolean; disabled?: boolean; full?: boolean; onClick?: () => void; type?: "button" | "submit"; style?: CSSProperties }) {
  return (
    <button type={type} className={cx("btn", `btn-${variant}`, `btn-${size}`, full && "full", loading && "loading")} disabled={disabled || loading} onClick={onClick} style={style}>
      {loading ? <span className="spinner" /> : icon}{children}
    </button>
  );
}

/* ───────── Badges, chips ───────── */
export const Badge = ({ tone = "neutral", children, dot = true }: { tone?: Tone; children: ReactNode; dot?: boolean }) => <span className={cx("badge", `t-${tone}`)}>{dot && <i />}{children}</span>;
export const PriorityBadge = ({ p }: { p: "High" | "Medium" | "Low" }) => <span className={cx("prio", `p-${p}`)}>{p}</span>;
export function Chip({ label, selected, onClick, count, onClear }: { label: string; selected?: boolean; onClick?: () => void; count?: number; onClear?: () => void }) {
  return <button className={cx("chip", selected && "sel")} onClick={onClick} aria-pressed={selected}>{selected && <Check size={14} weight="bold" />}{label}{count !== undefined && <b>{count}</b>}{onClear && selected && <X size={14} onClick={e => { e.stopPropagation(); onClear(); }} />}</button>;
}
export const ChipRow = ({ children }: { children: ReactNode }) => <div className="chip-row">{children}</div>;

/* ───────── Cards & rows ───────── */
export const Card = ({ children, onClick, accent, style, pad = true }: { children: ReactNode; onClick?: () => void; accent?: boolean; style?: CSSProperties; pad?: boolean }) =>
  <div className={cx("card", onClick && "tap", accent && "accent")} onClick={onClick} style={{ ...(pad ? {} : { padding: 0 }), ...style }} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined}>{children}</div>;
export const Section = ({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) => (
  <section className="section">{(title || action) && <div className="section-h"><h2>{title}</h2>{action}</div>}{children}</section>
);
export function ListRow({ title, sub, meta, leading, trailing, onClick, chevron = true }: { title: ReactNode; sub?: ReactNode; meta?: ReactNode; leading?: ReactNode; trailing?: ReactNode; onClick?: () => void; chevron?: boolean }) {
  return (
    <div className={cx("row", onClick && "tap")} onClick={onClick} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined}>
      {leading && <div className="row-lead">{leading}</div>}
      <div className="row-main"><div className="row-title">{title}</div>{sub && <div className="row-sub">{sub}</div>}{meta && <div className="row-meta">{meta}</div>}</div>
      {trailing}{onClick && chevron && <CaretRight size={16} className="row-chev" />}
    </div>
  );
}
export const Divider = () => <hr className="divider" />;
export const KV = ({ k, v }: { k: string; v: ReactNode }) => <div className="kv"><span>{k}</span><b>{v}</b></div>;
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const ini = name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: `hsl(${h} 35% 90%)`, color: `hsl(${h} 45% 28%)` }}>{ini}</span>;
}
export const TradeDot = ({ color }: { color: string }) => <i className="trade-dot" style={{ background: color }} />;

/* ───────── KPI / charts ───────── */
export const Kpi = ({ label, value, trend, tone, onClick, icon }: { label: string; value: ReactNode; trend?: string; tone?: Tone; onClick?: () => void; icon?: ReactNode }) => (
  <div className={cx("kpi", onClick && "tap")} onClick={onClick}><div className="kpi-l">{icon}{label}</div><div className="kpi-v num">{value}</div>{trend && <div className={cx("kpi-t", tone && `c-${tone}`)}>{trend}</div>}</div>
);
export function Bars({ data, color = "var(--chart-1)", height = 120, fmt = (n: number) => String(n), highlight }: { data: { d: string; v: number }[]; color?: string; height?: number; fmt?: (n: number) => string; highlight?: number }) {
  const max = Math.max(...data.map(x => x.v), 1);
  return (
    <div className="bars" style={{ height }} role="img" aria-label="Bar chart">
      {data.map((x, i) => (
        <div key={x.d} className="bar-col"><span className="bar-val num">{x.v ? fmt(x.v) : ""}</span><div className="bar" style={{ height: `${(x.v / max) * 100}%`, background: highlight === undefined || highlight === i ? color : "var(--border)" }} /><span className="bar-lab">{x.d}</span></div>
      ))}
    </div>
  );
}
export function HBars({ data, fmt = (n: number) => String(n), max, color = "var(--chart-1)" }: { data: { d: string; v: number }[]; fmt?: (n: number) => string; max?: number; color?: string }) {
  const m = max ?? Math.max(...data.map(x => x.v), 1);
  return <div className="hbars">{data.map(x => <div key={x.d} className="hbar"><div className="hbar-top"><span>{x.d}</span><b className="num">{fmt(x.v)}</b></div><div className="hbar-track"><div style={{ width: `${(x.v / m) * 100}%`, background: color }} /></div></div>)}</div>;
}
export function Donut({ parts, size = 112, center }: { parts: { label: string; v: number; color: string }[]; size?: number; center?: ReactNode }) {
  const total = parts.reduce((s, p) => s + p.v, 0) || 1; let acc = 0; const r = 40, c = 2 * Math.PI * r;
  return (
    <div className="donut-wrap">
      <div style={{ position: "relative", width: size, height: size }}>
        <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="Donut chart"><circle cx="50" cy="50" r={r} fill="none" stroke="var(--border-soft)" strokeWidth="14" />
          {parts.map(p => { const len = (p.v / total) * c; const el = <circle key={p.label} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acc} transform="rotate(-90 50 50)" />; acc += len; return el; })}</svg>
        <div className="donut-center">{center}</div>
      </div>
      <ul className="legend">{parts.map(p => <li key={p.label}><i style={{ background: p.color }} />{p.label}<b className="num">{p.v}</b></li>)}</ul>
    </div>
  );
}
export function Line({ data, color = "var(--chart-1)", height = 90 }: { data: number[]; color?: string; height?: number }) {
  const max = Math.max(...data), min = Math.min(...data); const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${100 - ((v - min) / (max - min || 1)) * 80 - 10}`).join(" ");
  return <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: "100%", height }} role="img" aria-label="Trend line"><polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>;
}
export const Progress = ({ value, tone = "primary" }: { value: number; tone?: Tone }) => <div className="progress"><div className={`t-${tone}`} style={{ width: `${Math.min(100, value)}%` }} /></div>;

/* ───────── Tabs / segmented / search ───────── */
export function Tabs({ tabs, value, onChange }: { tabs: { key: string; label: string; count?: number }[]; value: string; onChange: (k: string) => void }) {
  return <div className="tabs" role="tablist">{tabs.map(t => <button key={t.key} role="tab" aria-selected={value === t.key} className={cx(value === t.key && "sel")} onClick={() => onChange(t.key)}>{t.label}{t.count !== undefined && <b>{t.count}</b>}</button>)}</div>;
}
export function Segmented({ options, value, onChange }: { options: { key: string; label: string }[]; value: string; onChange: (k: string) => void }) {
  return <div className="seg" role="tablist">{options.map(o => <button key={o.key} role="tab" aria-selected={value === o.key} className={cx(value === o.key && "sel")} onClick={() => onChange(o.key)}>{o.label}</button>)}</div>;
}
export function SearchBar({ value, onChange, placeholder = "Search", onFilter, filterCount }: { value: string; onChange: (v: string) => void; placeholder?: string; onFilter?: () => void; filterCount?: number }) {
  return (
    <div className="searchbar">
      <div className="search-in"><MagnifyingGlass size={18} /><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />{value && <button aria-label="Clear search" onClick={() => onChange("")}><X size={16} /></button>}</div>
      {onFilter && <button className="icon-btn outline" aria-label="Filters" onClick={onFilter}><SlidersIcon />{!!filterCount && <span className="dot-badge">{filterCount}</span>}</button>}
    </div>
  );
}
const SlidersIcon = () => <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor"><path d="M40 88h33a32 32 0 0 0 62 0h81a8 8 0 0 0 0-16h-81a32 32 0 0 0-62 0H40a8 8 0 0 0 0 16Zm64-24a16 16 0 1 1-16 16 16 16 0 0 1 16-16Zm112 104h-9a32 32 0 0 0-62 0H40a8 8 0 0 0 0 16h105a32 32 0 0 0 62 0h9a8 8 0 0 0 0-16Zm-40 24a16 16 0 1 1 16-16 16 16 0 0 1-16 16Z"/></svg>;

/* ───────── Forms ───────── */
export function Field({ label, required, error, helper, children }: { label: string; required?: boolean; error?: string; helper?: string; children: ReactNode }) {
  return <label className={cx("field", error && "err")}><span className="field-l">{label}{required && <i aria-label="required"> *</i>}</span>{children}{error ? <span className="field-e"><WarningCircle size={14} weight="fill" />{error}</span> : helper && <span className="field-h">{helper}</span>}</label>;
}
export const TextInput = ({ value, onChange, placeholder, type = "text", disabled, prefix, suffix }: { value: string; onChange?: (v: string) => void; placeholder?: string; type?: string; disabled?: boolean; prefix?: ReactNode; suffix?: ReactNode }) =>
  <div className={cx("input", disabled && "dis")}>{prefix}<input type={type} value={value} onChange={e => onChange?.(e.target.value)} placeholder={placeholder} disabled={disabled} />{suffix}</div>;
export const TextArea = ({ value, onChange, placeholder, rows = 4 }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) =>
  <div className="input"><textarea rows={rows} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></div>;
export function SelectField({ value, onChange, options, placeholder = "Select", title }: { value: string; onChange: (v: string) => void; options: string[] | { value: string; label: string; sub?: string }[]; placeholder?: string; title?: string }) {
  const { openSheet, closeSheet } = useNav();
  const opts = (options as (string | { value: string; label: string; sub?: string })[]).map(o => typeof o === "string" ? { value: o, label: o, sub: undefined as string | undefined } : o);
  const cur = opts.find(o => o.value === value);
  return (
    <button type="button" className="input select" onClick={() => openSheet(<SheetBody title={title ?? placeholder}>{opts.map(o => <ListRow key={o.value} title={o.label} sub={o.sub} chevron={false} trailing={o.value === value ? <Check size={18} color="var(--primary-text)" weight="bold" /> : undefined} onClick={() => { onChange(o.value); closeSheet(); }} />)}</SheetBody>)}>
      <span className={cx(!cur && "ph")}>{cur?.label ?? placeholder}</span><CaretDown size={16} />
    </button>
  );
}
export function DateField({ value, onChange, placeholder = "Select date" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const { openSheet, closeSheet } = useNav();
  return <button type="button" className="input select" onClick={() => openSheet(<DatePicker value={value} onPick={v => { onChange(v); closeSheet(); }} />)}><span className={cx(!value && "ph")}>{value || placeholder}</span><CalendarBlank size={18} /></button>;
}
export function DatePicker({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  const [sel, setSel] = useState(value);
  const days = Array.from({ length: 31 }, (_, i) => i + 1); const offset = 1; // Dec 2026 starts Tuesday
  return (
    <SheetBody title="Choose a date" footer={<><Button variant="secondary" full onClick={() => onPick(value)}>Cancel</Button><Button full disabled={!sel} onClick={() => onPick(sel)}>Done</Button></>}>
      <div className="cal-h"><button className="icon-btn" aria-label="Previous month"><CaretLeft size={18} /></button><b>December 2026</b><button className="icon-btn" aria-label="Next month"><CaretRight size={18} /></button></div>
      <div className="cal">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="cal-d">{d}</span>)}
        {Array.from({ length: offset }).map((_, i) => <span key={`o${i}`} />)}
        {days.map(d => { const label = `Dec ${d}`; return <button key={d} className={cx("cal-c", sel === label && "sel", d === 15 && "today")} onClick={() => setSel(label)} aria-label={`December ${d}`}>{d}</button>; })}</div>
    </SheetBody>
  );
}
export const Toggle = ({ on, onChange, label, sub, disabled }: { on: boolean; onChange: (b: boolean) => void; label: string; sub?: string; disabled?: boolean }) => (
  <div className="toggle-row"><div><div className="row-title">{label}</div>{sub && <div className="row-sub">{sub}</div>}</div>
    <button role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={cx("switch", on && "on")} onClick={() => onChange(!on)}><i /></button></div>
);
export const Check_ = ({ on, onChange, label, sub, required }: { on: boolean; onChange: (b: boolean) => void; label: string; sub?: string; required?: boolean }) => (
  <button className={cx("check-row", on && "on")} onClick={() => onChange(!on)} role="checkbox" aria-checked={on}><span className="cbox">{on && <Check size={16} weight="bold" />}</span>
    <span className="check-t">{label}{required && <em>Required</em>}{sub && <small>{sub}</small>}</span></button>
);
export const FormSection = ({ title, children }: { title: string; children: ReactNode }) => <Card><h3 className="form-h">{title}</h3><div className="form-body">{children}</div></Card>;
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return <div className="stepper" role="list">{steps.map((s, i) => <div key={s} role="listitem" className={cx("step", i < current && "done", i === current && "cur")}><span>{i < current ? <Check size={12} weight="bold" /> : i + 1}</span><em>{s}</em></div>)}</div>;
}
export const QtyStepper = ({ value, onChange, min = 0 }: { value: number; onChange: (n: number) => void; min?: number }) => (
  <div className="qty"><button aria-label="Fewer" onClick={() => onChange(Math.max(min, value - 1))}>−</button><b className="num">{value}</b><button aria-label="More" onClick={() => onChange(value + 1)}>+</button></div>
);

/* ───────── Sheets, dialogs, toasts ───────── */
export function SheetBody({ title, children, footer, action }: { title: string; children: ReactNode; footer?: ReactNode; action?: ReactNode }) {
  const { closeSheet } = useNav();
  return (<><div className="sheet-grab" /><div className="sheet-h"><h2>{title}</h2>{action ?? <button className="icon-btn" aria-label="Close" onClick={closeSheet}><X size={20} /></button>}</div><div className="sheet-body">{children}</div>{footer && <div className="sheet-foot">{footer}</div>}</>);
}
export function ActionSheet({ title, actions }: { title?: string; actions: { label: string; icon?: ReactNode; danger?: boolean; disabled?: boolean; onClick: () => void }[] }) {
  const { closeSheet } = useNav();
  return <SheetBody title={title ?? "Actions"}>{actions.map(a => <button key={a.label} disabled={a.disabled} className={cx("action-row", a.danger && "danger")} onClick={() => { closeSheet(); a.onClick(); }}>{a.icon}{a.label}</button>)}</SheetBody>;
}
export const MoreBtn = ({ actions, title }: { actions: Parameters<typeof ActionSheet>[0]["actions"]; title?: string }) => { const { openSheet } = useNav(); return <IconBtn label="More actions" onClick={() => openSheet(<ActionSheet title={title} actions={actions} />)}><DotsThreeVertical size={22} weight="bold" /></IconBtn>; };

export function ConfirmDialog() {
  const { confirmOpts: o, closeConfirm } = useNav(); const [reason, setReason] = useState(""); useEffect(() => setReason(""), [o]);
  if (!o) return null; const blocked = !!o.reason?.required && reason.trim().length < 3;
  return (
    <div className="scrim center" onClick={closeConfirm}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-label={o.title} onClick={e => e.stopPropagation()}>
        <h2>{o.title}</h2>{o.body && <p>{o.body}</p>}
        {o.reason && <Field label={o.reason.label} required={o.reason.required}>{o.reason.options ? <SelectField value={reason} onChange={setReason} options={o.reason.options} placeholder="Choose a reason" /> : <TextArea rows={3} value={reason} onChange={setReason} />}</Field>}
        <div className="dialog-actions"><Button variant="secondary" full onClick={closeConfirm}>Cancel</Button><Button variant={o.tone === "danger" ? "danger" : "primary"} full disabled={blocked} onClick={() => { o.onReason?.(reason); o.onConfirm(); closeConfirm(); }}>{o.confirm}</Button></div>
      </div>
    </div>
  );
}
export function Toasts() {
  const { toasts } = useNav();
  return <div className="toasts" role="status" aria-live="polite">{toasts.map(t => <div key={t.id} className={cx("toast", `t-${t.tone}`)}>{t.tone === "success" ? <CheckCircle size={18} weight="fill" /> : t.tone === "error" ? <WarningCircle size={18} weight="fill" /> : <Info size={18} weight="fill" />}{t.msg}</div>)}</div>;
}

/* ───────── States ───────── */
export const Empty = ({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) => <div className="empty"><div className="empty-i">{icon ?? <Tray size={32} />}</div><h3>{title}</h3>{body && <p>{body}</p>}{action}</div>;
export const ErrorState = ({ onRetry, title = "Couldn't load this", body = "Check your connection and try again. Your unsaved changes are kept on this device." }: { onRetry?: () => void; title?: string; body?: string }) =>
  <div className="empty"><div className="empty-i err"><WarningCircle size={32} /></div><h3>{title}</h3><p>{body}</p><Button variant="secondary" icon={<ArrowsClockwise size={16} />} onClick={onRetry}>Try again</Button></div>;
export const Skeleton = ({ h = 72, n = 1 }: { h?: number; n?: number }) => <>{Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton" style={{ height: h }} aria-hidden="true" />)}</>;
export const SkeletonList = ({ n = 5 }: { n?: number }) => <div role="status" aria-label="Loading" style={{ display: "flex", flexDirection: "column", gap: 10 }}><Skeleton h={76} n={n} /></div>;

/** Wraps list/detail content: brief load, then honours the toolbar's "screen state" switch (loading / empty / error). */
export function Gate({ children, empty, isEmpty, skeleton }: { children: ReactNode; empty?: ReactNode; isEmpty?: boolean; skeleton?: ReactNode }) {
  const { demoState, setDemoState } = useNav(); const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 380); return () => clearTimeout(t); }, []);
  if (!ready || demoState === "loading") return <>{skeleton ?? <SkeletonList />}</>;
  if (demoState === "error") return <ErrorState onRetry={() => setDemoState("normal")} />;
  if (demoState === "empty" || isEmpty) return <>{empty ?? <Empty title="Nothing here yet" />}</>;
  return <>{children}</>;
}
export const Banner = ({ tone = "info", children, action }: { tone?: Tone; children: ReactNode; action?: ReactNode }) => <div className={cx("banner", `t-${tone}`)}>{tone === "error" || tone === "warning" ? <WarningCircle size={18} weight="fill" /> : <Info size={18} weight="fill" />}<div>{children}</div>{action}</div>;

export const FAB = ({ onClick, label, icon }: { onClick: () => void; label: string; icon: ReactNode }) => <button className="fab" aria-label={label} onClick={onClick}>{icon}</button>;
export const EviTag = () => <span className="demo-tag">Demo AI</span>;
