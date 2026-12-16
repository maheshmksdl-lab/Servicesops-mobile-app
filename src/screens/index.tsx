import type { ComponentType } from "react";
import { useNav } from "../navigation/nav";
import { canOpen } from "../mock-data/data";
import { HomeScreen, AttentionScreen, NotificationsScreen, SearchScreen, EviScreen, ProfileScreen, PreferencesScreen } from "./home";
import { WorkHub, RequestDetail, RequestNew, DraftFromNotes, WorkOrderDetail, WorkOrderNew, JobDetail, JobNew } from "./work";
import { DispatchScreen, FollowUpScreen, OptimizeScreen } from "./dispatch";
import { TechToday, TechJobs, TechJob, SignOff, ServiceReport, HandsFree, Nameplate, FieldChat } from "./tech";
import { RecordsHub, CustomersList, CustomerDetail, CustomerNew, LogCall, AssetsList, AssetDetail, AssetNew, InventoryScreen, PartDetail, CatalogScreen, PlansScreen, PartnersList, PartnerDetail, PartnerNew } from "./records";
import { BillingScreen, InvoiceDetail, InsightsScreen, ReportsScreen, ReportDetail, ProfitabilityScreen, TimesheetsScreen, AgentsHub, AgentDetail } from "./business";
import { MoreScreen, HelpScreen, SettingsHub, SettingDetail, UsersScreen, IntegrationsScreen } from "./settings";
import { WOList } from "./extra";

type P = { params: Record<string, string> };
const DispatchOrBilling = () => { const { role } = useNav(); return canOpen(role, "dispatch") ? <DispatchScreen /> : <BillingScreen />; };

export const SCREENS: Record<string, ComponentType<P>> = {
  home: HomeScreen, attention: AttentionScreen, notifications: NotificationsScreen, search: SearchScreen, evi: EviScreen, profile: ProfileScreen, preferences: PreferencesScreen,
  work: WorkHub, request: RequestDetail, "request-new": RequestNew, "draft-notes": DraftFromNotes, wo: WorkOrderDetail, "wo-new": WorkOrderNew, "wo-list": WOList, job: JobDetail, "job-new": JobNew,
  dispatch: DispatchOrBilling, followup: FollowUpScreen, optimize: OptimizeScreen,
  "tech-today": TechToday, "tech-jobs": TechJobs, "tech-job": TechJob, signoff: SignOff, report: ((p: P) => (p.params.id && /^\d+$/.test(p.params.id) ? <ServiceReport {...p} /> : <ReportDetail {...p} />)) as ComponentType<P>, handsfree: HandsFree, nameplate: Nameplate, "field-chat": FieldChat,
  records: RecordsHub, customers: CustomersList, customer: CustomerDetail, "customer-new": CustomerNew, "log-call": LogCall, assets: AssetsList, asset: AssetDetail, "asset-new": AssetNew,
  inventory: InventoryScreen, part: PartDetail, catalog: CatalogScreen, plans: PlansScreen, partners: PartnersList, partner: PartnerDetail, "partner-new": PartnerNew,
  billing: BillingScreen, invoice: InvoiceDetail, insights: InsightsScreen, reports: ReportsScreen, profitability: ProfitabilityScreen, timesheets: TimesheetsScreen, agents: AgentsHub, agent: AgentDetail,
  more: MoreScreen, help: HelpScreen, settings: SettingsHub, setting: SettingDetail, users: UsersScreen, integrations: IntegrationsScreen,
};
