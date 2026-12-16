import type { ReactNode } from "react";
import { SquaresFour, Tray, ClipboardText, Truck, Wrench, Robot, Buildings, Handshake, Cube, Package, Books, CalendarCheck, Receipt, Lightbulb, Clock, ChartBar, ChartLineUp, GearSix, Question, UsersThree, PlugsConnected, ListChecks, Van } from "@phosphor-icons/react";
import { canOpen, type Role } from "../mock-data/data";
import type { Tab } from "./nav";

export interface Mod { key: string; label: string; icon: (s?: number) => ReactNode; group: string; access?: string; target: { tab: Tab; name?: string; seg?: [string, string] } }
const ic = (C: typeof Tray) => (s = 22) => <C size={s} weight="duotone" />;

export const MODULES: Mod[] = [
  { key: "home", label: "Home", icon: ic(SquaresFour), group: "", target: { tab: "home" } },
  { key: "requests", label: "Requests", icon: ic(Tray), group: "Work", access: "requests", target: { tab: "work", seg: ["workSeg", "requests"] } },
  { key: "wo", label: "Work orders", icon: ic(ClipboardText), group: "Work", target: { tab: "work", seg: ["workSeg", "wo"] } },
  { key: "dispatch", label: "Dispatch", icon: ic(Truck), group: "Work", access: "dispatch", target: { tab: "dispatch" } },
  { key: "jobs", label: "Jobs", icon: ic(Wrench), group: "Work", target: { tab: "work", seg: ["workSeg", "jobs"] } },
  { key: "agents", label: "AI hub", icon: ic(Robot), group: "AI", access: "agents", target: { tab: "more", name: "agents" } },
  { key: "customers", label: "Customers", icon: ic(Buildings), group: "Records", access: "customers", target: { tab: "records", name: "customers" } },
  { key: "partners", label: "Partners", icon: ic(Handshake), group: "Records", access: "partners", target: { tab: "records", name: "partners" } },
  { key: "assets", label: "Assets", icon: ic(Cube), group: "Records", target: { tab: "records", name: "assets" } },
  { key: "inventory", label: "Inventory", icon: ic(Package), group: "Records", access: "inventory", target: { tab: "records", name: "inventory" } },
  { key: "catalog", label: "Catalog", icon: ic(Books), group: "Records", access: "catalog", target: { tab: "records", name: "catalog" } },
  { key: "plans", label: "Service plans", icon: ic(CalendarCheck), group: "Records", access: "plans", target: { tab: "records", name: "plans" } },
  { key: "billing", label: "Billing", icon: ic(Receipt), group: "Business", access: "billing", target: { tab: "more", name: "billing" } },
  { key: "insights", label: "Insights", icon: ic(Lightbulb), group: "Business", access: "insights", target: { tab: "more", name: "insights" } },
  { key: "timesheets", label: "Timesheets", icon: ic(Clock), group: "Business", target: { tab: "more", name: "timesheets" } },
  { key: "reports", label: "Reports", icon: ic(ChartBar), group: "Business", access: "reports", target: { tab: "more", name: "reports" } },
  { key: "profitability", label: "Profitability", icon: ic(ChartLineUp), group: "Business", access: "profitability", target: { tab: "more", name: "profitability" } },
  { key: "help", label: "Help", icon: ic(Question), group: "Support", target: { tab: "more", name: "help" } },
  { key: "settings", label: "Settings", icon: ic(GearSix), group: "Support", access: "settings", target: { tab: "more", name: "settings" } },
  { key: "users", label: "Users", icon: ic(UsersThree), group: "Admin", access: "users", target: { tab: "more", name: "users" } },
  { key: "integrations", label: "Integrations", icon: ic(PlugsConnected), group: "Admin", access: "integrations", target: { tab: "more", name: "integrations" } },
];
export const TECH_MODULES: Mod[] = [
  { key: "today", label: "Today", icon: ic(SquaresFour), group: "", target: { tab: "today" } },
  { key: "jobs", label: "My jobs", icon: ic(Wrench), group: "My work", target: { tab: "jobs" } },
  { key: "wo", label: "Work orders", icon: ic(ClipboardText), group: "My work", target: { tab: "more", name: "wo-list" } },
  { key: "assets", label: "Assets", icon: ic(Cube), group: "My work", target: { tab: "more", name: "assets" } },
  { key: "inventory", label: "Van stock & parts", icon: ic(Van), group: "My work", target: { tab: "van" } },
  { key: "timesheets", label: "Timesheet", icon: ic(Clock), group: "My work", target: { tab: "time" } },
  { key: "checklist", label: "Hands-free checklist", icon: ic(ListChecks), group: "Field tools", target: { tab: "more", name: "handsfree" } },
  { key: "help", label: "Help", icon: ic(Question), group: "Support", target: { tab: "more", name: "help" } },
];
export const modulesFor = (role: Role) => (role === "Technician" ? TECH_MODULES : MODULES.filter(m => !m.access || canOpen(role, m.access)));
export { Package };
