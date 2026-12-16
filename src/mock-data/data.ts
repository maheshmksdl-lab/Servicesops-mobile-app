// Local mock data for the DESIGN prototype. Names, statuses and shapes follow ServiceOps' own sample data
// (lib/serviceData.ts, lib/jobsData.ts). Nothing here is connected to a backend.

export type Role = "Administrator" | "Service manager" | "Dispatcher" | "Service coordinator" | "Technician";
export const ROLES: Role[] = ["Administrator", "Service manager", "Dispatcher", "Service coordinator", "Technician"];
export const ROLE_BLURB: Record<Role, string> = {
  Administrator: "Everything, including users and integrations",
  "Service manager": "All work, billing, insights and settings",
  Dispatcher: "Requests, scheduling, dispatch and jobs",
  "Service coordinator": "Requests, customers, estimates and billing",
  Technician: "Own jobs, work orders, assets and timesheet",
};
const MGMT = ["Administrator", "Service manager"];
const FRONT = [...MGMT, "Dispatcher", "Service coordinator"];
const ACCESS: [string, string[]][] = [
  ["users", ["Administrator"]], ["integrations", ["Administrator"]], ["settings", MGMT], ["partners", MGMT], ["insights", MGMT],
  ["reports", MGMT], ["profitability", MGMT], ["billing", [...MGMT, "Service coordinator"]], ["plans", [...MGMT, "Service coordinator"]],
  ["catalog", [...MGMT, "Service coordinator"]], ["dispatch", [...MGMT, "Dispatcher"]], ["customers", FRONT], ["requests", FRONT],
  ["agents", FRONT], ["inventory", [...MGMT, "Dispatcher", "Technician"]],
];
export const canOpen = (role: Role, module: string) => { const r = ACCESS.find(([m]) => m === module); return r ? r[1].includes(role) : true; };
export const sees = { money: (r: Role) => MGMT.includes(r) };

export type Trade = "HVAC" | "Mechanical" | "Plumbing" | "Electrical" | "Preventive" | "Elevator";
export const TRADE_COLOR: Record<Trade, string> = { HVAC: "#2a78d6", Mechanical: "#eb6834", Plumbing: "#1baf7a", Electrical: "#eda100", Preventive: "#e87ba4", Elevator: "#008300" };
export type WorkType = "Installation" | "Service" | "Maintenance" | "Repair" | "Inspection";
export type Priority = "High" | "Medium" | "Low";
export type JobStatus = "Yet to Start" | "Scheduled" | "En route" | "On site" | "Pending" | "Incomplete" | "Completed" | "Cancelled";
export type WOStatus = "New" | "Awaiting approval" | "Ready to schedule" | "Scheduled" | "In progress" | "Completed" | "Cancelled";
export type ReqStatus = "New" | "Reviewing" | "Converted" | "Declined";

export interface Tech { name: string; title: string; phone: string; rating: number; jobs: number; avail: "Available" | "On job" | "Off today" | "On leave"; zone: string; skills: Trade[]; hours: number }
export const TECHS: Tech[] = [
  { name: "Michael Thomas", title: "Senior Technician", phone: "+1 212 555 0187", rating: 4.8, jobs: 128, avail: "On job", zone: "North", skills: ["HVAC", "Mechanical"], hours: 6.5 },
  { name: "Sarah Wilson", title: "Senior Technician", phone: "+1 212 555 0162", rating: 4.7, jobs: 152, avail: "On job", zone: "South", skills: ["Plumbing", "Mechanical"], hours: 7 },
  { name: "Ravi Kumar", title: "Field Technician", phone: "+1 646 555 0118", rating: 4.6, jobs: 96, avail: "Available", zone: "East", skills: ["HVAC", "Preventive"], hours: 3 },
  { name: "Chris Walker", title: "Electrical Technician", phone: "+1 917 555 0173", rating: 4.5, jobs: 83, avail: "Available", zone: "Central", skills: ["Electrical"], hours: 4 },
  { name: "Emily Johnson", title: "Lead Technician", phone: "+1 718 555 0125", rating: 4.9, jobs: 214, avail: "On job", zone: "West", skills: ["HVAC", "Electrical", "Preventive"], hours: 8 },
  { name: "Daniel Smith", title: "HVAC Technician", phone: "+1 201 555 0190", rating: 4.4, jobs: 71, avail: "Off today", zone: "North", skills: ["HVAC"], hours: 0 },
  { name: "James Lee", title: "Field Technician", phone: "+1 203 555 0137", rating: 4.3, jobs: 64, avail: "Available", zone: "South", skills: ["Plumbing", "Preventive"], hours: 2 },
  { name: "Robert Davis", title: "Elevator Technician", phone: "+1 212 555 0154", rating: 4.7, jobs: 109, avail: "On leave", zone: "Central", skills: ["Elevator"], hours: 0 },
];
export const techByName = (n: string) => TECHS.find(t => t.name === n);

