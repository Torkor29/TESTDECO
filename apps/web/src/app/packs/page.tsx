import { getJson } from "../../lib/api";
import { PageHeader } from "../../components/PageHeader";
import Link from "next/link";
export default async function Packs(){ const packs=await getJson('/packs'); return <div><PageHeader title="Packs"/>{packs.map((p:any)=><Link className="block border bg-white rounded p-3 mb-2" href={`/packs/${p.id}`} key={p.id}>{p.name}</Link>)}</div>; }
