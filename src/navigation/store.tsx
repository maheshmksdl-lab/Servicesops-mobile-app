import { createContext, useContext, useState, type ReactNode } from "react";
import * as D from "../mock-data/data";

// All state is local, in memory, and resets on reload (like the web app's sample data).
const initial = () => ({
  requests: structuredClone(D.REQUESTS), workOrders: structuredClone(D.WORK_ORDERS), jobs: structuredClone(D.JOBS), invoices: structuredClone(D.INVOICES),
  estimates: structuredClone(D.ESTIMATES), partRequests: structuredClone(D.PART_REQUESTS), returns: structuredClone(D.PART_RETURNS),
  notifications: structuredClone(D.NOTIFICATIONS), customers: structuredClone(D.CUSTOMERS), assets: structuredClone(D.ASSETS), partners: structuredClone(D.PARTNERS),
  plans: structuredClone(D.PLANS_DUE), catalog: structuredClone(D.CATALOG), parts: structuredClone(D.PARTS), agents: structuredClone(D.AGENTS),
  favorites: ["Dispatch", "Billing"] as string[], clockedIn: true, shareLocation: true, homeWidgets: ["attention", "visits", "money", "activity", "agents"] as string[],
  dismissedFindings: [] as string[], settings: {} as Record<string, Record<string, string | boolean>>, optimizeApplied: false, ui: { workSeg: "requests", recordsSeg: "customers", dispatchView: "queue" } as Record<string, string>, readyDone: [] as string[],
});
export type State = ReturnType<typeof initial>;
interface Store { s: State; mut: (fn: (d: State) => void) => void; reset: () => void }
const Ctx = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(Ctx);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const mut = (fn: (d: State) => void) => setS(prev => { const n = structuredClone(prev); fn(n); return n; });
  return <Ctx.Provider value={{ s, mut, reset: () => setS(initial()) }}>{children}</Ctx.Provider>;
}