export type CustType = "Industrial" | "Commercial" | "Healthcare" | "Hospitality" | "Retail" | "Residential" | "Education" | "Public sector";
export interface Customer { id: string; name: string; type: CustType; status: "Active" | "On hold" | "Inactive"; plan: "Gold AMC" | "Silver AMC" | "Pay per visit"; location: string; street: string; phone: string; email: string; contact: string; contactTitle: string; since: string; terms: string; manager: string; access: string; balance: number }
export const CUSTOMERS: Customer[] = [
  { id: "abc-manufacturing", name: "ABC Manufacturing", type: "Industrial", status: "Active", plan: "Gold AMC", location: "Newark, NJ", street: "410 Industrial Pkwy", phone: "+1 973 555 0142", email: "facilities@abc-mfg.com", contact: "Dana Pierce", contactTitle: "Facilities Manager", since: "Mar 2019", terms: "Net 45", manager: "Alex Morgan", access: "Check in at Gate 2. Hard hat and safety glasses required on the plant floor.", balance: 4820 },
  { id: "global-electronics", name: "Global Electronics", type: "Industrial", status: "Active", plan: "Silver AMC", location: "Jersey City, NJ", street: "88 Harborside Dr", phone: "+1 201 555 0119", email: "ops@globalelec.com", contact: "Ming Zhao", contactTitle: "Facilities Manager", since: "Jan 2021", terms: "Net 30", manager: "Grace Liu", access: "Visitor badge from main reception. ESD footwear in assembly areas.", balance: 0 },
  { id: "city-facilities", name: "City Facilities", type: "Public sector", status: "Active", plan: "Gold AMC", location: "New York, NY", street: "1 Chambers St", phone: "+1 212 555 0100", email: "fm@cityfacilities.gov", contact: "Rosa Delgado", contactTitle: "Facilities Manager", since: "Aug 2017", terms: "Net 30", manager: "Alex Morgan", access: "Service entrance on Chambers St. Escort required above level 3.", balance: 12400 },
  { id: "riverside-office", name: "Riverside Office", type: "Commercial", status: "Active", plan: "Silver AMC", location: "Hoboken, NJ", street: "12 River St", phone: "+1 201 555 0166", email: "bldg@riversideoffice.com", contact: "Tom Hale", contactTitle: "Building Engineer", since: "Jun 2020", terms: "Net 30", manager: "Grace Liu", access: "Loading dock open 7 AM – 6 PM. Building engineer on site.", balance: 1900 },
  { id: "metro-hospital", name: "Metro Hospital", type: "Healthcare", status: "Active", plan: "Gold AMC", location: "Brooklyn, NY", street: "700 Atlantic Ave", phone: "+1 718 555 0170", email: "facilities@metrohospital.org", contact: "Priya Nair", contactTitle: "Facilities Manager", since: "Feb 2016", terms: "Net 30", manager: "Alex Morgan", access: "Report to Facilities office B1. No work in OR corridors without clearance.", balance: 7350 },
  { id: "sunrise-retail", name: "Sunrise Retail", type: "Retail", status: "Active", plan: "Pay per visit", location: "Paramus, NJ", street: "310 Route 17", phone: "+1 201 555 0188", email: "store@sunriseretail.com", contact: "Kelly Ortiz", contactTitle: "Store Manager", since: "Oct 2022", terms: "Net 15", manager: "Grace Liu", access: "Work before 10 AM store opening where possible.", balance: 640 },
  { id: "lakeside-resort", name: "Lakeside Resort", type: "Hospitality", status: "On hold", plan: "Silver AMC", location: "Stamford, CT", street: "5 Lakeview Rd", phone: "+1 203 555 0121", email: "eng@lakesideresort.com", contact: "Marcus Bell", contactTitle: "Chief Engineer", since: "May 2018", terms: "Net 30", manager: "Alex Morgan", access: "Park in staff lot. Contact duty manager on arrival.", balance: 9200 },
  { id: "pinnacle-apartments", name: "Pinnacle Apartments", type: "Residential", status: "Active", plan: "Gold AMC", location: "Queens, NY", street: "44 Skyline Blvd", phone: "+1 718 555 0140", email: "super@pinnacleapts.com", contact: "Luis Ramos", contactTitle: "Superintendent", since: "Sep 2019", terms: "Net 30", manager: "Grace Liu", access: "Super has machine-room keys. Notify residents 24h before elevator outages.", balance: 0 },
  { id: "harbor-view-hotel", name: "Harbor View Hotel", type: "Hospitality", status: "Active", plan: "Silver AMC", location: "Jersey City, NJ", street: "9 Pier Rd", phone: "+1 201 555 0133", email: "eng@harborview.com", contact: "Anita Shah", contactTitle: "Facilities Manager", since: "Apr 2021", terms: "Net 30", manager: "Alex Morgan", access: "Use service elevator only. Quiet hours 10 PM – 7 AM.", balance: 2250 },
  { id: "summit-tech-park", name: "Summit Tech Park", type: "Commercial", status: "Active", plan: "Gold AMC", location: "Newark, NJ", street: "100 Summit Way", phone: "+1 973 555 0177", email: "pm@summittech.com", contact: "Joe Kim", contactTitle: "Property Manager", since: "Nov 2018", terms: "Net 45", manager: "Grace Liu", access: "Badge issued at Building A security desk.", balance: 3100 },
  { id: "greenfield-school", name: "Greenfield School", type: "Education", status: "Active", plan: "Silver AMC", location: "Montclair, NJ", street: "3 Elm St", phone: "+1 973 555 0150", email: "facilities@greenfield.edu", contact: "Nora Fox", contactTitle: "Facilities Director", since: "Jul 2020", terms: "Net 30", manager: "Alex Morgan", access: "Background-checked staff only during school hours.", balance: 0 },
  { id: "brookside-clinic", name: "Brookside Clinic", type: "Healthcare", status: "Active", plan: "Pay per visit", location: "Staten Island, NY", street: "20 Brook Ln", phone: "+1 718 555 0112", email: "office@brooksideclinic.com", contact: "Dr. Evan Cole", contactTitle: "Practice Manager", since: "Jan 2023", terms: "Net 15", manager: "Grace Liu", access: "Patient areas — minimise noise, coordinate with front desk.", balance: 480 },
  { id: "acme-industrial", name: "Acme Industrial Systems", type: "Industrial", status: "Active", plan: "Gold AMC", location: "Edison, NJ", street: "2200 Route 1 South, Plant 2", phone: "+1 732 555 0148", email: "maintenance@acme-industrial.com", contact: "Michael Carter", contactTitle: "Maintenance Manager", since: "Mar 2024", terms: "Net 30", manager: "Alex Morgan", access: "Plant 2 receiving dock. Lock-out/tag-out mandatory on press line.", balance: 5600 },
];
export const customerByName = (n: string) => CUSTOMERS.find(c => c.name === n);

