import { useState } from "react";
import { useStore } from "../navigation/store";
import { AppBar, Page, Gate, Empty, SearchBar } from "../components/ui";
import { WOCard } from "./shared";

/** Work orders list for roles that do not have the Work tab (Technician). */
export function WOList() {
  const { s } = useStore(); const [q, setQ] = useState("");
  const list = s.workOrders.filter(w => ["Scheduled", "In progress", "Completed"].includes(w.status) && (!q || (w.number + w.title + w.customer).toLowerCase().includes(q.toLowerCase())));
  return (<><AppBar title="Work orders" subtitle="Your assigned work" /><Page><SearchBar value={q} onChange={setQ} placeholder="Search work orders" /><Gate isEmpty={list.length === 0} empty={<Empty title="No work orders" />}>{list.map(w => <WOCard key={w.id} w={w} />)}</Gate></Page></>);
}
