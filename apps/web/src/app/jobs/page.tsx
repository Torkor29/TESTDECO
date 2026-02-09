import { getJson } from "../../lib/api";
import { JobStatusBadge } from "../../components/JobStatusBadge";
import { PageHeader } from "../../components/PageHeader";
export default async function Jobs(){ const jobs=await getJson('/jobs'); return <div><PageHeader title="Jobs" />{jobs.map((j:any)=><div className="bg-white border rounded p-3 mb-2" key={j.id}><div>{j.type}</div><JobStatusBadge status={j.status} /></div>)}</div>; }