export interface Request { number: string; customer: string; contact: string; phone: string; source: string; trade: Trade; workType: WorkType; title: string; description: string; priority: Priority; status: ReqStatus; site: string; preferred: string; created: string; convertedTo?: string; declineReason?: string }
export const REQUESTS: Request[] = [
  { number: "REQ-1042", customer: "Acme Industrial Systems", contact: "Michael Carter", phone: "+1 732 555 0148", source: "Phone", trade: "Mechanical", workType: "Repair", title: "Hydraulic pressure loss on CNC press", description: "Press 4 loses hydraulic pressure after ~20 min. Production impacted. Lock-out/tag-out required on the press line.", priority: "High", status: "New", site: "2200 Route 1 South, Plant 2", preferred: "Dec 16", created: "Today 08:42" },
  { number: "REQ-1041", customer: "Riverside Office", contact: "Tom Hale", phone: "+1 201 555 0166", source: "Email", trade: "HVAC", workType: "Service", title: "Rooftop unit not cooling upper floors", description: "Space temperature holding at 78°F on floors 5–7 since Monday. Tenants reporting discomfort.", priority: "High", status: "Reviewing", site: "12 River St", preferred: "Dec 16", created: "Today 07:15" },
  { number: "REQ-1040", customer: "Metro Hospital", contact: "Priya Nair", phone: "+1 718 555 0170", source: "Customer portal", trade: "Electrical", workType: "Inspection", title: "Annual thermal scan of sub-panels", description: "Annual electrical safety inspection and thermal scan required for compliance.", priority: "Medium", status: "New", site: "700 Atlantic Ave", preferred: "Dec 19", created: "Yesterday" },
  { number: "REQ-1039", customer: "Sunrise Retail", contact: "Kelly Ortiz", phone: "+1 201 555 0188", source: "Online booking", trade: "Plumbing", workType: "Repair", title: "Low water pressure upper floors", description: "Low water pressure reported on the mezzanine during peak hours.", priority: "Medium", status: "Converted", site: "310 Route 17", preferred: "Dec 15", created: "Dec 13", convertedTo: "WO-2038" },
  { number: "REQ-1038", customer: "Pinnacle Apartments", contact: "Luis Ramos", phone: "+1 718 555 0140", source: "Technician", trade: "Elevator", workType: "Repair", title: "Car doors reopening on floor 3", description: "Car doors reopening repeatedly on floor 3. Requested by technician on site.", priority: "High", status: "Converted", site: "44 Skyline Blvd", preferred: "Dec 14", created: "Dec 12", convertedTo: "WO-2037" },
  { number: "REQ-1037", customer: "Greenfield School", contact: "Nora Fox", phone: "+1 973 555 0150", source: "Web form", trade: "HVAC", workType: "Installation", title: "Install split unit in server room", description: "New 2-ton split unit for the IT closet.", priority: "Low", status: "Declined", site: "3 Elm St", preferred: "Jan 10", created: "Dec 10", declineReason: "Outside service zone / not under contract" },
  { number: "REQ-1036", customer: "Harbor View Hotel", contact: "Anita Shah", phone: "+1 201 555 0133", source: "Phone", trade: "Preventive", workType: "Maintenance", title: "Quarterly PM under AMC", description: "Quarterly PM visit under AMC. Customer asked for a condition report on all major equipment.", priority: "Low", status: "New", site: "9 Pier Rd", preferred: "Dec 20", created: "Dec 11" },
];

export interface WorkOrder { id: number; number: string; title: string; customer: string; trade: Trade; workType: WorkType; priority: Priority; status: WOStatus; source: string; requested: string; preferred: string; description: string; asset?: number; site: string; zone: string; jobIds: number[]; request?: string; notes: { text: string; author: string; at: string }[]; attachments: { name: string; size: string }[]; activity: { label: string; at: string }[]; approval?: "pending" | "approved" | "not required"; partner?: string }
export const WORK_ORDERS: WorkOrder[] = [
  { id: 2040, number: "WO-2040", title: "Hydraulic pressure loss on CNC press", customer: "Acme Industrial Systems", trade: "Mechanical", workType: "Repair", priority: "High", status: "Ready to schedule", source: "Phone", requested: "Today 08:50", preferred: "Dec 16", description: "Press 4 loses hydraulic pressure after ~20 min. Production impacted.", asset: 1, site: "2200 Route 1 South, Plant 2", zone: "South", jobIds: [], request: "REQ-1042", notes: [{ text: "Customer asks for first slot tomorrow.", author: "Priya (Dispatcher)", at: "Today 09:05" }], attachments: [{ name: "press4-fault-photo.jpg", size: "1.2 MB" }], activity: [{ label: "Created from REQ-1042", at: "Today 08:50" }, { label: "Estimate approved ($1,840)", at: "Today 09:30" }], approval: "approved" },
  { id: 2039, number: "WO-2039", title: "Rooftop unit not cooling upper floors", customer: "Riverside Office", trade: "HVAC", workType: "Service", priority: "High", status: "New", source: "Email", requested: "Today 07:20", preferred: "Dec 16", description: "Space temperature holding at 78°F on upper floors.", asset: 2, site: "12 River St", zone: "North", jobIds: [], notes: [], attachments: [], activity: [{ label: "Created", at: "Today 07:20" }], approval: "pending" },
  { id: 2038, number: "WO-2038", title: "Low water pressure upper floors", customer: "Sunrise Retail", trade: "Plumbing", workType: "Repair", priority: "Medium", status: "Scheduled", source: "Customer portal", requested: "Dec 13", preferred: "Dec 15", description: "Low water pressure on the mezzanine during peak hours.", site: "310 Route 17", zone: "South", jobIds: [104], request: "REQ-1039", notes: [], attachments: [], activity: [{ label: "Scheduled with James Lee, Dec 15 14:00", at: "Dec 14" }], approval: "not required" },
  { id: 2037, number: "WO-2037", title: "Car doors reopening on floor 3", customer: "Pinnacle Apartments", trade: "Elevator", workType: "Repair", priority: "High", status: "In progress", source: "Technician", requested: "Dec 12", preferred: "Dec 14", description: "Car doors reopening repeatedly on floor 3.", site: "44 Skyline Blvd", zone: "West", jobIds: [102], request: "REQ-1038", notes: [], attachments: [], activity: [{ label: "Job JOB-4102 on site", at: "Today 09:40" }], approval: "approved" },
  { id: 2036, number: "WO-2036", title: "Annual generator service and load test", customer: "City Facilities", trade: "Mechanical", workType: "Maintenance", priority: "Medium", status: "Awaiting approval", source: "Service contract", requested: "Dec 11", preferred: "Dec 18", description: "Annual generator service and load test required before insurance inspection.", asset: 3, site: "1 Chambers St", zone: "Central", jobIds: [], notes: [], attachments: [{ name: "insurance-letter.pdf", size: "310 KB" }], activity: [{ label: "Estimate sent to customer", at: "Dec 12" }], approval: "pending" },
  { id: 2035, number: "WO-2035", title: "Breaker tripping on sub-panel DP-2", customer: "ABC Manufacturing", trade: "Electrical", workType: "Repair", priority: "High", status: "In progress", source: "Phone", requested: "Dec 11", preferred: "Dec 15", description: "Breaker on sub-panel DP-2 tripping intermittently under load.", asset: 4, site: "410 Industrial Pkwy", zone: "North", jobIds: [101], notes: [], attachments: [], activity: [{ label: "Job JOB-4101 en route", at: "Today 09:55" }], approval: "approved" },
  { id: 2034, number: "WO-2034", title: "Quarterly PM visit under AMC", customer: "Harbor View Hotel", trade: "Preventive", workType: "Maintenance", priority: "Low", status: "Ready to schedule", source: "Service contract", requested: "Dec 10", preferred: "Dec 20", description: "Contracted preventive maintenance visit.", site: "9 Pier Rd", zone: "South", jobIds: [], notes: [], attachments: [], activity: [{ label: "Raised from service plan", at: "Dec 10" }], approval: "not required" },
  { id: 2033, number: "WO-2033", title: "Chiller condenser coil cleaning", customer: "Metro Hospital", trade: "HVAC", workType: "Maintenance", priority: "Medium", status: "Completed", source: "Service contract", requested: "Dec 8", preferred: "Dec 12", description: "Seasonal coil cleaning and performance check.", site: "700 Atlantic Ave", zone: "East", jobIds: [98], notes: [], attachments: [], activity: [{ label: "Completed and invoiced", at: "Dec 12" }], approval: "not required" },
  { id: 2032, number: "WO-2032", title: "Elevator monthly safety inspection", customer: "Pinnacle Apartments", trade: "Elevator", workType: "Inspection", priority: "Medium", status: "Cancelled", source: "Phone", requested: "Dec 6", preferred: "Dec 9", description: "Monthly statutory inspection.", site: "44 Skyline Blvd", zone: "West", jobIds: [], notes: [], attachments: [], activity: [{ label: "Cancelled: duplicate of WO-2030", at: "Dec 7" }], approval: "not required" },
];

