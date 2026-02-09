"use client";
import { useEffect, useState } from "react";
import { PageHeader } from "../../components/PageHeader";
import { SourceCard } from "../../components/SourceCard";
import { apiUrl } from "../../lib/api";
export default function Sources(){ const [sources,setSources]=useState<any[]>([]); const [query,setQuery]=useState(''); const [results,setResults]=useState<any[]>([]);
 useEffect(()=>{ fetch(`${apiUrl}/sources`).then(r=>r.json()).then(setSources); },[]);
 return <div className="space-y-3"><PageHeader title="Sources" subtitle="Scan, ingest, discovery" /><div className="flex gap-2"><input className="border rounded p-2" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Gatsby déco"/><button className="border rounded px-3" onClick={async()=>{const r=await fetch(`${apiUrl}/discovery/sources`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query})}); setResults((await r.json()).results||[]);}}>Discover</button></div>{results.map((r:any)=><div key={r.domain} className="text-sm border rounded p-2">{r.domain}</div>)}<div className="grid grid-cols-3 gap-3">{sources.map(s=><SourceCard source={s} key={s.id} />)}</div></div>; }
