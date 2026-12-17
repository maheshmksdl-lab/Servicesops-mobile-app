import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Role } from "../mock-data/data";

export interface Route { name: string; params?: Record<string, string>; key: string }
export type Tab = "home" | "work" | "dispatch" | "records" | "more" | "today" | "jobs" | "van" | "time";
export type Stage = "splash" | "login" | "forgot" | "forgot-sent" | "reset" | "register" | "verify" | "invite" | "onboarding" | "app";
export type DemoState = "normal" | "loading" | "empty" | "error";
export type Brand = "amber" | "blue" | "green" | "red";

export interface Toast { id: number; msg: string; tone: "success" | "error" | "info" }
export interface ConfirmOpts { title: string; body?: string; confirm: string; tone?: "danger" | "primary"; onConfirm: () => void; reason?: { label: string; required?: boolean; options?: string[] }; onReason?: (r: string) => void }

interface Ctx {
  stage: Stage; setStage: (s: Stage) => void;
  role: Role; setRole: (r: Role) => void;
  theme: "light" | "dark"; setTheme: (t: "light" | "dark") => void;
  brand: Brand; setBrand: (b: Brand) => void;
  statusBlock: boolean; setStatusBlock: (b: boolean) => void;
  demoState: DemoState; setDemoState: (d: DemoState) => void;
  tab: Tab; route: Route; stack: Route[];
  setTab: (t: Tab) => void; push: (name: string, params?: Record<string, string>) => void; pop: () => void; replace: (name: string, params?: Record<string, string>) => void; popToRoot: () => void;
  go: (path: string) => void;
  openIn: (t: Tab, name?: string, params?: Record<string, string>) => void;
  drawer: boolean; setDrawer: (b: boolean) => void;
  sheet: ReactNode | null; openSheet: (n: ReactNode) => void; closeSheet: () => void;
  confirmOpts: ConfirmOpts | null; confirm: (o: ConfirmOpts) => void; closeConfirm: () => void;
  toasts: Toast[]; toast: (msg: string, tone?: Toast["tone"]) => void;
  online: boolean; setOnline: (b: boolean) => void;
  dir: "fwd" | "back";
}
const NavCtx = createContext<Ctx>(null as unknown as Ctx);
export const useNav = () => useContext(NavCtx);

let uid = 0;
const mk = (name: string, params?: Record<string, string>): Route => ({ name, params, key: `${name}-${++uid}` });
export const ROOTS: Record<Tab, string> = { home: "home", work: "work", dispatch: "dispatch", records: "records", more: "more", today: "tech-today", jobs: "tech-jobs", van: "inventory", time: "timesheets" };

// Path → screen. Used by notifications, search results and "Jump to screen".
const PATHS: [RegExp, (m: RegExpMatchArray) => { name: string; params?: Record<string, string> }, Tab][] = [
  [/^requests\/new$/, () => ({ name: "request-new" }), "work"],
  [/^requests\/(.+)$/, m => ({ name: "request", params: { id: m[1] } }), "work"],
  [/^wo\/new$/, () => ({ name: "wo-new" }), "work"],
  [/^wo\/(.+)$/, m => ({ name: "wo", params: { id: m[1] } }), "work"],
  [/^jobs\/new$/, () => ({ name: "job-new" }), "work"],
  [/^jobs\/(.+)$/, m => ({ name: "job", params: { id: m[1] } }), "work"],
  [/^tech\/(.+)$/, m => ({ name: "tech-job", params: { id: m[1] } }), "today"],
  [/^customers\/new$/, () => ({ name: "customer-new" }), "records"],
  [/^customers\/(.+)$/, m => ({ name: "customer", params: { id: m[1] } }), "records"],
  [/^assets\/(.+)$/, m => ({ name: "asset", params: { id: m[1] } }), "records"],
  [/^billing\/(.+)$/, m => ({ name: "invoice", params: { id: m[1] } }), "more"],
  [/^partners\/(.+)$/, m => ({ name: "partner", params: { id: m[1] } }), "records"],
];