export interface ChecklistItem { id: string; text: string; required: boolean; done: boolean }
export interface Job { id: number; jobId: string; name: string; customer: string; location: string; trade: Trade; workType: WorkType; tech: string; priority: Priority; status: JobStatus; time: string; day: string; sla: string; slaBreached: boolean; woId?: number; asset?: number; started?: boolean; stopped?: string; failReason?: string; checklist: ChecklistItem[]; parts: { partNo: string; qty: number }[]; notes: string[]; photos: number; signedBy?: string; paid?: number }
const CL = (items: [string, boolean, boolean?][]): ChecklistItem[] => items.map(([text, required, done], i) => ({ id: `c${i}`, text, required, done: !!done }));
export const JOBS: Job[] = [
  { id: 101, jobId: "JOB-4101", name: "Breaker tripping on sub-panel DP-2", customer: "ABC Manufacturing", location: "Newark, NJ", trade: "Electrical", workType: "Repair", tech: "Chris Walker", priority: "High", status: "En route", time: "10:30", day: "Today", sla: "SLA 2h · 1h 10m left", slaBreached: false, woId: 2035, asset: 4, checklist: CL([["Lock out / tag out sub-panel DP-2", true], ["Thermal scan of breakers", true], ["Torque-check terminations", true], ["Record load readings", false], ["Restore power and verify", true]]), parts: [], notes: [], photos: 0 },
  { id: 102, jobId: "JOB-4102", name: "Car doors reopening on floor 3", customer: "Pinnacle Apartments", location: "Queens, NY", trade: "Elevator", workType: "Repair", tech: "Emily Johnson", priority: "High", status: "On site", time: "09:00", day: "Today", sla: "SLA 3h · 40m left", slaBreached: false, woId: 2037, started: true, checklist: CL([["Notify residents of outage", true, true], ["Inspect door operator and sensors", true, true], ["Clean door sill and track", true], ["Test 20 door cycles", true], ["Update logbook", false]]), parts: [{ partNo: "EL-DR-SENS", qty: 1 }], notes: ["Door sensor on floor 3 misaligned; replacing."], photos: 2 },
  { id: 103, jobId: "JOB-4103", name: "Rooftop unit service – floors 5–7", customer: "Riverside Office", location: "Hoboken, NJ", trade: "HVAC", workType: "Service", tech: "Michael Thomas", priority: "High", status: "Scheduled", time: "13:00", day: "Today", sla: "SLA 4h · on track", slaBreached: false, woId: 2039, asset: 2, checklist: CL([["Check refrigerant pressures", true], ["Inspect compressor contactor", true], ["Clean condenser coil", false], ["Verify supply/return delta-T", true]]), parts: [], notes: [], photos: 0 },
  { id: 104, jobId: "JOB-4104", name: "Booster pump leak – mezzanine", customer: "Sunrise Retail", location: "Paramus, NJ", trade: "Plumbing", workType: "Repair", tech: "James Lee", priority: "Medium", status: "Scheduled", time: "14:00", day: "Today", sla: "SLA 2h · on track", slaBreached: false, woId: 2038, checklist: CL([["Isolate pump skid", true], ["Inspect seal and joints", true], ["Pressure-test line", true], ["Photo of repaired joint", false]]), parts: [{ partNo: "PL-SEAL-22", qty: 2 }], notes: [], photos: 0 },
  { id: 105, jobId: "JOB-4105", name: "Quarterly PM – AHU 1–4", customer: "Summit Tech Park", location: "Newark, NJ", trade: "Preventive", workType: "Maintenance", tech: "Ravi Kumar", priority: "Low", status: "Scheduled", time: "15:30", day: "Today", sla: "SLA 4h · on track", slaBreached: false, checklist: CL([["Replace filters", true], ["Inspect belts", true], ["Lubricate bearings", false], ["Condition report", true]]), parts: [{ partNo: "HV-FLT-20", qty: 8 }], notes: [], photos: 0 },
  { id: 106, jobId: "JOB-4106", name: "Chiller 2 vibration check", customer: "Metro Hospital", location: "Brooklyn, NY", trade: "Mechanical", workType: "Inspection", tech: "Sarah Wilson", priority: "Medium", status: "On site", time: "08:30", day: "Today", sla: "SLA 3h · SLA breached 20m", slaBreached: true, started: true, checklist: CL([["Vibration readings on 4 points", true, true], ["Check alignment", true], ["Inspect mounts", false]]), parts: [], notes: [], photos: 1 },
  { id: 107, jobId: "JOB-4107", name: "Emergency lighting test", customer: "Greenfield School", location: "Montclair, NJ", trade: "Electrical", workType: "Inspection", tech: "Chris Walker", priority: "Low", status: "Scheduled", time: "16:30", day: "Today", sla: "SLA 2h · on track", slaBreached: false, checklist: CL([["Test each fixture 30 min", true], ["Log failures", true], ["Replace failed batteries", false]]), parts: [], notes: [], photos: 0 },
  { id: 108, jobId: "JOB-4108", name: "Rooftop unit PM", customer: "Harbor View Hotel", location: "Jersey City, NJ", trade: "HVAC", workType: "Maintenance", tech: "Michael Thomas", priority: "Low", status: "Scheduled", time: "09:00", day: "Tomorrow", sla: "SLA 4h", slaBreached: false, checklist: CL([["Inspect coils", true], ["Check drain pan", true]]), parts: [], notes: [], photos: 0 },
  { id: 109, jobId: "JOB-4109", name: "Generator weekly run test", customer: "City Facilities", location: "New York, NY", trade: "Mechanical", workType: "Maintenance", tech: "Sarah Wilson", priority: "Medium", status: "Incomplete", time: "11:00", day: "Yesterday", sla: "Visit not finished", slaBreached: false, failReason: "No access to the site", checklist: CL([["Start generator", true], ["Record readings", true]]), parts: [], notes: ["Gate locked, no one on site."], photos: 0 },
  { id: 98, jobId: "JOB-4098", name: "Chiller condenser coil cleaning", customer: "Metro Hospital", location: "Brooklyn, NY", trade: "HVAC", workType: "Maintenance", tech: "Ravi Kumar", priority: "Medium", status: "Completed", time: "10:00", day: "Dec 12", sla: "Completed within SLA", slaBreached: false, woId: 2033, signedBy: "Priya Nair", checklist: CL([["Clean coil", true, true], ["Performance check", true, true]]), parts: [{ partNo: "HV-FLT-20", qty: 2 }], notes: [], photos: 3, paid: 0 },
  { id: 97, jobId: "JOB-4097", name: "Lobby chiller leak check", customer: "Lakeside Resort", location: "Stamford, CT", trade: "Plumbing", workType: "Service", tech: "James Lee", priority: "Medium", status: "Pending", time: "—", day: "Waiting on parts", sla: "Waiting on parts", slaBreached: false, checklist: CL([["Locate leak", true]]), parts: [], notes: [], photos: 0 },
  { id: 96, jobId: "JOB-4096", name: "Monthly elevator inspection", customer: "Pinnacle Apartments", location: "Queens, NY", trade: "Elevator", workType: "Inspection", tech: "Robert Davis", priority: "Medium", status: "Cancelled", time: "—", day: "Dec 9", sla: "Cancelled", slaBreached: false, checklist: [], parts: [], notes: [], photos: 0 },
];
export const STATUS_TONE: Record<JobStatus, "neutral" | "info" | "success" | "warning" | "error"> = { "Yet to Start": "neutral", Scheduled: "info", "En route": "info", "On site": "success", Pending: "neutral", Incomplete: "warning", Completed: "success", Cancelled: "error" };
export const WO_TONE: Record<WOStatus, "neutral" | "info" | "success" | "warning" | "error"> = { New: "info", "Awaiting approval": "warning", "Ready to schedule": "warning", Scheduled: "info", "In progress": "success", Completed: "success", Cancelled: "error" };
export const REQ_TONE: Record<ReqStatus, "neutral" | "info" | "success" | "warning" | "error"> = { New: "info", Reviewing: "warning", Converted: "success", Declined: "error" };

