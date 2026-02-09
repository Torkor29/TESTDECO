import { getJson, apiUrl } from "../../../lib/api";
import { PageHeader } from "../../../components/PageHeader";
export default async function PackDetail({ params }: { params: Promise<{id:string}> }){ const {id}=await params; const pack=await getJson(`/packs/${id}`); return <div><PageHeader title={pack.name}/><a className="text-blue-600" href={`${apiUrl}/packs/${id}/export.csv`}>Export CSV</a></div>; }
