"use client";
import { useState } from "react";
import { PageHeader } from "../../../components/PageHeader";
import { apiUrl } from "../../../lib/api";
export default function NewItemPage(){ const [url,setUrl]=useState(""); const [draft,setDraft]=useState<any>();
  return <div className="space-y-3"><PageHeader title="Ajouter un item" subtitle="Import URL ou manuel" /><input className="border rounded p-2 w-full" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://..."/><button className="bg-slate-900 text-white rounded px-3 py-2" onClick={async()=>{const r=await fetch(`${apiUrl}/items/import-url`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})}); setDraft((await r.json()).normalizedDraft);}}>Importer URL</button>{draft && <pre className="bg-white border p-2 rounded text-xs">{JSON.stringify(draft,null,2)}</pre>}</div>;
}