export interface Asset { id: number; name: string; customer: string; category: Trade; make: string; model: string; serial: string; location: string; status: "Operational" | "Needs attention" | "Under service" | "Out of service"; warranty: "In warranty" | "Expiring soon" | "Expired"; warrantyEnd: string; installed: string; last: string; next: string; history: { date: string; job: string; outcome: "Resolved" | "Parts replaced" | "Follow-up required"; tech: string; note: string }[] }
export const ASSETS: Asset[] = [
  { id: 1, name: "CNC Hydraulic Press #4", customer: "Acme Industrial Systems", category: "Mechanical", make: "Hydra-Tech", model: "HP-450", serial: "HT450-22-0918", location: "Plant 2 · Press line", status: "Needs attention", warranty: "In warranty", warrantyEnd: "Mar 2027", installed: "Mar 2024", last: "Oct 02", next: "Dec 16", history: [{ date: "Oct 02", job: "JOB-3811", outcome: "Parts replaced", tech: "Sarah Wilson", note: "Replaced pump seal kit." }, { date: "Jun 11", job: "JOB-3402", outcome: "Resolved", tech: "Sarah Wilson", note: "Fluid change, pressure test OK." }] },
  { id: 2, name: "Rooftop Unit RTU-3", customer: "Riverside Office", category: "HVAC", make: "Carrier", model: "48TC-20", serial: "C48-190331", location: "Roof · East", status: "Under service", warranty: "Expired", warrantyEnd: "Jun 2024", installed: "Jun 2019", last: "Sep 14", next: "Dec 15", history: [{ date: "Sep 14", job: "JOB-3702", outcome: "Resolved", tech: "Michael Thomas", note: "Seasonal PM." }] },
  { id: 3, name: "Standby Generator G-1", customer: "City Facilities", category: "Mechanical", make: "Cummins", model: "C150D6", serial: "CUM-884201", location: "Basement · Plant room", status: "Operational", warranty: "Expiring soon", warrantyEnd: "Jan 2027", installed: "Jan 2022", last: "Dec 14", next: "Dec 18", history: [{ date: "Dec 14", job: "JOB-4109", outcome: "Follow-up required", tech: "Sarah Wilson", note: "No access. Rebook." }] },
  { id: 4, name: "Distribution Panel DP-2", customer: "ABC Manufacturing", category: "Electrical", make: "Schneider", model: "NQ-42", serial: "SE-NQ-33810", location: "Plant floor · West", status: "Needs attention", warranty: "Expired", warrantyEnd: "Feb 2023", installed: "Feb 2018", last: "Mar 22", next: "Dec 15", history: [{ date: "Mar 22", job: "JOB-3120", outcome: "Resolved", tech: "Chris Walker", note: "Thermal scan clear." }] },
  { id: 5, name: "Passenger Elevator E-2", customer: "Pinnacle Apartments", category: "Elevator", make: "Otis", model: "Gen2", serial: "OT-G2-70112", location: "Tower B", status: "Under service", warranty: "Expired", warrantyEnd: "Sep 2022", installed: "Sep 2017", last: "Nov 30", next: "Dec 15", history: [] },
  { id: 6, name: "Chiller CH-2", customer: "Metro Hospital", category: "HVAC", make: "Trane", model: "RTAC-140", serial: "TR-RT-55102", location: "Rooftop plant", status: "Operational", warranty: "In warranty", warrantyEnd: "Aug 2028", installed: "Aug 2023", last: "Dec 12", next: "Mar 12", history: [{ date: "Dec 12", job: "JOB-4098", outcome: "Resolved", tech: "Ravi Kumar", note: "Coils cleaned." }] },
  { id: 7, name: "Booster Pump Skid", customer: "Sunrise Retail", category: "Plumbing", make: "Grundfos", model: "CR-32", serial: "GF-CR32-9921", location: "Mezzanine plant", status: "Out of service", warranty: "Expired", warrantyEnd: "Apr 2024", installed: "Apr 2019", last: "Aug 05", next: "Dec 15", history: [] },
];