export function NavProvider({ children, initialRole = "Service manager" as Role }: { children: ReactNode; initialRole?: Role }) {
  const [stage, setStage] = useState<Stage>("splash");
  const [role, setRoleState] = useState<Role>(initialRole);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [brand, setBrand] = useState<Brand>("amber");
  const [statusBlock, setStatusBlock] = useState(false);
  const [demoState, setDemoState] = useState<DemoState>("normal");
  const [tab, setTabState] = useState<Tab>("home");
  const [stacks, setStacks] = useState<Record<string, Route[]>>({});
  const [drawer, setDrawer] = useState(false);
  const [sheet, setSheet] = useState<ReactNode | null>(null);
  const [confirmOpts, setConfirm] = useState<ConfirmOpts | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [online, setOnline] = useState(true);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");

  const rootFor = (t: Tab) => mk(ROOTS[t]);
  const stack = stacks[tab] ?? [rootFor(tab)];
  const route = stack[stack.length - 1];

  const setTab = useCallback((t: Tab) => { setDir("fwd"); setTabState(t); setStacks(s => (s[t] ? { ...s, [t]: [s[t][0]] } : { ...s, [t]: [rootFor(t)] })); setDrawer(false); }, []);
  const push = useCallback((name: string, params?: Record<string, string>) => { setDir("fwd"); setStacks(s => { const cur = s[tab] ?? [rootFor(tab)]; return { ...s, [tab]: [...cur, mk(name, params)] }; }); }, [tab]);
  const pop = useCallback(() => { setDir("back"); setStacks(s => { const cur = s[tab] ?? [rootFor(tab)]; return cur.length > 1 ? { ...s, [tab]: cur.slice(0, -1) } : s; }); }, [tab]);
  const replace = useCallback((name: string, params?: Record<string, string>) => { setStacks(s => { const cur = s[tab] ?? [rootFor(tab)]; return { ...s, [tab]: [...cur.slice(0, -1), mk(name, params)] }; }); }, [tab]);
  const popToRoot = useCallback(() => { setDir("back"); setStacks(s => { const cur = s[tab] ?? [rootFor(tab)]; return { ...s, [tab]: [cur[0]] }; }); }, [tab]);

  const roleTabs = (r: Role): Tab[] => (r === "Technician" ? ["today", "jobs", "van", "time", "more"] : ["home", "work", "dispatch", "records", "more"]);
  const setRole = useCallback((r: Role) => { setRoleState(r); const t = roleTabs(r)[0]; setTabState(t); setStacks({}); setDrawer(false); }, []);

  const go = useCallback((path: string) => {
    setDrawer(false); setSheet(null); setDir("fwd");
    const clean = path.replace(/^\//, "");
    for (const [re, fn, t] of PATHS) {
      const m = clean.match(re);
      if (m) {
        const target = fn(m); const useTab: Tab = role === "Technician" && t !== "today" ? "today" : role === "Technician" ? "today" : t;
        setTabState(useTab);
        setStacks(s => ({ ...s, [useTab]: [s[useTab]?.[0] ?? rootFor(useTab), mk(target.name, target.params)] }));
        return;
      }
    }
    // plain module screens live under the "more" tab (or their natural tab)
    const home: Record<string, Tab> = { home: "home", work: "work", dispatch: "dispatch", records: "records", more: "more" };
    if (home[clean]) { setTab(home[clean]); return; }
    const t: Tab = role === "Technician" ? "more" : "more";
    setTabState(t);
    setStacks(s => ({ ...s, [t]: [s[t]?.[0] ?? rootFor(t), mk(clean.split("/")[0], clean.includes("/") ? { id: clean.split("/")[1] } : undefined)] }));
  }, [role, setTab]);

  const openIn = useCallback((t: Tab, name?: string, params?: Record<string, string>) => { setDrawer(false); setSheet(null); setDir("fwd"); setTabState(t); setStacks(s => ({ ...s, [t]: name ? [rootFor(t), mk(name, params)] : [rootFor(t)] })); }, []);

  const toast = useCallback((msg: string, tone: Toast["tone"] = "success") => {
    const id = ++uid; setToasts(t => [...t, { id, msg, tone }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2800);
  }, []);

  const v = useMemo<Ctx>(() => ({
    stage, setStage, role, setRole, theme, setTheme, brand, setBrand, statusBlock, setStatusBlock, demoState, setDemoState, tab, route, stack, setTab, push, pop, replace, popToRoot, go, openIn, drawer, setDrawer,
    sheet, openSheet: setSheet, closeSheet: () => setSheet(null), confirmOpts, confirm: setConfirm, closeConfirm: () => setConfirm(null), toasts, toast, online, setOnline, dir,
  }), [stage, role, theme, brand, statusBlock, demoState, tab, route, stack, drawer, sheet, confirmOpts, toasts, online, dir, setTab, push, pop, replace, popToRoot, go, openIn, setRole, toast]);

  return <NavCtx.Provider value={v}>{children}</NavCtx.Provider>;
}
export { roleTabsFor };
function roleTabsFor(r: Role): Tab[] { return r === "Technician" ? ["today", "jobs", "van", "time", "more"] : ["home", "work", "dispatch", "records", "more"]; }