export interface Part { partNo: string; name: string; category: string; unit: string; cost: number; onHand: number; reserved: number; reorder: number; van: Record<string, number> }
export const PARTS: Part[] = [
  { partNo: "HP-450-PUMP-02", name: "Hydraulic pump seal kit", category: "Mechanical", unit: "kit", cost: 186, onHand: 3, reserved: 1, reorder: 2, van: { "Sarah Wilson": 1 } },
  { partNo: "HV-FLT-20", name: "Pleated filter 20x25x4", category: "HVAC", unit: "ea", cost: 24, onHand: 48, reserved: 8, reorder: 20, van: { "Ravi Kumar": 10, "Michael Thomas": 6 } },
  { partNo: "EL-DR-SENS", name: "Elevator door sensor", category: "Elevator", unit: "ea", cost: 142, onHand: 2, reserved: 1, reorder: 3, van: { "Emily Johnson": 1 } },
  { partNo: "PL-SEAL-22", name: "Pump mechanical seal 22mm", category: "Plumbing", unit: "ea", cost: 38, onHand: 12, reserved: 2, reorder: 6, van: { "James Lee": 4, "Sarah Wilson": 2 } },
  { partNo: "EL-BRK-60A", name: "Circuit breaker 60A 3-pole", category: "Electrical", unit: "ea", cost: 96, onHand: 5, reserved: 1, reorder: 4, van: { "Chris Walker": 2 } },
  { partNo: "HV-CNT-40", name: "Contactor 40A", category: "HVAC", unit: "ea", cost: 58, onHand: 1, reserved: 1, reorder: 4, van: { "Michael Thomas": 1 } },
  { partNo: "MC-BLT-B68", name: "V-belt B68", category: "Mechanical", unit: "ea", cost: 19, onHand: 22, reserved: 0, reorder: 8, van: {} },
  { partNo: "EL-LED-EM", name: "Emergency light battery", category: "Electrical", unit: "ea", cost: 31, onHand: 14, reserved: 0, reorder: 6, van: { "Chris Walker": 5 } },
];
export interface PartRequest { id: string; partNo: string; qty: number; tech: string; job?: string; neededBy: string; status: "Requested" | "Approved" | "Picked" | "Delivered" | "Back-ordered" }
export const PART_REQUESTS: PartRequest[] = [
  { id: "PR-0418", partNo: "HP-450-PUMP-02", qty: 1, tech: "Sarah Wilson", job: "WO-2040", neededBy: "Today", status: "Approved" },
  { id: "PR-0417", partNo: "PL-SEAL-22", qty: 2, tech: "James Lee", job: "JOB-4104", neededBy: "Today", status: "Picked" },
  { id: "PR-0416", partNo: "HV-CNT-40", qty: 2, tech: "Michael Thomas", job: "JOB-4103", neededBy: "Today", status: "Back-ordered" },
  { id: "PR-0415", partNo: "HV-FLT-20", qty: 8, tech: "Ravi Kumar", job: "JOB-4105", neededBy: "Today", status: "Delivered" },
  { id: "PR-0414", partNo: "EL-BRK-60A", qty: 1, tech: "Chris Walker", job: "JOB-4101", neededBy: "Today", status: "Requested" },
];
export const PART_RETURNS = [
  { id: "RT-0091", partNo: "EL-DR-SENS", qty: 1, tech: "Emily Johnson", ref: "JOB-4090", reason: "Defective", status: "Sent to vendor" },
  { id: "RT-0090", partNo: "HV-FLT-20", qty: 3, tech: "Ravi Kumar", ref: "JOB-4098", reason: "Unused", status: "Restocked" },
  { id: "RT-0089", partNo: "PL-SEAL-22", qty: 1, tech: "James Lee", ref: "JOB-4081", reason: "Wrong part", status: "Pending inspection" },
];

export interface Invoice { number: string; customer: string; job: string; wo: string; amount: number; paid: number; credit: number; issued: string; due: string; status: "Draft" | "Sent" | "Partially paid" | "Paid" | "Overdue" | "Void"; lines: { item: string; qty: number; rate: number }[]; payments: { amount: number; method: string; ref: string; at: string }[] }
export const INVOICES: Invoice[] = [
  { number: "INV-10481", customer: "Metro Hospital", job: "JOB-4098", wo: "WO-2033", amount: 2350, paid: 0, credit: 0, issued: "Dec 12", due: "Jan 11", status: "Sent", lines: [{ item: "Coil cleaning labour (4h)", qty: 4, rate: 120 }, { item: "Pleated filter 20x25x4", qty: 2, rate: 24 }, { item: "Chemical wash kit", qty: 1, rate: 350 }, { item: "Call-out", qty: 1, rate: 1472 }], payments: [] },
  { number: "INV-10480", customer: "City Facilities", job: "JOB-4090", wo: "WO-2029", amount: 12400, paid: 0, credit: 0, issued: "Nov 02", due: "Dec 02", status: "Overdue", lines: [{ item: "Generator overhaul", qty: 1, rate: 12400 }], payments: [] },
  { number: "INV-10479", customer: "Lakeside Resort", job: "JOB-4071", wo: "WO-2021", amount: 9200, paid: 0, credit: 0, issued: "Oct 20", due: "Nov 19", status: "Overdue", lines: [{ item: "Pool heat-pump replacement", qty: 1, rate: 9200 }], payments: [] },
  { number: "INV-10478", customer: "ABC Manufacturing", job: "JOB-4066", wo: "WO-2018", amount: 4820, paid: 2000, credit: 0, issued: "Dec 01", due: "Jan 15", status: "Partially paid", lines: [{ item: "Compressor repair", qty: 1, rate: 4820 }], payments: [{ amount: 2000, method: "Card", ref: "ch_3PQ…", at: "Dec 05" }] },
  { number: "INV-10477", customer: "Harbor View Hotel", job: "JOB-4060", wo: "WO-2015", amount: 2250, paid: 2250, credit: 0, issued: "Nov 28", due: "Dec 28", status: "Paid", lines: [{ item: "Quarterly PM", qty: 1, rate: 2250 }], payments: [{ amount: 2250, method: "Bank transfer", ref: "ACH-7731", at: "Dec 08" }] },
  { number: "INV-10476", customer: "Sunrise Retail", job: "JOB-4050", wo: "WO-2010", amount: 640, paid: 640, credit: 0, issued: "Nov 20", due: "Dec 05", status: "Paid", lines: [{ item: "Valve replacement", qty: 1, rate: 640 }], payments: [{ amount: 640, method: "Card on site", ref: "pos_1x", at: "Nov 20" }] },
  { number: "INV-10475", customer: "Brookside Clinic", job: "JOB-4044", wo: "WO-2008", amount: 480, paid: 0, credit: 480, issued: "Nov 15", due: "Nov 30", status: "Void", lines: [{ item: "Call-out", qty: 1, rate: 480 }], payments: [] },
];
export const READY_TO_INVOICE = [
  { job: "JOB-4098", customer: "Metro Hospital", amount: 2350, problems: [] as string[] },
  { job: "JOB-4102", customer: "Pinnacle Apartments", amount: 1260, problems: ["Customer has no billing contact"] },
  { job: "JOB-4091", customer: "Summit Tech Park", amount: 3100, problems: [] },
];
export interface Estimate { id: string; wo: string; customer: string; total: number; status: "Draft" | "Sent" | "Approved" | "Declined"; sent?: string; staleDays?: number; lines: { item: string; qty: number; rate: number }[] }
export const ESTIMATES: Estimate[] = [
  { id: "EST-3312", wo: "WO-2040", customer: "Acme Industrial Systems", total: 1840, status: "Approved", sent: "Today", lines: [{ item: "Labour (6h)", qty: 6, rate: 120 }, { item: "Pump seal kit", qty: 1, rate: 186 }] },
  { id: "EST-3311", wo: "WO-2036", customer: "City Facilities", total: 3720, status: "Sent", sent: "Dec 12", staleDays: 3, lines: [{ item: "Generator service", qty: 1, rate: 2800 }, { item: "Load test", qty: 1, rate: 920 }] },
  { id: "EST-3310", wo: "WO-2039", customer: "Riverside Office", total: 960, status: "Draft", lines: [{ item: "Diagnostic labour (4h)", qty: 4, rate: 120 }, { item: "Refrigerant check", qty: 1, rate: 480 }] },
  { id: "EST-3309", wo: "WO-2034", customer: "Harbor View Hotel", total: 2250, status: "Declined", sent: "Dec 10", lines: [{ item: "Quarterly PM", qty: 1, rate: 2250 }] },
];
export const PARTNER_PAYABLES = [
  { id: "PP-210", partner: "Northstar Mechanical", kind: "Service payment", ref: "WO-2030", amount: 1850, status: "Approved" },
  { id: "PP-209", partner: "BrightLine Distribution", kind: "Sales commission", ref: "Order SO-77", amount: 1260, status: "Pending" },
  { id: "PP-208", partner: "Northstar Mechanical", kind: "Service payment", ref: "WO-2024", amount: 940, status: "Paid" },
];
export const CATALOG = [
  { id: "SV-HVAC-DIAG", name: "HVAC diagnostic (per hour)", kind: "Service", trade: "HVAC", price: 120, unit: "hr" },
  { id: "SV-ELEC-INSP", name: "Electrical safety inspection", kind: "Service", trade: "Electrical", price: 480, unit: "visit" },
  { id: "SV-PLUMB-LEAK", name: "Leak detection and repair", kind: "Service", trade: "Plumbing", price: 150, unit: "hr" },
  { id: "SV-ELEV-INSP", name: "Elevator statutory inspection", kind: "Service", trade: "Elevator", price: 650, unit: "visit" },
  { id: "SV-PM-QTR", name: "Quarterly PM visit", kind: "Service", trade: "Preventive", price: 2250, unit: "visit" },
  { id: "PD-FLT-20", name: "Pleated filter 20x25x4", kind: "Product", trade: "HVAC", price: 24, unit: "ea" },
  { id: "PD-SEAL-KIT", name: "Hydraulic pump seal kit", kind: "Product", trade: "Mechanical", price: 186, unit: "kit" },
  { id: "PD-BRK-60", name: "Circuit breaker 60A", kind: "Product", trade: "Electrical", price: 96, unit: "ea" },
];
export const PLANS_DUE = [
  { id: "pl1", customer: "ABC Manufacturing", plan: "Gold AMC", asset: "Distribution Panel DP-2", due: "Dec 18", days: 3, raised: false },
  { id: "pl2", customer: "Metro Hospital", plan: "Gold AMC", asset: "Chiller CH-2", due: "Jan 02", days: 18, raised: false },
  { id: "pl3", customer: "Harbor View Hotel", plan: "Silver AMC", asset: "Rooftop Unit RTU-1", due: "Jan 14", days: 30, raised: true },
  { id: "pl4", customer: "Greenfield School", plan: "Silver AMC", asset: "Boiler B-1", due: "Feb 03", days: 50, raised: false },
  { id: "pl5", customer: "Northgate Mall", plan: "Gold AMC", asset: "Escalator ES-4", due: "Feb 20", days: 67, raised: false },
  { id: "pl6", customer: "Summit Tech Park", plan: "Gold AMC", asset: "AHU 1–4", due: "Mar 05", days: 80, raised: false },
];
export interface Partner { id: string; name: string; kind: "Sales" | "Service" | "Project / Technical"; sub: string; status: "Applied" | "Under review" | "Approved" | "Suspended" | "Rejected"; territory: string; contact: string; rating: number; docs: { name: string; expires: string; flag?: "expired" | "soon" }[]; open: number }
export const PARTNERS: Partner[] = [
  { id: "p1", name: "Northstar Mechanical", kind: "Service", sub: "Installation & repair", status: "Approved", territory: "North, Central", contact: "Olivia Grant", rating: 4.6, docs: [{ name: "Service agreement", expires: "Aug 2027" }, { name: "Elevator licence", expires: "Jan 2027", flag: "soon" }], open: 3 },
  { id: "p2", name: "BrightLine Distribution", kind: "Sales", sub: "Distributor", status: "Approved", territory: "Tri-state", contact: "Raj Mehta", rating: 4.4, docs: [{ name: "Reseller agreement", expires: "Mar 2027" }], open: 5 },
  { id: "p3", name: "Apex Systems Integration", kind: "Project / Technical", sub: "System integrator", status: "Under review", territory: "East", contact: "Karen Doyle", rating: 0, docs: [{ name: "Insurance certificate", expires: "Nov 2026", flag: "expired" }], open: 0 },
  { id: "p4", name: "CoolAir Services", kind: "Service", sub: "AMC service centre", status: "Applied", territory: "South", contact: "Hector Diaz", rating: 0, docs: [], open: 0 },
  { id: "p5", name: "Metro Referral Group", kind: "Sales", sub: "Referral partner", status: "Suspended", territory: "NYC", contact: "Lena Park", rating: 3.8, docs: [{ name: "Referral agreement", expires: "May 2026", flag: "expired" }], open: 1 },
];
export const NOTIFICATIONS = [
  { id: "n1", title: "Stop work: JOB-4106 · Metro Hospital", body: "Sarah Wilson reported an unsafe condition: refrigerant odour in plant room.", at: "10:05", unread: true, to: "jobs/106", tone: "error" as const },
  { id: "n2", title: "Estimate approved · EST-3312", body: "Acme Industrial Systems approved $1,840 for WO-2040.", at: "09:30", unread: true, to: "wo/2040", tone: "success" as const },
  { id: "n3", title: "Invoice overdue · INV-10480", body: "City Facilities is 13 days overdue ($12,400).", at: "08:00", unread: true, to: "billing/INV-10480", tone: "warning" as const },
  { id: "n4", title: "SLA at risk · JOB-4106", body: "Chiller 2 vibration check passed its SLA by 20 minutes.", at: "Yesterday", unread: false, to: "jobs/106", tone: "warning" as const },
  { id: "n5", title: "New request · REQ-1042", body: "Hydraulic pressure loss on CNC press (Phone).", at: "Yesterday", unread: false, to: "requests/REQ-1042", tone: "info" as const },
];
export const AGENTS = [
  { key: "dispatch", name: "Dispatch agent", blurb: "Lists work orders waiting to be scheduled and technicians with spare hours.", on: true, findings: [{ id: "f1", title: "2 work orders ready to schedule", why: "WO-2040 and WO-2034 have no visit booked and are within their preferred date." }] },
  { key: "intake", name: "Intake agent", blurb: "Flags new requests untouched for more than a day.", on: true, findings: [{ id: "f2", title: "REQ-1040 untouched for 24 h", why: "Status is New since yesterday; no one has reviewed it." }] },
  { key: "collections", name: "Collections agent", blurb: "Lists overdue invoices and suggests the next reminder.", on: true, findings: [{ id: "f3", title: "2 invoices overdue ($21,600)", why: "INV-10480 and INV-10479 passed their due date." }] },
  { key: "quotes", name: "Quote follow-up agent", blurb: "Finds sent estimates with no answer after 3 days.", on: true, findings: [{ id: "f4", title: "EST-3311 unanswered for 3 days", why: "Sent Dec 12 to City Facilities; no approval or decline." }] },
  { key: "risk", name: "Risk flags agent", blurb: "Surfaces SLA risk and stop-work flags.", on: false, findings: [] },
  { key: "coaching", name: "Coaching agent", blurb: "Notes patterns such as repeat call-backs, never ranks people.", on: false, findings: [] },
];
export const TIME_ENTRIES = [
  { day: "Mon Dec 15", in: "07:58", out: "—", hours: 2.3, job: "JOB-4102", live: true },
  { day: "Fri Dec 12", in: "08:02", out: "16:35", hours: 8.5, job: "JOB-4098 +2" },
  { day: "Thu Dec 11", in: "07:55", out: "16:10", hours: 8.2, job: "JOB-4093 +1" },
  { day: "Wed Dec 10", in: "08:10", out: "17:05", hours: 8.9, job: "JOB-4087 +2" },
  { day: "Tue Dec 09", in: "08:00", out: "15:30", hours: 7.5, job: "JOB-4080" },
];
export const REVENUE_WEEK = [{ d: "Mon", v: 4200 }, { d: "Tue", v: 6100 }, { d: "Wed", v: 3800 }, { d: "Thu", v: 7900 }, { d: "Fri", v: 5200 }, { d: "Sat", v: 900 }, { d: "Sun", v: 0 }];
export const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
